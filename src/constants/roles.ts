/**
 * Enterprise System Roles
 * Strict RBAC Role hierarchy for platform isolation
 */
export enum USER_ROLES {
  GUEST = 'GUEST',
  CUSTOMER = 'CUSTOMER',
  ADMIN = 'ADMIN',
}

export const ALL_ROLES = [USER_ROLES.GUEST, USER_ROLES.CUSTOMER, USER_ROLES.ADMIN] as const;
