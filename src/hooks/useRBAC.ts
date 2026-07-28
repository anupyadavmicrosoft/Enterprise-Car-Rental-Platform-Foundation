import { useAuth } from './useAuth';
import { PERMISSIONS } from '../constants/permissions';
import { USER_ROLES } from '../constants/roles';
import { roleHasPermission, getPermissionsForRole } from '../rbac/permissions';

export function useRBAC() {
  const { role } = useAuth();

  const can = (permission: PERMISSIONS): boolean => {
    return roleHasPermission(role, permission);
  };

  const isRole = (requiredRole: USER_ROLES): boolean => {
    return role === requiredRole;
  };

  const isAdmin = (): boolean => role === USER_ROLES.ADMIN;
  const isCustomer = (): boolean => role === USER_ROLES.CUSTOMER;
  const isGuest = (): boolean => role === USER_ROLES.GUEST;

  return {
    role,
    permissions: getPermissionsForRole(role),
    can,
    isRole,
    isAdmin,
    isCustomer,
    isGuest,
  };
}
