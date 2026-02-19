import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client';
import type { ApiResponse } from '@/types/api';
import type { Invoice, CreateExpensesFromInvoiceInput, FixedExpense, VariableExpense } from '@/types/finance';

// Query Keys
export const invoiceKeys = {
  all: ['invoices'] as const,
  list: (year: number, month: number) => ['invoices', year, month] as const,
  health: ['ollama-health'] as const,
};

// Types
interface OllamaHealthResponse {
  running: boolean;
  visionModel: string | null;
  models: string[];
}

interface CreateExpensesResponse {
  parent: FixedExpense | VariableExpense;
  children: (FixedExpense | VariableExpense)[];
}

// API Functions
async function fetchInvoices(year: number, month: number) {
  return apiClient.get<ApiResponse<Invoice[]>>('/invoices', {
    params: { year, month },
  });
}

async function deleteInvoice(id: string) {
  return apiClient.delete<ApiResponse<{ deleted: boolean }>>('/invoices', {
    params: { id },
  });
}

async function createExpensesFromInvoice(input: CreateExpensesFromInvoiceInput) {
  return apiClient.post<ApiResponse<CreateExpensesResponse>>(
    '/invoices/create-expenses',
    input
  );
}

async function fetchOllamaHealth() {
  return apiClient.get<ApiResponse<OllamaHealthResponse>>('/ollama/health');
}

// Upload uses native fetch because it sends FormData (not JSON)
async function uploadInvoice(formData: FormData) {
  const response = await fetch('/api/invoices/upload', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Error al subir factura');
  }

  return response.json() as Promise<{ data: Invoice; message?: string }>;
}

// Query Hooks
export function useInvoices(year: number, month: number) {
  return useQuery({
    queryKey: invoiceKeys.list(year, month),
    queryFn: () => fetchInvoices(year, month),
    staleTime: 60 * 1000,
  });
}

export function useOllamaHealth() {
  return useQuery({
    queryKey: invoiceKeys.health,
    queryFn: fetchOllamaHealth,
    staleTime: 30 * 1000,
    retry: false,
  });
}

// Mutation Hooks
export function useUploadInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadInvoice,
    onSuccess: (result) => {
      const invoice = result.data;
      queryClient.invalidateQueries({ queryKey: invoiceKeys.list(invoice.year, invoice.month) });

      if (invoice.processingStatus === 'completed') {
        toast.success('Factura procesada exitosamente');
      } else if (invoice.processingStatus === 'failed') {
        toast.warning('Factura guardada pero fallo el procesamiento AI', {
          description: result.message || 'Puedes ingresar los datos manualmente',
        });
      }
    },
    onError: (error: Error) => {
      toast.error('Error al subir factura', { description: error.message });
    },
  });
}

export function useCreateExpensesFromInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createExpensesFromInvoice,
    onSuccess: (_data, variables) => {
      // Invalidate the correct expense list
      if (variables.expenseType === 'fixed') {
        queryClient.invalidateQueries({ queryKey: ['fixed-expenses'] });
      } else {
        queryClient.invalidateQueries({ queryKey: ['variable-expenses'] });
      }
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      toast.success('Gastos creados desde factura');
    },
    onError: (error: Error) => {
      toast.error('Error al crear gastos desde factura', { description: error.message });
    },
  });
}

export function useDeleteInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, year, month }: { id: string; year: number; month: number }) =>
      deleteInvoice(id).then((res) => ({ ...res, _year: year, _month: month })),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.list(data._year, data._month) });
      toast.success('Factura eliminada');
    },
    onError: (error: Error) => {
      toast.error('Error al eliminar factura', { description: error.message });
    },
  });
}
