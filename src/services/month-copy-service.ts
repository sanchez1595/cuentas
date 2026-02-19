import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client';
import type { ApiResponse, ApiError } from '@/types/api';

// Input type for copying a month
export interface CopyMonthInput {
  sourceYear: number;
  sourceMonth: number;
  targetYear: number;
  targetMonth: number;
  includeAmounts?: boolean;
}

// API Function
async function copyMonth(input: CopyMonthInput) {
  return apiClient.post<ApiResponse<{ message: string }>>('/month/copy', input);
}

// Mutation Hook
export function useCopyMonth() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: copyMonth,
    onSuccess: (_, variables) => {
      const { targetYear, targetMonth } = variables;
      queryClient.invalidateQueries({ queryKey: ['income', targetYear, targetMonth] });
      queryClient.invalidateQueries({ queryKey: ['fixed-expenses', targetYear, targetMonth] });
      queryClient.invalidateQueries({ queryKey: ['variable-expenses', targetYear, targetMonth] });
      queryClient.invalidateQueries({ queryKey: ['monthly-savings', targetYear, targetMonth] });
      queryClient.invalidateQueries({ queryKey: ['monthly-investments', targetYear, targetMonth] });
      queryClient.invalidateQueries({ queryKey: ['monthly-debt-payments', targetYear, targetMonth] });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      toast.success('Mes copiado exitosamente');
    },
    onError: (error: ApiError) => {
      toast.error('Error al copiar mes', { description: error.message });
    },
  });
}
