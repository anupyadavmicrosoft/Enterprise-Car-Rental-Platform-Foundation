import { securityConfig } from '../config/security.config';

const requestCounts = new Map<string, { count: number; resetTime: number }>();

/**
 * Enterprise Rate Limiter Guard
 */
export function enforceRateLimit(ipAddress: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const windowMs = securityConfig.rateLimiting.windowMs;
  const maxRequests = securityConfig.rateLimiting.maxRequests;

  const clientData = requestCounts.get(ipAddress);

  if (!clientData || now > clientData.resetTime) {
    requestCounts.set(ipAddress, { count: 1, resetTime: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1 };
  }

  if (clientData.count >= maxRequests) {
    return { allowed: false, remaining: 0 };
  }

  clientData.count += 1;
  return { allowed: true, remaining: maxRequests - clientData.count };
}
