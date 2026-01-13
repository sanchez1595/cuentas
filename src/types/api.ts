/**
 * API Response Types
 * Standard types for API responses and error handling
 */

// Base API response wrapper
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

// Paginated API response
export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
  success: boolean;
}

export interface PaginationMeta {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// Pagination query parameters
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// API Error response
export interface ApiErrorResponse {
  error: string;
  message: string;
  statusCode: number;
  details?: Record<string, string[]>;
}

// Custom API Error class
export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly details?: Record<string, string[]>;

  constructor(message: string, statusCode: number, details?: Record<string, string[]>) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.details = details;
  }

  static fromResponse(response: ApiErrorResponse): ApiError {
    return new ApiError(response.message, response.statusCode, response.details);
  }

  static isApiError(error: unknown): error is ApiError {
    return error instanceof ApiError;
  }
}

// Request configuration
export interface RequestConfig extends Omit<RequestInit, 'body'> {
  params?: Record<string, string | number | boolean | undefined>;
  timeout?: number;
}

// HTTP methods
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

// Query key factory type
export type QueryKeyFactory<T extends string> = {
  all: readonly [T];
  lists: () => readonly [T, 'list'];
  list: (params?: PaginationParams) => readonly [T, 'list', PaginationParams | undefined];
  details: () => readonly [T, 'detail'];
  detail: (id: string | number) => readonly [T, 'detail', string | number];
};

// Create a query key factory for a resource
export function createQueryKeyFactory<T extends string>(resource: T): QueryKeyFactory<T> {
  return {
    all: [resource] as const,
    lists: () => [resource, 'list'] as const,
    list: (params?: PaginationParams) => [resource, 'list', params] as const,
    details: () => [resource, 'detail'] as const,
    detail: (id: string | number) => [resource, 'detail', id] as const,
  };
}
