import React from 'react';
import { useRBAC } from '../../hooks/useRBAC';
import { USER_ROLES } from '../../constants/roles';
import { PERMISSIONS } from '../../constants/permissions';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: USER_ROLES;
  requiredPermission?: PERMISSIONS;
  fallback?: React.ReactNode;
}

export function ProtectedRoute({
  children,
  requiredRole,
  requiredPermission,
  fallback,
}: ProtectedRouteProps) {
  const { can, role, isAdmin } = useRBAC();

  let isAuthorized = true;

  if (requiredRole && role !== requiredRole && !isAdmin()) {
    isAuthorized = false;
  }

  if (requiredPermission && !can(requiredPermission)) {
    isAuthorized = false;
  }

  if (!isAuthorized) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <div className="min-h-[400px] flex items-center justify-center p-6 bg-slate-50 border border-dashed border-slate-300 rounded-2xl">
        <div className="text-center max-w-md">
          <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4 text-xl font-bold">
            🔒
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">Access Restricted (403)</h3>
          <p className="text-xs text-slate-500 mb-4">
            Your current account role <span className="font-semibold text-slate-800">[{role}]</span> does not possess the required security clearance or permission.
          </p>
          <div className="inline-flex items-center px-3 py-1 bg-rose-50 text-rose-700 text-xs font-semibold rounded-lg border border-rose-200">
            Permission Required: {requiredPermission || requiredRole}
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
