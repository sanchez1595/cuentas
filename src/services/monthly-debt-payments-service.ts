import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client';
import type { ApiResponse, ApiError } from '@/types/api';
import type {
  MonthlyDebtPayment,
  CreateMonthlyDebtPaymentInput,
  UpdateMonthlyDebtPaymentInput,
} from '@/types/finance';

// Query Keys
export const monthlyDebtPaymentKeys = {
  all: ['monthly-debt-payments'] as const,
  list: (year: number, month: number) => ['monthly-debt-payments', year, month] as const,
};

// API Functions
async function fetchMonthlyDebtPayments(year: number, month: number) {
  return apiClient.get<ApiResponse<MonthlyDebtPayment[]>>('/monthly-debt-payments', {
    params: { year, month },
  });
}

async function createMonthlyDebtPayment(input: CreateMonthlyDebtPaymentInput) {
  return apiClient.post<ApiResponse<MonthlyDebtPayment>>('/monthly-debt-payments', input);
}

async function updateMonthlyDebtPayment(id: string, input: UpdateMonthlyDebtPaymentInput) {
  return apiClient.patch<ApiResponse<MonthlyDebtPayment>>('/monthly-debt-payments', { id, ...input });
}

async function deleteMonthlyDebtPayment(id: string) {
  return apiClient.delete<ApiResponse<null>>('/monthly-debt-payments', { params: { id } });
}

// Query Hooks
export function useMonthlyDebtPayments(year: number, month: number) {
  return useQuery({
    queryKey: monthlyDebtPaymentKeys.list(year, month),
    queryFn: () => fetchMonthlyDebtPayments(year, month),
    staleTime: 60 * 1000,
  });
}

// Mutation Hooks
export function useCreateMonthlyDebtPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createMonthlyDebtPayment,
    onSuccess: (data) => {
      const payment = data.data;
      queryClient.invalidateQueries({ queryKey: monthlyDebtPaymentKeys.list(payment.year, payment.month) });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      queryClient.invalidateQueries({ queryKey: ['debts'] });
      toast.success('Pago de deuda creado');
    },
    onError: (error: ApiError) => {
      toast.error('Error al crear pago de deuda', { description: error.message });
    },
  });
}

export function useUpdateMonthlyDebtPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateMonthlyDebtPaymentInput }) =>
      updateMonthlyDebtPayment(id, input),
    onSuccess: (data) => {
      const payment = data.data;
      queryClient.invalidateQueries({ queryKey: monthlyDebtPaymentKeys.list(payment.year, payment.month) });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      queryClient.invalidateQueries({ queryKey: ['debts'] });
      toast.success('Pago de deuda actualizado');
    },
    onError: (error: ApiError) => {
      toast.error('Error al actualizar pago de deuda', { description: error.message });
    },
  });
}

export function useDeleteMonthlyDebtPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, year, month }: { id: string; year: number; month: number }) =>
      deleteMonthlyDebtPayment(id).then((res) => ({ ...res, _year: year, _month: month })),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: monthlyDebtPaymentKeys.list(data._year, data._month) });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      queryClient.invalidateQueries({ queryKey: ['debts'] });
      toast.success('Pago de deuda eliminado');
    },
    onError: (error: ApiError) => {
      toast.error('Error al eliminar pago de deuda', { description: error.message });
    },
  });
}
