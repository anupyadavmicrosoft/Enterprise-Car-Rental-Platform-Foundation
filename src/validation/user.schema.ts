import { z } from 'zod';
import { USER_ROLES } from '../constants/roles';

export const updateProfileSchema = z.object({
  firstName: z.string().min(2, 'First name is required').optional(),
  lastName: z.string().min(2, 'Last name is required').optional(),
  phoneNumber: z.string().optional(),
  licenseNo: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
});

export const updateUserRoleSchema = z.object({
  role: z.nativeEnum(USER_ROLES),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;
