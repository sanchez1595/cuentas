import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client';
import type { ApiResponse, ApiError } from '@/types/api';
import type {
  MonthlyInvestment,
  CreateMonthlyInvestmentInput,
  UpdateMonthlyInvestmentInput,
} from '@/types/finance';

// Query Keys
export const monthlyInvestmentKeys = {
  all: ['monthly-investments'] as const,
  list: (year: number, month: number) => ['monthly-investments', year, month] as const,
};

// API Functions
async function fetchMonthlyInvestments(year: number, month: number) {
  return apiClient.get<ApiResponse<MonthlyInvestment[]>>('/monthly-investments', {
    params: { year, month },
  });
}

async function createMonthlyInvestment(input: CreateMonthlyInvestmentInput) {
  return apiClient.post<ApiResponse<MonthlyInvestment>>('/monthly-investments', input);
}

async function updateMonthlyInvestment(id: string, input: UpdateMonthlyInvestmentInput) {
  return apiClient.patch<ApiResponse<MonthlyInvestment>>('/monthly-investments', { id, ...input });
}

async function deleteMonthlyInvestment(id: string) {
  return apiClient.delete<ApiResponse<null>>('/monthly-investments', { params: { id } });
}

// Query Hooks
export function useMonthlyInvestments(year: number, month: number) {
  return useQuery({
    queryKey: monthlyInvestmentKeys.list(year, month),
    queryFn: () => fetchMonthlyInvestments(year, month),
    staleTime: 60 * 1000,
  });
}

// Mutation Hooks
export function useCreateMonthlyInvestment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createMonthlyInvestment,
    onSuccess: (data) => {
      const investment = data.data;
      queryClient.invalidateQueries({ queryKey: monthlyInvestmentKeys.list(investment.year, investment.month) });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      toast.success('Inversion mensual creada');
    },
    onError: (error: ApiError) => {
      toast.error('Error al crear inversion mensual', { description: error.message });
    },
  });
}

export function useUpdateMonthlyInvestment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateMonthlyInvestmentInput }) =>
      updateMonthlyInvestment(id, input),
    onSuccess: (data) => {
      const investment = data.data;
      queryClient.invalidateQueries({ queryKey: monthlyInvestmentKeys.list(investment.year, investment.month) });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      toast.success('Inversion mensual actualizada');
    },
    onError: (error: ApiError) => {
      toast.error('Error al actualizar inversion mensual', { description: error.message });
    },
  });
}

export function useDeleteMonthlyInvestment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, year, month }: { id: string; year: number; month: number }) =>
      deleteMonthlyInvestment(id).then((res) => ({ ...res, _year: year, _month: month })),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: monthlyInvestmentKeys.list(data._year, data._month) });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      toast.success('Inversion mensual eliminada');
    },
    onError: (error: ApiError) => {
      toast.error('Error al eliminar inversion mensual', { description: error.message });
    },
  });
}
