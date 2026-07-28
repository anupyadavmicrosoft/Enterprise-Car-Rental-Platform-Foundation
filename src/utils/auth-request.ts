import { USER_ROLES } from '../constants/roles';
import { PERMISSIONS } from '../constants/permissions';
import { roleHasPermission } from '../rbac/permissions';

export function getRoleFromRequest(req: Request): USER_ROLES {
  const headerRole = req.headers.get('x-user-role')?.toUpperCase();
  if (headerRole && Object.values(USER_ROLES).includes(headerRole as USER_ROLES)) {
    return headerRole as USER_ROLES;
  }

  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.replace('Bearer ', '').trim();
    if (token.includes('admin') || token.includes('ADMIN')) {
      return USER_ROLES.ADMIN;
    }
    if (token.includes('customer') || token.includes('CUSTOMER')) {
      return USER_ROLES.CUSTOMER;
    }
  }

  return USER_ROLES.GUEST;
}

export function enforcePermission(req: Request, requiredPermission: PERMISSIONS): USER_ROLES {
  const role = getRoleFromRequest(req);
  if (!roleHasPermission(role, requiredPermission)) {
    throw new Error(`Forbidden: Role [${role}] lacks permission '${requiredPermission}'`);
  }
  return role;
}

export function enforceAdmin(req: Request): USER_ROLES {
  const role = getRoleFromRequest(req);
  if (role !== USER_ROLES.ADMIN) {
    throw new Error(`Forbidden: Admin role strictly required. Active role: [${role}]`);
  }
  return role;
}
