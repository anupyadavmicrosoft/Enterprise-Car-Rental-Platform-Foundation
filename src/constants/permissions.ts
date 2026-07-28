/**
 * Granular System Permissions for RBAC Matrix
 */
export enum PERMISSIONS {
  // Public / Guest
  VEHICLES_VIEW = 'vehicles:view',
  CATEGORIES_VIEW = 'categories:view',

  // Customer
  BOOKINGS_CREATE = 'bookings:create',
  BOOKINGS_VIEW_OWN = 'bookings:view_own',
  BOOKINGS_CANCEL_OWN = 'bookings:cancel_own',
  PROFILE_MANAGE = 'profile:manage',
  PAYMENTS_MAKE = 'payments:make',

  // Admin
  VEHICLES_MANAGE = 'vehicles:manage',
  BOOKINGS_MANAGE_ALL = 'bookings:manage_all',
  USERS_MANAGE = 'users:manage',
  ANALYTICS_VIEW = 'analytics:view',
  SYSTEM_SETTINGS = 'system:settings',
  AUDIT_LOGS_VIEW = 'audit_logs:view',
}
