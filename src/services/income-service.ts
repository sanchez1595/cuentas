import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client';
import type { ApiResponse, ApiError } from '@/types/api';
import type {
  Income,
  CreateIncomeInput,
  UpdateIncomeInput,
} from '@/types/finance';

// =============================================
// Tree Utilities
// =============================================

export interface IncomeTreeNode extends Income {
  children: IncomeTreeNode[];
  depth: number;
}

/**
 * Construye un arbol jerarquico desde una lista plana de ingresos.
 * Retorna solo los nodos raiz con sus hijos anidados.
 */
export function buildIncomeTree(flatIncomes: Income[]): IncomeTreeNode[] {
  const nodeMap = new Map<string, IncomeTreeNode>();

  // Crear todos los nodos
  for (const income of flatIncomes) {
    nodeMap.set(income.id, { ...income, children: [], depth: 0 });
  }

  // Vincular hijos a padres
  const roots: IncomeTreeNode[] = [];
  for (const node of nodeMap.values()) {
    if (node.parentId && nodeMap.has(node.parentId)) {
      nodeMap.get(node.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  // Calcular profundidades y ordenar
  function process(nodes: IncomeTreeNode[], depth: number) {
    nodes.sort((a, b) => a.order - b.order);
    for (const node of nodes) {
      node.depth = depth;
      process(node.children, depth + 1);
    }
  }
  process(roots, 0);

  return roots;
}

/**
 * Retorna solo los ingresos hoja (sin hijos) de una lista plana.
 * Estos son las fuentes reales de dinero que se pueden asignar.
 */
export function getLeafIncomes(flatIncomes: Income[]): Income[] {
  const parentIds = new Set(
    flatIncomes.filter((i) => i.parentId).map((i) => i.parentId!)
  );
  return flatIncomes.filter((i) => !parentIds.has(i.id));
}

/**
 * Calcula el total de allocations de un ingreso y todos sus descendientes.
 */
export function getDescendantAllocationsTotal(
  income: Income,
  flatIncomes: Income[]
): number {
  let total = income.allocations?.reduce((s, a) => s + a.amount, 0) ?? 0;

  // Sumar allocations de hijos recursivamente
  const children = flatIncomes.filter((i) => i.parentId === income.id);
  for (const child of children) {
    total += getDescendantAllocationsTotal(child, flatIncomes);
  }

  return total;
}

// Query Keys
export const incomeKeys = {
  all: ['income'] as const,
  list: (year: number, month: number) => ['income', year, month] as const,
};

// API Functions
async function fetchIncomes(year: number, month: number) {
  return apiClient.get<ApiResponse<Income[]>>('/income', {
    params: { year, month },
  });
}

async function createIncome(input: CreateIncomeInput) {
  return apiClient.post<ApiResponse<Income>>('/income', input);
}

async function updateIncome(id: string, input: UpdateIncomeInput) {
  return apiClient.patch<ApiResponse<Income>>('/income', { id, ...input });
}

async function deleteIncome(id: string) {
  return apiClient.delete<ApiResponse<null>>('/income', { params: { id } });
}

// Query Hooks
export function useIncomes(year: number, month: number) {
  return useQuery({
    queryKey: incomeKeys.list(year, month),
    queryFn: () => fetchIncomes(year, month),
    staleTime: 60 * 1000,
  });
}

// Mutation Hooks
export function useCreateIncome() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createIncome,
    onSuccess: (data) => {
      const income = data.data;
      queryClient.invalidateQueries({ queryKey: incomeKeys.list(income.year, income.month) });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      toast.success('Ingreso creado');
    },
    onError: (error: ApiError) => {
      toast.error('Error al crear ingreso', { description: error.message });
    },
  });
}

export function useUpdateIncome() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateIncomeInput }) =>
      updateIncome(id, input),
    onSuccess: (data) => {
      const income = data.data;
      queryClient.invalidateQueries({ queryKey: incomeKeys.list(income.year, income.month) });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      toast.success('Ingreso actualizado');
    },
    onError: (error: ApiError) => {
      toast.error('Error al actualizar ingreso', { description: error.message });
    },
  });
}

export function useDeleteIncome() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, year, month }: { id: string; year: number; month: number }) =>
      deleteIncome(id).then((res) => ({ ...res, _year: year, _month: month })),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: incomeKeys.list(data._year, data._month) });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      toast.success('Ingreso eliminado');
    },
    onError: (error: ApiError) => {
      toast.error('Error al eliminar ingreso', { description: error.message });
    },
  });
}
