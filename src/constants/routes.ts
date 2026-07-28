/**
 * System Route Definitions mapped to Role Security Boundaries
 */
export const ROUTES = {
  PUBLIC: {
    HOME: '/',
    VEHICLES: '/vehicles',
    VEHICLE_DETAIL: (id: string) => `/vehicles/${id}`,
    ABOUT: '/about',
    CONTACT: '/contact',
    LOGIN: '/login',
    REGISTER: '/register',
    FORGOT_PASSWORD: '/forgot-password',
  },
  CUSTOMER: {
    DASHBOARD: '/customer/dashboard',
    BOOKINGS: '/customer/bookings',
    BOOKING_DETAIL: (id: string) => `/customer/bookings/${id}`,
    PAYMENTS: '/customer/payments',
    PROFILE: '/customer/profile',
    SETTINGS: '/customer/settings',
  },
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    FLEET: '/admin/fleet',
    VEHICLE_ADD: '/admin/fleet/new',
    VEHICLE_EDIT: (id: string) => `/admin/fleet/${id}/edit`,
    RESERVATIONS: '/admin/reservations',
    CUSTOMERS: '/admin/customers',
    ANALYTICS: '/admin/analytics',
    AUDIT_LOGS: '/admin/audit-logs',
    SETTINGS: '/admin/settings',
  },
  API: {
    V1: '/api/v1',
    AUTH: '/api/v1/auth',
    VEHICLES: '/api/v1/vehicles',
    BOOKINGS: '/api/v1/bookings',
    PAYMENTS: '/api/v1/payments',
    ADMIN: '/api/v1/admin',
  },
} as const;
