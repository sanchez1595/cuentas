import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client';
import type { ApiResponse, ApiError } from '@/types/api';
import type {
  FixedExpense,
  CreateFixedExpenseInput,
  UpdateFixedExpenseInput,
} from '@/types/finance';

// Query Keys
export const fixedExpenseKeys = {
  all: ['fixed-expenses'] as const,
  list: (year: number, month: number) => ['fixed-expenses', year, month] as const,
};

// API Functions
async function fetchFixedExpenses(year: number, month: number) {
  return apiClient.get<ApiResponse<FixedExpense[]>>('/fixed-expenses', {
    params: { year, month },
  });
}

async function createFixedExpense(input: CreateFixedExpenseInput) {
  return apiClient.post<ApiResponse<FixedExpense>>('/fixed-expenses', input);
}

async function updateFixedExpense(id: string, input: UpdateFixedExpenseInput) {
  return apiClient.patch<ApiResponse<FixedExpense>>('/fixed-expenses', { id, ...input });
}

async function deleteFixedExpense(id: string) {
  return apiClient.delete<ApiResponse<null>>('/fixed-expenses', { params: { id } });
}

// Query Hooks
export function useFixedExpenses(year: number, month: number) {
  return useQuery({
    queryKey: fixedExpenseKeys.list(year, month),
    queryFn: () => fetchFixedExpenses(year, month),
    staleTime: 60 * 1000,
  });
}

// Mutation Hooks
export function useCreateFixedExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createFixedExpense,
    onSuccess: (data) => {
      const expense = data.data;
      queryClient.invalidateQueries({ queryKey: fixedExpenseKeys.list(expense.year, expense.month) });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      toast.success('Gasto fijo creado');
    },
    onError: (error: ApiError) => {
      toast.error('Error al crear gasto fijo', { description: error.message });
    },
  });
}

export function useUpdateFixedExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateFixedExpenseInput }) =>
      updateFixedExpense(id, input),
    onSuccess: (data) => {
      const expense = data.data;
      queryClient.invalidateQueries({ queryKey: fixedExpenseKeys.list(expense.year, expense.month) });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      toast.success('Gasto fijo actualizado');
    },
    onError: (error: ApiError) => {
      toast.error('Error al actualizar gasto fijo', { description: error.message });
    },
  });
}

export function useDeleteFixedExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, year, month }: { id: string; year: number; month: number }) =>
      deleteFixedExpense(id).then((res) => ({ ...res, _year: year, _month: month })),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: fixedExpenseKeys.list(data._year, data._month) });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      toast.success('Gasto fijo eliminado');
    },
    onError: (error: ApiError) => {
      toast.error('Error al eliminar gasto fijo', { description: error.message });
    },
  });
}
