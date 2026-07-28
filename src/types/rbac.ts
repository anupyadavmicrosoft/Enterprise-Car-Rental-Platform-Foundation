import { USER_ROLES } from '../constants/roles';
import { PERMISSIONS } from '../constants/permissions';

export type RolePermissionMap = Record<USER_ROLES, PERMISSIONS[]>;

export interface AccessDecision {
  allowed: boolean;
  reason?: string;
  redirectUrl?: string;
}

export interface SecurityUserContext {
  id: string;
  email: string;
  role: USER_ROLES;
  permissions: PERMISSIONS[];
}
