import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client';
import type { ApiResponse, ApiError } from '@/types/api';
import type {
  Debt,
  CreateDebtInput,
  UpdateDebtInput,
} from '@/types/finance';

// Query Keys
export const debtKeys = {
  all: ['debts'] as const,
  detail: (id: string) => ['debts', id] as const,
};

// API Functions
async function fetchDebts() {
  return apiClient.get<ApiResponse<Debt[]>>('/debts');
}

async function fetchDebt(id: string) {
  return apiClient.get<ApiResponse<Debt>>(`/debts/${id}`);
}

async function createDebt(input: CreateDebtInput) {
  return apiClient.post<ApiResponse<Debt>>('/debts', input);
}

async function updateDebt(id: string, input: UpdateDebtInput) {
  return apiClient.patch<ApiResponse<Debt>>(`/debts/${id}`, input);
}

async function deleteDebt(id: string) {
  return apiClient.delete<ApiResponse<null>>(`/debts/${id}`);
}

// Query Hooks
export function useDebts() {
  return useQuery({
    queryKey: debtKeys.all,
    queryFn: fetchDebts,
    staleTime: 5 * 60 * 1000,
  });
}

export function useDebt(id: string) {
  return useQuery({
    queryKey: debtKeys.detail(id),
    queryFn: () => fetchDebt(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
}

// Mutation Hooks
export function useCreateDebt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createDebt,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: debtKeys.all });
      toast.success('Deuda creada');
    },
    onError: (error: ApiError) => {
      toast.error('Error al crear deuda', { description: error.message });
    },
  });
}

export function useUpdateDebt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateDebtInput }) =>
      updateDebt(id, input),
    onSuccess: (data, { id }) => {
      queryClient.setQueryData(debtKeys.detail(id), data);
      queryClient.invalidateQueries({ queryKey: debtKeys.all });
      toast.success('Deuda actualizada');
    },
    onError: (error: ApiError) => {
      toast.error('Error al actualizar deuda', { description: error.message });
    },
  });
}

export function useDeleteDebt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteDebt(id),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: debtKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: debtKeys.all });
      toast.success('Deuda eliminada');
    },
    onError: (error: ApiError) => {
      toast.error('Error al eliminar deuda', { description: error.message });
    },
  });
}
