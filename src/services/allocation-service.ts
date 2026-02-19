import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client';
import type { ApiResponse, ApiError } from '@/types/api';
import type {
  IncomeAllocation,
  CreateIncomeAllocationInput,
  UpdateIncomeAllocationInput,
} from '@/types/finance';

// Query Keys
export const allocationKeys = {
  all: ['allocations'] as const,
  byIncome: (incomeId: string) => ['allocations', incomeId] as const,
  byExpense: (expenseType: string, expenseId: string) =>
    ['allocations', expenseType, expenseId] as const,
};

// Params type for fetching allocations
export interface AllocationParams {
  incomeId?: string;
  expenseType?: string;
  expenseId?: string;
}

// API Functions
async function fetchAllocations(params: AllocationParams) {
  return apiClient.get<ApiResponse<IncomeAllocation[]>>('/allocations', {
    params: params as Record<string, string | number | boolean | undefined>,
  });
}

async function createAllocation(input: CreateIncomeAllocationInput) {
  return apiClient.post<ApiResponse<IncomeAllocation>>('/allocations', input);
}

async function updateAllocation(id: string, input: UpdateIncomeAllocationInput) {
  return apiClient.patch<ApiResponse<IncomeAllocation>>('/allocations', { id, ...input });
}

async function deleteAllocation(id: string) {
  return apiClient.delete<ApiResponse<null>>('/allocations', { params: { id } });
}

// Query Hooks
export function useAllocations(params: AllocationParams) {
  const queryKey = params.incomeId
    ? allocationKeys.byIncome(params.incomeId)
    : params.expenseType && params.expenseId
      ? allocationKeys.byExpense(params.expenseType, params.expenseId)
      : allocationKeys.all;

  return useQuery({
    queryKey,
    queryFn: () => fetchAllocations(params),
    enabled: !!(params.incomeId || (params.expenseType && params.expenseId)),
    staleTime: 60 * 1000,
  });
}

// Mutation Hooks
export function useCreateAllocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAllocation,
    onSuccess: (data) => {
      const alloc = data.data;
      queryClient.invalidateQueries({ queryKey: allocationKeys.byIncome(alloc.incomeId) });
      queryClient.invalidateQueries({ queryKey: allocationKeys.byExpense(alloc.expenseType, alloc.expenseId) });
      queryClient.invalidateQueries({ queryKey: ['income'] });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      toast.success('Asignacion creada');
    },
    onError: (error: ApiError) => {
      toast.error('Error al crear asignacion', { description: error.message });
    },
  });
}

export function useUpdateAllocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateIncomeAllocationInput }) =>
      updateAllocation(id, input),
    onSuccess: (data) => {
      const alloc = data.data;
      queryClient.invalidateQueries({ queryKey: allocationKeys.byIncome(alloc.incomeId) });
      queryClient.invalidateQueries({ queryKey: allocationKeys.byExpense(alloc.expenseType, alloc.expenseId) });
      queryClient.invalidateQueries({ queryKey: ['income'] });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      toast.success('Asignacion actualizada');
    },
    onError: (error: ApiError) => {
      toast.error('Error al actualizar asignacion', { description: error.message });
    },
  });
}

export function useDeleteAllocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteAllocation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: allocationKeys.all });
      queryClient.invalidateQueries({ queryKey: ['income'] });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      toast.success('Asignacion eliminada');
    },
    onError: (error: ApiError) => {
      toast.error('Error al eliminar asignacion', { description: error.message });
    },
  });
}
