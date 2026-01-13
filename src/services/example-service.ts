/**
 * Example Service
 * Demonstrates the proper patterns for using TanStack Query with the API client.
 *
 * This file serves as a template for creating new services.
 * Copy and adapt this pattern for each new resource/domain.
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client';
import {
  createQueryKeyFactory,
  type ApiResponse,
  type PaginatedResponse,
  type PaginationParams,
  type ApiError,
} from '@/types/api';

// ============================================================================
// Types
// ============================================================================

/**
 * Example entity type
 * Replace with your actual entity interface
 */
export interface Example {
  id: string;
  title: string;
  description: string;
  status: 'active' | 'inactive' | 'pending';
  createdAt: string;
  updatedAt: string;
}

/**
 * Create example input type
 */
export interface CreateExampleInput {
  title: string;
  description: string;
  status?: Example['status'];
}

/**
 * Update example input type
 */
export interface UpdateExampleInput {
  title?: string;
  description?: string;
  status?: Example['status'];
}

/**
 * Example list filters
 */
export interface ExampleFilters extends PaginationParams {
  status?: Example['status'];
  search?: string;
}

// ============================================================================
// Query Key Factory
// ============================================================================

/**
 * Query key factory for examples
 * Use this pattern to ensure consistent query keys across the application
 *
 * Usage:
 * - exampleKeys.all - Invalidate all example queries
 * - exampleKeys.lists() - Invalidate all list queries
 * - exampleKeys.list(filters) - Specific list query with filters
 * - exampleKeys.details() - Invalidate all detail queries
 * - exampleKeys.detail(id) - Specific detail query
 */
export const exampleKeys = {
  ...createQueryKeyFactory('examples'),
  // Add custom query keys as needed
  search: (query: string) => ['examples', 'search', query] as const,
  byStatus: (status: Example['status']) => ['examples', 'by-status', status] as const,
};

// ============================================================================
// API Functions
// ============================================================================

/**
 * Fetch all examples with optional filters
 */
async function fetchExamples(filters?: ExampleFilters): Promise<PaginatedResponse<Example>> {
  return apiClient.get<PaginatedResponse<Example>>('/examples', {
    params: filters as Record<string, string | number | boolean | undefined>,
  });
}

/**
 * Fetch a single example by ID
 */
async function fetchExample(id: string): Promise<ApiResponse<Example>> {
  return apiClient.get<ApiResponse<Example>>(`/examples/${id}`);
}

/**
 * Create a new example
 */
async function createExample(input: CreateExampleInput): Promise<ApiResponse<Example>> {
  return apiClient.post<ApiResponse<Example>>('/examples', input);
}

/**
 * Update an existing example
 */
async function updateExample(
  id: string,
  input: UpdateExampleInput
): Promise<ApiResponse<Example>> {
  return apiClient.patch<ApiResponse<Example>>(`/examples/${id}`, input);
}

/**
 * Delete an example
 */
async function deleteExample(id: string): Promise<ApiResponse<null>> {
  return apiClient.delete<ApiResponse<null>>(`/examples/${id}`);
}

// ============================================================================
// Query Hooks
// ============================================================================

/**
 * Hook to fetch paginated list of examples
 *
 * @example
 * ```tsx
 * function ExampleList() {
 *   const { data, isLoading, error } = useExamples({ page: 1, limit: 10 });
 *
 *   if (isLoading) return <Skeleton />;
 *   if (error) return <ErrorMessage error={error} />;
 *
 *   return (
 *     <ul>
 *       {data?.data.map(example => (
 *         <li key={example.id}>{example.title}</li>
 *       ))}
 *     </ul>
 *   );
 * }
 * ```
 */
export function useExamples(
  filters?: ExampleFilters,
  options?: Omit<
    UseQueryOptions<PaginatedResponse<Example>, ApiError>,
    'queryKey' | 'queryFn'
  >
) {
  return useQuery({
    queryKey: exampleKeys.list(filters),
    queryFn: () => fetchExamples(filters),
    staleTime: 60 * 1000, // 1 minute
    ...options,
  });
}

/**
 * Hook to fetch a single example by ID
 *
 * @example
 * ```tsx
 * function ExampleDetail({ id }: { id: string }) {
 *   const { data, isLoading, error } = useExample(id);
 *
 *   if (isLoading) return <Skeleton />;
 *   if (error) return <ErrorMessage error={error} />;
 *
 *   return <h1>{data?.data.title}</h1>;
 * }
 * ```
 */
