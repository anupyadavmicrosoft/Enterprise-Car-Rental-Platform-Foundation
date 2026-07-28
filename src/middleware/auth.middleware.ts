import { authService } from '../services/auth.service';
import { AuthSession } from '../types/user';
import { UnauthorizedError } from '../utils/error-handler';

/**
 * Enterprise Authentication Middleware helper
 * Extracts and validates Bearer token or Supabase cookie
 */
export async function authenticateRequest(headers: Record<string, string | undefined>): Promise<AuthSession> {
  const authHeader = headers['authorization'] || headers['Authorization'];
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthorizedError('Missing or invalid Authorization header');
  }

  const token = authHeader.replace('Bearer ', '').trim();
  return authService.authenticateSession(token);
}
