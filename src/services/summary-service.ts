import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { ApiResponse } from '@/types/api';
import type { MonthlySummary } from '@/types/finance';

// Query Keys
export const summaryKeys = {
  all: ['summary'] as const,
  monthly: (year: number, month: number) => ['summary', 'monthly', year, month] as const,
};

// API Functions
async function fetchMonthlySummary(year: number, month: number) {
  return apiClient.get<ApiResponse<MonthlySummary>>('/summary/monthly', {
    params: { year, month },
  });
}

// Query Hooks
export function useMonthlySummary(year: number, month: number) {
  return useQuery({
    queryKey: summaryKeys.monthly(year, month),
    queryFn: () => fetchMonthlySummary(year, month),
    staleTime: 30 * 1000,
  });
}
