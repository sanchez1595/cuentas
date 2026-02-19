import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client';
import type { ApiResponse, ApiError } from '@/types/api';
import type {
  SavingsGoal,
  CreateSavingsGoalInput,
  UpdateSavingsGoalInput,
} from '@/types/finance';

// Query Keys
export const savingsGoalKeys = {
  all: ['savings-goals'] as const,
  detail: (id: string) => ['savings-goals', id] as const,
};

// API Functions
async function fetchSavingsGoals() {
  return apiClient.get<ApiResponse<SavingsGoal[]>>('/savings-goals');
}

async function fetchSavingsGoal(id: string) {
  return apiClient.get<ApiResponse<SavingsGoal>>(`/savings-goals/${id}`);
}

async function createSavingsGoal(input: CreateSavingsGoalInput) {
  return apiClient.post<ApiResponse<SavingsGoal>>('/savings-goals', input);
}

async function updateSavingsGoal(id: string, input: UpdateSavingsGoalInput) {
  return apiClient.patch<ApiResponse<SavingsGoal>>(`/savings-goals/${id}`, input);
}

async function deleteSavingsGoal(id: string) {
  return apiClient.delete<ApiResponse<null>>(`/savings-goals/${id}`);
}

// Query Hooks
export function useSavingsGoals() {
  return useQuery({
    queryKey: savingsGoalKeys.all,
    queryFn: fetchSavingsGoals,
    staleTime: 5 * 60 * 1000,
  });
}

export function useSavingsGoal(id: string) {
  return useQuery({
    queryKey: savingsGoalKeys.detail(id),
    queryFn: () => fetchSavingsGoal(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
}

// Mutation Hooks
export function useCreateSavingsGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createSavingsGoal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: savingsGoalKeys.all });
      toast.success('Meta de ahorro creada');
    },
    onError: (error: ApiError) => {
      toast.error('Error al crear meta de ahorro', { description: error.message });
    },
  });
}

export function useUpdateSavingsGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateSavingsGoalInput }) =>
      updateSavingsGoal(id, input),
    onSuccess: (data, { id }) => {
      queryClient.setQueryData(savingsGoalKeys.detail(id), data);
      queryClient.invalidateQueries({ queryKey: savingsGoalKeys.all });
      toast.success('Meta de ahorro actualizada');
    },
    onError: (error: ApiError) => {
      toast.error('Error al actualizar meta de ahorro', { description: error.message });
    },
  });
}

export function useDeleteSavingsGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteSavingsGoal(id),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: savingsGoalKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: savingsGoalKeys.all });
      toast.success('Meta de ahorro eliminada');
    },
    onError: (error: ApiError) => {
      toast.error('Error al eliminar meta de ahorro', { description: error.message });
    },
  });
}
