'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { toast } from 'sonner';

interface QueryProviderProps {
  children: ReactNode;
}

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Data is considered fresh for 1 minute
        staleTime: 60 * 1000,
        // Cache data for 5 minutes
        gcTime: 5 * 60 * 1000,
        // Don't refetch on window focus by default
        refetchOnWindowFocus: false,
        // Retry failed requests up to 3 times with exponential backoff
        retry: 3,
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      },
      mutations: {
        // Retry mutations once on failure
        retry: 1,
        // Global error handler for mutations
        onError: (error) => {
          const message =
            error instanceof Error ? error.message : 'An unexpected error occurred';
          toast.error('Operation failed', {
            description: message,
          });
        },
      },
    },
  });
}

// Browser-side query client singleton
let browserQueryClient: QueryClient | undefined = undefined;

function getQueryClient() {
  if (typeof window === 'undefined') {
    // Server: always make a new query client
    return makeQueryClient();
  }
  // Browser: reuse existing query client
  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient();
  }
  return browserQueryClient;
}

export function QueryProvider({ children }: QueryProviderProps) {
  const [queryClient] = useState(getQueryClient);

  const handleSuccess = useCallback((message: string) => {
    toast.success('Success', {
      description: message,
    });
  }, []);

  const handleError = useCallback((error: Error) => {
    toast.error('Error', {
      description: error.message,
    });
  }, []);

  // Expose handlers for manual use in mutations
  queryClient.setDefaultOptions({
    ...queryClient.getDefaultOptions(),
    mutations: {
      ...queryClient.getDefaultOptions().mutations,
      meta: {
        onSuccess: handleSuccess,
        onError: handleError,
      },
    },
  });

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
