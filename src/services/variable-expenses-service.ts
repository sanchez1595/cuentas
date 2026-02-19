import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client';
import type { ApiResponse, ApiError } from '@/types/api';
import type {
  VariableExpense,
  CreateVariableExpenseInput,
  UpdateVariableExpenseInput,
} from '@/types/finance';

// Query Keys
export const variableExpenseKeys = {
  all: ['variable-expenses'] as const,
  list: (year: number, month: number) => ['variable-expenses', year, month] as const,
};

// API Functions
async function fetchVariableExpenses(year: number, month: number) {
  return apiClient.get<ApiResponse<VariableExpense[]>>('/variable-expenses', {
    params: { year, month },
  });
}

async function createVariableExpense(input: CreateVariableExpenseInput) {
  return apiClient.post<ApiResponse<VariableExpense>>('/variable-expenses', input);
}

async function updateVariableExpense(id: string, input: UpdateVariableExpenseInput) {
  return apiClient.patch<ApiResponse<VariableExpense>>('/variable-expenses', { id, ...input });
}

async function deleteVariableExpense(id: string) {
  return apiClient.delete<ApiResponse<null>>('/variable-expenses', { params: { id } });
}

// Query Hooks
export function useVariableExpenses(year: number, month: number) {
  return useQuery({
    queryKey: variableExpenseKeys.list(year, month),
    queryFn: () => fetchVariableExpenses(year, month),
    staleTime: 60 * 1000,
  });
}

// Mutation Hooks
export function useCreateVariableExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createVariableExpense,
    onSuccess: (data) => {
      const expense = data.data;
      queryClient.invalidateQueries({ queryKey: variableExpenseKeys.list(expense.year, expense.month) });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      toast.success('Gasto variable creado');
    },
    onError: (error: ApiError) => {
      toast.error('Error al crear gasto variable', { description: error.message });
    },
  });
}

export function useUpdateVariableExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateVariableExpenseInput }) =>
      updateVariableExpense(id, input),
    onSuccess: (data) => {
      const expense = data.data;
      queryClient.invalidateQueries({ queryKey: variableExpenseKeys.list(expense.year, expense.month) });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      toast.success('Gasto variable actualizado');
    },
    onError: (error: ApiError) => {
      toast.error('Error al actualizar gasto variable', { description: error.message });
    },
  });
}

export function useDeleteVariableExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, year, month }: { id: string; year: number; month: number }) =>
      deleteVariableExpense(id).then((res) => ({ ...res, _year: year, _month: month })),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: variableExpenseKeys.list(data._year, data._month) });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      toast.success('Gasto variable eliminado');
    },
    onError: (error: ApiError) => {
      toast.error('Error al eliminar gasto variable', { description: error.message });
    },
  });
}
