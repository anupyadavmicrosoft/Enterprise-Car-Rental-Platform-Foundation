import { USER_ROLES } from '../constants/roles';
import { PERMISSIONS } from '../constants/permissions';
import { ROLE_PERMISSIONS_MATRIX } from './roles';

/**
 * Checks if a specific role possesses a required permission
 */
export function roleHasPermission(role: USER_ROLES, permission: PERMISSIONS): boolean {
  const permissions = ROLE_PERMISSIONS_MATRIX[role] || [];
  return permissions.includes(permission);
}

/**
 * Gets all permissions associated with a role
 */
export function getPermissionsForRole(role: USER_ROLES): PERMISSIONS[] {
  return ROLE_PERMISSIONS_MATRIX[role] || [];
}
