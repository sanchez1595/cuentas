import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { ApiResponse } from '@/types/api';

export interface AnnualMonthData {
  month: number;
  totalIncome: number;
  totalExpenses: number;
  totalExpensesActual: number;
  totalSavings: number;
  totalSavingsActual: number;
  totalInvestments: number;
  totalDebt: number;
  totalDebtActual: number;
}

export interface AnnualSummaryData {
  year: number;
  months: AnnualMonthData[];
  totals: {
    totalIncome: number;
    totalExpenses: number;
    totalSavings: number;
    totalInvestments: number;
    totalDebt: number;
  };
  averages: {
    avgMonthlyIncome: number;
    avgMonthlyExpenses: number;
    avgMonthlySavings: number;
    avgMonthlyInvestments: number;
  };
}

// Query Keys
export const annualSummaryKeys = {
  all: ['annual-summary'] as const,
  year: (year: number) => ['annual-summary', year] as const,
};

// API Functions
async function fetchAnnualSummary(year: number) {
  return apiClient.get<ApiResponse<AnnualSummaryData>>('/summary/annual', {
    params: { year },
  });
}

// Query Hooks
export function useAnnualSummary(year: number) {
  return useQuery({
    queryKey: annualSummaryKeys.year(year),
    queryFn: () => fetchAnnualSummary(year),
    staleTime: 60 * 1000,
  });
}
