import React from 'react';
import { useRBAC } from '../../hooks/useRBAC';
import { USER_ROLES } from '../../constants/roles';
import { PERMISSIONS } from '../../constants/permissions';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: USER_ROLES;
  requiredPermission?: PERMISSIONS;
  fallback?: React.ReactNode;
  onNavigate?: (page: string) => void;
}

export function ProtectedRoute({
  children,
  requiredRole,
  requiredPermission,
  fallback,
  onNavigate,
}: ProtectedRouteProps) {
  const { can, role } = useRBAC();

  let isAuthorized = true;

  if (requiredRole && role !== requiredRole) {
    isAuthorized = false;
  }

  if (requiredPermission && !can(requiredPermission)) {
    isAuthorized = false;
  }

  if (!isAuthorized) {
    if (fallback) {
      return <>{fallback}</>;
    }

    const defaultDashboard = role === USER_ROLES.ADMIN ? 'admin-dashboard' : role === USER_ROLES.CUSTOMER ? 'customer-dashboard' : 'login';

    return (
      <div className="min-h-[400px] flex items-center justify-center p-6 bg-card border border-dashed border-border rounded-2xl">
        <div className="text-center max-w-md">
          <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4 text-xl font-bold">
            🔒
          </div>
          <h3 className="text-lg font-bold text-foreground mb-1">Access Restricted (403)</h3>
          <p className="text-xs text-muted-foreground mb-4">
            Your authenticated role <span className="font-semibold text-foreground">[{role}]</span> does not have access to this portal.
          </p>
          <div className="inline-flex items-center px-3 py-1 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold rounded-lg border border-rose-500/20 mb-6">
            Required Role: {requiredRole || requiredPermission}
          </div>
          <div>
            <button
              onClick={() => {
                if (onNavigate) {
                  onNavigate(defaultDashboard);
                } else {
                  window.location.href = defaultDashboard === 'admin-dashboard' ? '/admin/dashboard' : defaultDashboard === 'customer-dashboard' ? '/customer/dashboard' : '/login';
                }
              }}
              className="px-4 py-2 bg-primary text-primary-foreground text-xs font-bold rounded-xl shadow-xs hover:bg-primary/90 transition-all cursor-pointer"
            >
              Return to Authorized Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
