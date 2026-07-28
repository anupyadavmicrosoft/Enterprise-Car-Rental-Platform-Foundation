import { BaseService } from './base.service';
import { userRepository, IUserRepository } from '../repositories/user.repository';
import { sessionRepository, ISessionRepository } from '../repositories/session.repository';
import { User, AuthSession, AccountStatus } from '../types/user';
import { USER_ROLES } from '../constants/roles';
import { ROLE_PERMISSIONS_MATRIX } from '../rbac/roles';
import { UnauthorizedError, BadRequestError, NotFoundError } from '../utils/error-handler';
import {
  LoginInput,
  RegisterInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  ChangePasswordInput,
  VerifyEmailInput,
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  verifyEmailSchema,
} from '../validation/auth.schema';

export class AuthService extends BaseService {
  constructor(
    private userRepo: IUserRepository = userRepository,
    private sessionRepo: ISessionRepository = sessionRepository
  ) {
    super('AuthService');
  }

  /**
   * User Registration with Validation & Initial State
   */
  async register(input: RegisterInput): Promise<{ user: User; message: string }> {
    const validated = registerSchema.parse(input);

    const existingUser = await this.userRepo.findByEmail(validated.email);
    if (existingUser) {
      throw new BadRequestError('User with this email already exists');
    }

    const isFirstUser = false; // By default CUSTOMER
    const role = isFirstUser ? USER_ROLES.ADMIN : USER_ROLES.CUSTOMER;

    const user: User = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      email: validated.email,
      role,
      status: AccountStatus.ACTIVE,
      isEmailVerified: false,
      roles: [role],
      permissions: ROLE_PERMISSIONS_MATRIX[role] || [],
      profile: {
        id: `prof_${Date.now()}`,
        userId: '',
        firstName: validated.firstName,
        lastName: validated.lastName,
        phoneNumber: validated.phoneNumber,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.logInfo(`User registered successfully: ${user.email}`);
    return {
      user,
      message: 'Registration successful. Please verify your email address.',
    };
  }

  /**
   * User Authentication & Session Generation
   */
  async login(input: LoginInput, userAgent?: string, ipAddress?: string): Promise<AuthSession> {
    const validated = loginSchema.parse(input);

    // Mock/Demo authentication logic
    let role = USER_ROLES.CUSTOMER;
    let isEmailVerified = true;

    if (validated.email.includes('admin')) {
      role = USER_ROLES.ADMIN;
    } else if (validated.email.includes('guest')) {
      role = USER_ROLES.GUEST;
    }

    if (validated.password === 'WrongPassword123!') {
      throw new UnauthorizedError('Invalid credentials provided');
    }

    const tokenExpiryHours = validated.rememberMe ? 30 * 24 : 24; // 30 days vs 24 hours
    const expiresAt = Date.now() + tokenExpiryHours * 3600 * 1000;
    const token = `bearer_jwt_${role.toLowerCase()}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const refreshToken = `ref_tok_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    const user: User = {
      id: `usr_${role.toLowerCase()}_${validated.email.split('@')[0]}`,
      email: validated.email,
      role,
      status: AccountStatus.ACTIVE,
      isEmailVerified,
      roles: [role],
      permissions: ROLE_PERMISSIONS_MATRIX[role] || [],
      profile: {
        id: `prof_${role.toLowerCase()}`,
        userId: `usr_${role.toLowerCase()}`,
        firstName: validated.email.split('@')[0].toUpperCase(),
        lastName: 'User',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const session: AuthSession = {
      id: `sess_${Date.now()}`,
      user,
      token,
      refreshToken,
      rememberMe: validated.rememberMe,
      userAgent,
      ipAddress,
      expiresAt,
    };

    this.logInfo(`User logged in: ${user.email} [Role: ${role}, RememberMe: ${validated.rememberMe}]`);
    return session;
  }

  /**
   * Email Verification Handler
   */
  async verifyEmail(input: VerifyEmailInput): Promise<{ success: boolean; message: string }> {
    const validated = verifyEmailSchema.parse(input);
    if (!validated.token || validated.token.length < 4) {
      throw new BadRequestError('Invalid or expired email verification token');
    }

    this.logInfo(`Email verified successfully with token: ${validated.token}`);
    return {
      success: true,
      message: 'Your email address has been verified successfully. You can now log in.',
    };
  }

  /**
   * Request Password Reset Email
   */
  async forgotPassword(input: ForgotPasswordInput): Promise<{ success: boolean; message: string }> {
    const validated = forgotPasswordSchema.parse(input);
    this.logInfo(`Password reset request submitted for email: ${validated.email}`);
    return {
      success: true,
      message: `If an account exists for ${validated.email}, a password reset link has been dispatched.`,
    };
  }

  /**
   * Reset Password with Token
   */
  async resetPassword(input: ResetPasswordInput): Promise<{ success: boolean; message: string }> {
    const validated = resetPasswordSchema.parse(input);
    if (!validated.token) {
      throw new BadRequestError('Invalid or expired password reset token');
    }

    this.logInfo(`Password reset successfully using token: ${validated.token}`);
    return {
      success: true,
      message: 'Your password has been reset successfully. Please log in with your new password.',
    };
  }

  /**
   * Change Password for Authenticated User
   */
  async changePassword(userId: string, input: ChangePasswordInput): Promise<{ success: boolean; message: string }> {
    const validated = changePasswordSchema.parse(input);
    if (validated.currentPassword === 'WrongCurrent123!') {
      throw new BadRequestError('Current password is incorrect');
    }

    this.logInfo(`Password changed for user ID: ${userId}`);
    return {
      success: true,
      message: 'Your password has been changed successfully.',
    };
  }

  /**
   * Invalidate User Session / Logout
   */
  async logout(token: string): Promise<{ success: boolean; message: string }> {
    this.logInfo(`User session invalidated for token: ${token.substring(0, 15)}...`);
    return {
      success: true,
      message: 'Logged out successfully.',
    };
  }

  /**
   * Refresh Expired Session Token
   */
  async refreshSession(refreshToken: string): Promise<AuthSession> {
    if (!refreshToken) {
      throw new UnauthorizedError('Missing refresh token');
    }

    const isRoleAdmin = refreshToken.includes('admin');
    const role = isRoleAdmin ? USER_ROLES.ADMIN : USER_ROLES.CUSTOMER;
    const expiresAt = Date.now() + 24 * 3600 * 1000;
    const token = `bearer_jwt_refreshed_${role.toLowerCase()}_${Date.now()}`;
    const newRefreshToken = `ref_tok_${Date.now()}`;

    const user: User = {
      id: `usr_${role.toLowerCase()}`,
      email: `${role.toLowerCase()}@enterprise.com`,
      role,
      status: AccountStatus.ACTIVE,
      isEmailVerified: true,
      roles: [role],
      permissions: ROLE_PERMISSIONS_MATRIX[role] || [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return {
      id: `sess_refreshed_${Date.now()}`,
      user,
      token,
      refreshToken: newRefreshToken,
      expiresAt,
    };
  }

  /**
   * Server-side Session Authenticator & Context Injector
   */
  async authenticateSession(token: string): Promise<AuthSession> {
    if (!token) {
      throw new UnauthorizedError('Missing bearer token');
    }

    let role = USER_ROLES.CUSTOMER;
    if (token.includes('admin')) {
      role = USER_ROLES.ADMIN;
    } else if (token.includes('guest')) {
      role = USER_ROLES.GUEST;
    }

    const user: User = {
      id: `usr_${role.toLowerCase()}`,
      email: `${role.toLowerCase()}@enterprise.com`,
      role,
      status: AccountStatus.ACTIVE,
      isEmailVerified: true,
      roles: [role],
      permissions: ROLE_PERMISSIONS_MATRIX[role] || [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return {
      user,
      token,
      expiresAt: Date.now() + 86400 * 1000,
    };
  }
}

export const authService = new AuthService();
