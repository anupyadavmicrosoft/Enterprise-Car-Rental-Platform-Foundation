import { USER_ROLES } from '../constants/roles';
import { AccessDecision } from '../types/rbac';

/**
 * Route Permission Evaluator for Middleware & Route Isolation
 * Strictly prevents role cross-access (e.g. Guest or Customer accessing Admin routes,
 * or Admin/Guest accessing isolated customer dashboards without proper roles).
 */
export function evaluatesRoutePermission(pathname: string, userRole: USER_ROLES): AccessDecision {
  // Admin Route Protection
  if (pathname.startsWith('/admin')) {
    if (userRole !== USER_ROLES.ADMIN) {
      return {
        allowed: false,
        reason: 'Admin role required to access administrative portals',
        redirectUrl: '/login?error=admin_required',
      };
    }
  }

  // Customer Route Protection
  if (pathname.startsWith('/customer')) {
    if (userRole !== USER_ROLES.CUSTOMER && userRole !== USER_ROLES.ADMIN) {
      return {
        allowed: false,
        reason: 'Customer account required to access bookings and profile',
        redirectUrl: '/login?error=customer_required',
      };
    }
  }

  // Auth pages check (if already logged in, redirect from login/register to dashboard)
  if ((pathname === '/login' || pathname === '/register') && userRole !== USER_ROLES.GUEST) {
    const defaultDashboard = userRole === USER_ROLES.ADMIN ? '/admin/dashboard' : '/customer/dashboard';
    return {
      allowed: true,
      redirectUrl: defaultDashboard,
    };
  }

  return { allowed: true };
}
