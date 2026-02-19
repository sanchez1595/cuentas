import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client';
import type { ApiResponse, ApiError } from '@/types/api';
import type {
  MonthlySaving,
  CreateMonthlySavingInput,
  UpdateMonthlySavingInput,
} from '@/types/finance';

// Query Keys
export const monthlySavingKeys = {
  all: ['monthly-savings'] as const,
  list: (year: number, month: number) => ['monthly-savings', year, month] as const,
};

// API Functions
async function fetchMonthlySavings(year: number, month: number) {
  return apiClient.get<ApiResponse<MonthlySaving[]>>('/monthly-savings', {
    params: { year, month },
  });
}

async function createMonthlySaving(input: CreateMonthlySavingInput) {
  return apiClient.post<ApiResponse<MonthlySaving>>('/monthly-savings', input);
}

async function updateMonthlySaving(id: string, input: UpdateMonthlySavingInput) {
  return apiClient.patch<ApiResponse<MonthlySaving>>('/monthly-savings', { id, ...input });
}

async function deleteMonthlySaving(id: string) {
  return apiClient.delete<ApiResponse<null>>('/monthly-savings', { params: { id } });
}

// Query Hooks
export function useMonthlySavings(year: number, month: number) {
  return useQuery({
    queryKey: monthlySavingKeys.list(year, month),
    queryFn: () => fetchMonthlySavings(year, month),
    staleTime: 60 * 1000,
  });
}

// Mutation Hooks
export function useCreateMonthlySaving() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createMonthlySaving,
    onSuccess: (data) => {
      const saving = data.data;
      queryClient.invalidateQueries({ queryKey: monthlySavingKeys.list(saving.year, saving.month) });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      queryClient.invalidateQueries({ queryKey: ['savings-goals'] });
      toast.success('Ahorro mensual creado');
    },
    onError: (error: ApiError) => {
      toast.error('Error al crear ahorro mensual', { description: error.message });
    },
  });
}

export function useUpdateMonthlySaving() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateMonthlySavingInput }) =>
      updateMonthlySaving(id, input),
    onSuccess: (data) => {
      const saving = data.data;
      queryClient.invalidateQueries({ queryKey: monthlySavingKeys.list(saving.year, saving.month) });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      queryClient.invalidateQueries({ queryKey: ['savings-goals'] });
      toast.success('Ahorro mensual actualizado');
    },
    onError: (error: ApiError) => {
      toast.error('Error al actualizar ahorro mensual', { description: error.message });
    },
  });
}

export function useDeleteMonthlySaving() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, year, month }: { id: string; year: number; month: number }) =>
      deleteMonthlySaving(id).then((res) => ({ ...res, _year: year, _month: month })),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: monthlySavingKeys.list(data._year, data._month) });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      queryClient.invalidateQueries({ queryKey: ['savings-goals'] });
      toast.success('Ahorro mensual eliminado');
    },
    onError: (error: ApiError) => {
      toast.error('Error al eliminar ahorro mensual', { description: error.message });
    },
  });
}
