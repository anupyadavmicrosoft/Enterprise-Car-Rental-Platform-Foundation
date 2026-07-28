import { z } from 'zod';
import { VehicleStatus, TransmissionType, FuelType, AvailabilityType } from '../types/vehicle';

export const vehicleImageSchema = z.object({
  id: z.string().optional(),
  url: z.string().url('Must be a valid image URL'),
  isPrimary: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
  altText: z.string().optional(),
});

export const createVehicleSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  brand: z.string().min(2, 'Brand is required'),
  model: z.string().min(1, 'Model is required'),
  year: z.number().int().min(1990, 'Year must be 1990 or later').max(new Date().getFullYear() + 2, 'Invalid future year'),
  licensePlate: z.string().min(3, 'Valid registration/license plate is required (min 3 chars)'),
  vin: z.string().min(5, 'VIN must be at least 5 characters').optional().or(z.literal('')),
  categoryId: z.string().min(1, 'Category selection is required'),
  dailyRate: z.number().positive('Daily rental rate must be a positive number greater than 0'),
  transmission: z.nativeEnum(TransmissionType).default(TransmissionType.AUTOMATIC),
  fuelType: z.nativeEnum(FuelType).default(FuelType.PETROL),
  seats: z.number().int().min(1, 'At least 1 seat required').max(20, 'Max 20 seats').default(5),
  doors: z.number().int().min(2, 'At least 2 doors required').max(8, 'Max 8 doors').default(4),
  mileage: z.number().int().min(0, 'Mileage cannot be negative').default(0),
  status: z.nativeEnum(VehicleStatus).default(VehicleStatus.AVAILABLE),
  isFeatured: z.boolean().optional().default(false),
  images: z.array(vehicleImageSchema).optional().default([]),
  imageUrls: z.array(z.string()).optional().default([]),
  features: z.array(z.string()).optional().default([]),
  engine: z.string().optional(),
  horsepower: z.number().optional(),
  acceleration: z.string().optional(),
  topSpeed: z.string().optional(),
  description: z.string().optional(),
});

export const updateVehicleSchema = createVehicleSchema.partial();

export const createCategorySchema = z.object({
  name: z.string().min(2, 'Category name must be at least 2 characters'),
  slug: z.string().min(2, 'Slug must be at least 2 characters').regex(/^[a-z0-9-]+$/, 'Slug must be lowercase with hyphens'),
  description: z.string().optional(),
});

export const updateCategorySchema = createCategorySchema.partial();

export const createFeatureSchema = z.object({
  name: z.string().min(2, 'Feature name must be at least 2 characters'),
  code: z.string().min(2, 'Code must be at least 2 characters').regex(/^[A-Z0-9_]+$/, 'Code must be uppercase with underscores (e.g. GPS_NAV)'),
  category: z.string().min(2, 'Category is required (e.g. Comfort, Safety, Performance)'),
  description: z.string().optional(),
});

export const updateFeatureSchema = createFeatureSchema.partial();

export const createAvailabilitySchema = z.object({
  vehicleId: z.string().min(1, 'Vehicle ID is required'),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date must be YYYY-MM-DD'),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'End date must be YYYY-MM-DD'),
  type: z.nativeEnum(AvailabilityType).default(AvailabilityType.MAINTENANCE),
  reason: z.string().optional(),
});

export type CreateVehicleInput = z.infer<typeof createVehicleSchema>;
export type UpdateVehicleInput = z.infer<typeof updateVehicleSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type CreateFeatureInput = z.infer<typeof createFeatureSchema>;
export type CreateAvailabilityInput = z.infer<typeof createAvailabilitySchema>;

