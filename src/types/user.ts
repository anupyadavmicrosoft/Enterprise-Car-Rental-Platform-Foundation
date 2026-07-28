import { USER_ROLES } from '../constants/roles';

export enum AccountStatus {
  PENDING = 'PENDING',
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  DELETED = 'DELETED',
}

export interface UserProfile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  avatarUrl?: string;
  licenseNo?: string;
  address?: string;
  city?: string;
  country?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  email: string;
  role: USER_ROLES;
  status: AccountStatus;
  isEmailVerified?: boolean;
  roles?: string[];
  permissions?: string[];
  profile?: UserProfile;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthSession {
  id?: string;
  user: User;
  token: string;
  refreshToken?: string;
  rememberMe?: boolean;
  userAgent?: string;
  ipAddress?: string;
  expiresAt: number;
}