export function useExample(
  id: string,
  options?: Omit<
    UseQueryOptions<ApiResponse<Example>, ApiError>,
    'queryKey' | 'queryFn'
  >
) {
  return useQuery({
    queryKey: exampleKeys.detail(id),
    queryFn: () => fetchExample(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
}

// ============================================================================
// Mutation Hooks
// ============================================================================

/**
 * Hook to create a new example
 *
 * @example
 * ```tsx
 * function CreateExampleForm() {
 *   const createMutation = useCreateExample();
 *
 *   const handleSubmit = (data: CreateExampleInput) => {
 *     createMutation.mutate(data, {
 *       onSuccess: () => {
 *         router.push('/examples');
 *       },
 *     });
 *   };
 *
 *   return (
 *     <form onSubmit={handleSubmit}>
 *       // form fields...
 *       <button disabled={createMutation.isPending}>
 *         {createMutation.isPending ? 'Creating...' : 'Create'}
 *       </button>
 *     </form>
 *   );
 * }
 * ```
 */
export function useCreateExample(
  options?: Omit<
    UseMutationOptions<ApiResponse<Example>, ApiError, CreateExampleInput>,
    'mutationFn'
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createExample,
    onSuccess: (data) => {
      // Invalidate list queries to refetch with new item
      queryClient.invalidateQueries({ queryKey: exampleKeys.lists() });
      toast.success('Example created', {
        description: `"${data.data.title}" has been created successfully.`,
      });
    },
    onError: (error) => {
      toast.error('Failed to create example', {
        description: error.message,
      });
    },
    ...options,
  });
}

/**
 * Hook to update an existing example
 *
 * @example
 * ```tsx
 * function EditExampleForm({ example }: { example: Example }) {
 *   const updateMutation = useUpdateExample();
 *
 *   const handleSubmit = (data: UpdateExampleInput) => {
 *     updateMutation.mutate({ id: example.id, input: data });
 *   };
 *
 *   return (
 *     <form onSubmit={handleSubmit}>
 *       // form fields...
 *       <button disabled={updateMutation.isPending}>
 *         {updateMutation.isPending ? 'Saving...' : 'Save'}
 *       </button>
 *     </form>
 *   );
 * }
 * ```
 */
export function useUpdateExample(
  options?: Omit<
    UseMutationOptions<
      ApiResponse<Example>,
      ApiError,
      { id: string; input: UpdateExampleInput }
    >,
    'mutationFn'
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }) => updateExample(id, input),
    onSuccess: (data, { id }) => {
      // Update the cache for the specific item
      queryClient.setQueryData(exampleKeys.detail(id), data);
      // Invalidate list queries
      queryClient.invalidateQueries({ queryKey: exampleKeys.lists() });
      toast.success('Example updated', {
        description: `"${data.data.title}" has been updated successfully.`,
      });
    },
    onError: (error) => {
      toast.error('Failed to update example', {
        description: error.message,
      });
    },
    ...options,
  });
}

/**
 * Hook to delete an example
 *
 * @example
 * ```tsx
 * function DeleteExampleButton({ id, title }: { id: string; title: string }) {
 *   const deleteMutation = useDeleteExample();
 *
 *   const handleDelete = () => {
 *     if (confirm(`Delete "${title}"?`)) {
 *       deleteMutation.mutate(id);
 *     }
 *   };
 *
 *   return (
 *     <button onClick={handleDelete} disabled={deleteMutation.isPending}>
 *       {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
 *     </button>
 *   );
 * }
 * ```
 */
export function useDeleteExample(
  options?: Omit<UseMutationOptions<ApiResponse<null>, ApiError, string>, 'mutationFn'>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteExample,
    onSuccess: (_, id) => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: exampleKeys.detail(id) });
      // Invalidate list queries
      queryClient.invalidateQueries({ queryKey: exampleKeys.lists() });
      toast.success('Example deleted', {
        description: 'The example has been deleted successfully.',
      });
    },
    onError: (error) => {
      toast.error('Failed to delete example', {
        description: error.message,
      });
    },
    ...options,
  });
}

// ============================================================================
// Prefetch Functions
// ============================================================================

/**
 * Prefetch examples for a given filter
 * Use this in Server Components or before navigation
 *
 * @example
 * ```tsx
 * // In a Server Component
 * async function ExamplesPage() {
 *   await prefetchExamples(queryClient, { page: 1, limit: 10 });
 *   return <ExamplesList />;
 * }
 * ```
 */
export async function prefetchExamples(
  queryClient: ReturnType<typeof useQueryClient>,
  filters?: ExampleFilters
) {
  await queryClient.prefetchQuery({
    queryKey: exampleKeys.list(filters),
    queryFn: () => fetchExamples(filters),
    staleTime: 60 * 1000,
  });
}

/**
 * Prefetch a single example
 */
export async function prefetchExample(
  queryClient: ReturnType<typeof useQueryClient>,
  id: string
) {
  await queryClient.prefetchQuery({
    queryKey: exampleKeys.detail(id),
    queryFn: () => fetchExample(id),
    staleTime: 5 * 60 * 1000,
  });
}

// ============================================================================
// Service Object (Alternative API)
// ============================================================================

/**
 * Example service object
 * Provides an alternative, object-oriented API for the service
 * Some teams prefer this pattern over individual exports
 */
export const exampleService = {
  // Query keys
  keys: exampleKeys,

  // API functions
  api: {
    fetchAll: fetchExamples,
    fetchOne: fetchExample,
    create: createExample,
    update: updateExample,
    delete: deleteExample,
  },

  // Hooks
  hooks: {
    useExamples,
    useExample,
    useCreateExample,
    useUpdateExample,
    useDeleteExample,
  },

  // Prefetch
  prefetch: {
    examples: prefetchExamples,
    example: prefetchExample,
  },
};

export default exampleService;
