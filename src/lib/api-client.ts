/**
 * API Client
 * A type-safe fetch wrapper with interceptors for authentication
 */

import { ApiError, type ApiErrorResponse, type RequestConfig } from '@/types/api';

// Environment configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';
const DEFAULT_TIMEOUT = 30000; // 30 seconds

// Request interceptor type
type RequestInterceptor = (config: RequestInit) => RequestInit | Promise<RequestInit>;

// Response interceptor type
type ResponseInterceptor = (response: Response) => Response | Promise<Response>;

// Interceptors storage
const requestInterceptors: RequestInterceptor[] = [];
const responseInterceptors: ResponseInterceptor[] = [];

/**
 * Add a request interceptor
 * @param interceptor - Function to transform request config
 * @returns Function to remove the interceptor
 */
export function addRequestInterceptor(interceptor: RequestInterceptor): () => void {
  requestInterceptors.push(interceptor);
  return () => {
    const index = requestInterceptors.indexOf(interceptor);
    if (index !== -1) {
      requestInterceptors.splice(index, 1);
    }
  };
}

/**
 * Add a response interceptor
 * @param interceptor - Function to transform response
 * @returns Function to remove the interceptor
 */
export function addResponseInterceptor(interceptor: ResponseInterceptor): () => void {
  responseInterceptors.push(interceptor);
  return () => {
    const index = responseInterceptors.indexOf(interceptor);
    if (index !== -1) {
      responseInterceptors.splice(index, 1);
    }
  };
}

/**
 * Build URL with query parameters
 */
function buildUrl(endpoint: string, params?: Record<string, string | number | boolean | undefined>): string {
  const origin = API_BASE_URL.startsWith('http')
    ? ''
    : (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000');

  const url = new URL(`${origin}${API_BASE_URL}${endpoint}`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        url.searchParams.append(key, String(value));
      }
    });
  }

  return url.toString();
}

/**
 * Apply request interceptors
 */
async function applyRequestInterceptors(config: RequestInit): Promise<RequestInit> {
  let currentConfig = config;
  for (const interceptor of requestInterceptors) {
    currentConfig = await interceptor(currentConfig);
  }
  return currentConfig;
}

/**
 * Apply response interceptors
 */
async function applyResponseInterceptors(response: Response): Promise<Response> {
  let currentResponse = response;
  for (const interceptor of responseInterceptors) {
    currentResponse = await interceptor(currentResponse);
  }
  return currentResponse;
}

/**
 * Parse error response
 */
async function parseErrorResponse(response: Response): Promise<ApiError> {
  try {
    const errorData: ApiErrorResponse = await response.json();
    return ApiError.fromResponse(errorData);
  } catch {
    return new ApiError(
      response.statusText || 'An unexpected error occurred',
      response.status
    );
  }
}

/**
 * Fetch with timeout
 */
async function fetchWithTimeout(
  url: string,
  config: RequestInit,
  timeout: number
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...config,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Core request function
 */
async function request<T>(
  endpoint: string,
  options: RequestConfig & { body?: unknown } = {}
): Promise<T> {
  const { params, timeout = DEFAULT_TIMEOUT, ...init } = options;

  // Build URL with query params
  const url = buildUrl(endpoint, params);

  // Default headers
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...init.headers,
  };

  // Prepare request config - exclude body from init spread to handle it separately
  const { body: _, ...restInit } = init as { body?: unknown };
  let config: RequestInit = {
    ...restInit,
    headers,
  };

  // Serialize body if present
  if (options.body !== undefined) {
    config.body = JSON.stringify(options.body);
  }

  // Apply request interceptors
  config = await applyRequestInterceptors(config);

  try {
    // Make the request with timeout
    let response = await fetchWithTimeout(url, config, timeout);

    // Apply response interceptors
    response = await applyResponseInterceptors(response);

    // Handle error responses
    if (!response.ok) {
      throw await parseErrorResponse(response);
    }

    // Handle empty responses
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      return {} as T;
    }

    // Parse and return JSON
    const data: T = await response.json();
    return data;
  } catch (error) {
    // Handle abort errors (timeout)
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError('Request timeout', 408);
    }

    // Handle network errors
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      throw new ApiError('Network error. Please check your connection.', 0);
    }

    // Re-throw ApiError
    if (ApiError.isApiError(error)) {
      throw error;
    }

    // Handle unknown errors
    throw new ApiError(
      error instanceof Error ? error.message : 'An unexpected error occurred',
      500
    );
  }
}

/**
 * API Client object with HTTP methods
 */
export const apiClient = {
  /**
   * GET request
   */
  get: <T>(endpoint: string, config?: RequestConfig): Promise<T> => {
    return request<T>(endpoint, { ...config, method: 'GET' });
  },

  /**
   * POST request
   */
  post: <T>(endpoint: string, data?: unknown, config?: RequestConfig): Promise<T> => {
    return request<T>(endpoint, { ...config, method: 'POST', body: data });
  },

  /**
   * PUT request
   */
  put: <T>(endpoint: string, data?: unknown, config?: RequestConfig): Promise<T> => {
    return request<T>(endpoint, { ...config, method: 'PUT', body: data });
  },

  /**
   * PATCH request
   */
  patch: <T>(endpoint: string, data?: unknown, config?: RequestConfig): Promise<T> => {
    return request<T>(endpoint, { ...config, method: 'PATCH', body: data });
  },

  /**
   * DELETE request
   */
  delete: <T>(endpoint: string, config?: RequestConfig): Promise<T> => {
    return request<T>(endpoint, { ...config, method: 'DELETE' });
  },
};

// Auth token interceptor setup helper
export function setupAuthInterceptor(getToken: () => string | null | Promise<string | null>) {
  return addRequestInterceptor(async (config) => {
    const token = await getToken();
    if (token) {
      return {
        ...config,
        headers: {
          ...config.headers,
          Authorization: `Bearer ${token}`,
        },
      };
    }
    return config;
  });
}

// 401 Unauthorized handler setup helper
export function setupUnauthorizedInterceptor(onUnauthorized: () => void) {
  return addResponseInterceptor(async (response) => {
    if (response.status === 401) {
      onUnauthorized();
    }
    return response;
  });
}

export default apiClient;
