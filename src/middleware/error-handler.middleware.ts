import { AppError } from '../utils/error-handler';
import { buildErrorResponse } from '../utils/api-response';

/**
 * Enterprise Global Error Handler Middleware
 * Normalizes all custom exceptions and unhandled errors into standardized JSON responses
 */
export function handleGlobalError(error: unknown) {
  if (error instanceof AppError) {
    return buildErrorResponse(error.message, error.statusCode, error.code, error.details);
  }

  const err = error as Error;
  console.error('[Unhandled Internal Error]', err);

  return buildErrorResponse(
    process.env.NODE_ENV === 'production' ? 'An unexpected internal server error occurred' : err.message || 'Internal Server Error',
    500,
    'INTERNAL_SERVER_ERROR'
  );
}
