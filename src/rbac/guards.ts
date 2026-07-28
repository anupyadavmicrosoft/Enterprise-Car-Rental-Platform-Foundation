import { USER_ROLES } from '../constants/roles';
import { PERMISSIONS } from '../constants/permissions';
import { roleHasPermission } from './permissions';
import { ForbiddenError, UnauthorizedError } from '../utils/error-handler';

/**
 * Server-Side RBAC Guard helper functions
 */
export function assertRole(userRole: USER_ROLES | undefined, requiredRole: USER_ROLES): void {
  if (!userRole) {
    throw new UnauthorizedError('Authentication required');
  }
  if (userRole !== requiredRole && userRole !== USER_ROLES.ADMIN) {
    throw new ForbiddenError(`Role '${userRole}' is not authorized to perform this action`);
  }
}

export function assertPermission(userRole: USER_ROLES | undefined, permission: PERMISSIONS): void {
  if (!userRole) {
    throw new UnauthorizedError('Authentication required');
  }
  if (!roleHasPermission(userRole, permission)) {
    throw new ForbiddenError(`Permission '${permission}' denied for role '${userRole}'`);
  }
}
