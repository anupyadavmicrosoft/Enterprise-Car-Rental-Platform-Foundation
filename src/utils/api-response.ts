import { ApiResponse, PaginatedResponse, PaginatedMeta } from '../types/api';

export function buildSuccessResponse<T>(data: T, message = 'Success', statusCode = 200): ApiResponse<T> {
  return {
    success: true,
    message,
    data,
    timestamp: new Date().toISOString(),
  };
}

export function buildPaginatedResponse<T>(
  data: T[],
  meta: PaginatedMeta,
  message = 'Success'
): PaginatedResponse<T> {
  return {
    success: true,
    message,
    data,
    meta,
    timestamp: new Date().toISOString(),
  };
}

export function buildErrorResponse(
  message: string,
  statusCode = 500,
  code = 'INTERNAL_ERROR',
  details?: unknown
): ApiResponse<null> {
  return {
    success: false,
    message,
    error: {
      code,
      details,
    },
    timestamp: new Date().toISOString(),
  };
}
