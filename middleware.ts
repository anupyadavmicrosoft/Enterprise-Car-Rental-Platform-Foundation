import { USER_ROLES } from './src/constants/roles';
import { evaluatesRoutePermission } from './src/rbac/evaluate';

/**
 * Enterprise Next.js Edge / Server Middleware Placeholder for RBAC & Route Guarding.
 * Authenticates requests and verifies user roles (Guest, Customer, Admin) against protected route rules.
 */
export async function middleware(request: { url: string; headers: Headers }) {
  const url = new URL(request.url);
  const pathname = url.pathname;

  // Extract auth token / session header if present
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.replace('Bearer ', '').trim();

  // Determine user role from session token (Stub implementation for architecture validation)
  let userRole: USER_ROLES = USER_ROLES.GUEST;
  
  if (token.includes('admin')) {
    userRole = USER_ROLES.ADMIN;
  } else if (token.includes('customer')) {
    userRole = USER_ROLES.CUSTOMER;
  }

  // Evaluate RBAC for pathname
  const accessResult = evaluatesRoutePermission(pathname, userRole);

  if (!accessResult.allowed) {
    return {
      status: accessResult.redirectUrl ? 302 : 403,
      redirect: accessResult.redirectUrl || '/login',
      error: accessResult.reason || 'Unauthorized access to role restricted route',
    };
  }

  return {
    status: 200,
    headers: {
      'x-user-role': userRole,
      'x-middleware-rbac': 'passed',
    },
  };
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/customer/:path*',
    '/dashboard/:path*',
    '/api/v1/protected/:path*',
  ],
};
