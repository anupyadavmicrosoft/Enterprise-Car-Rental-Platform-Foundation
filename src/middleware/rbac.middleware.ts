import { PERMISSIONS } from '../constants/permissions';
import { USER_ROLES } from '../constants/roles';
import { assertPermission, assertRole } from '../rbac/guards';

export function checkPermission(userRole: USER_ROLES | undefined, requiredPermission: PERMISSIONS): void {
  assertPermission(userRole, requiredPermission);
}

export function checkRole(userRole: USER_ROLES | undefined, requiredRole: USER_ROLES): void {
  assertRole(userRole, requiredRole);
}
