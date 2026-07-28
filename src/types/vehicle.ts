export enum VehicleStatus {
  AVAILABLE = 'AVAILABLE',
  RENTED = 'RENTED',
  MAINTENANCE = 'MAINTENANCE',
  RESERVED = 'RESERVED',
  OUT_OF_SERVICE = 'OUT_OF_SERVICE',
}

export enum TransmissionType {
  AUTOMATIC = 'AUTOMATIC',
  MANUAL = 'MANUAL',
}

export enum FuelType {
  PETROL = 'PETROL',
  DIESEL = 'DIESEL',
  HYBRID = 'HYBRID',
  ELECTRIC = 'ELECTRIC',
}

export enum AvailabilityType {
  MAINTENANCE = 'MAINTENANCE',
  RESERVED = 'RESERVED',
  UNAVAILABLE = 'UNAVAILABLE',
  BOOKING = 'BOOKING',
}

export interface VehicleImage {
  id?: string;
  vehicleId?: string;
  url: string;
  isPrimary: boolean;
  sortOrder: number;
  altText?: string;
  fileName?: string;
  fileSize?: number;
}

export interface VehicleCategory {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  description?: string;
  vehicleCount?: number;
  isDeleted?: boolean;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface VehicleFeature {
  id: string;
  name: string;
  code: string;
  category: string; // e.g., 'Performance', 'Comfort', 'Safety', 'Technology'
  description?: string;
  isDeleted?: boolean;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface VehicleAvailability {
  id: string;
  vehicleId: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  type: AvailabilityType;
  reason?: string;
  status: 'SCHEDULED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface Vehicle {
  id: string;
  title: string;
  brand: string;
  model: string;
  year: number;
  licensePlate: string;
  vin?: string;
  categoryId: string;
  category?: VehicleCategory;
  dailyRate: number;
  transmission: TransmissionType;
  fuelType: FuelType;
  seats: number;
  doors: number;
  mileage: number;
  status: VehicleStatus;
  isFeatured?: boolean;
  isPopular?: boolean;
  isDeleted?: boolean;
  images?: VehicleImage[];
  imageUrls: string[];
  features: string[];
  engine?: string;
  horsepower?: number;
  acceleration?: string;
  topSpeed?: string;
  luggageCapacity?: number;
  description?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface VehicleFilterParams {
  categoryId?: string;
  brand?: string;
  status?: VehicleStatus | 'ALL';
  transmission?: TransmissionType | 'ALL';
  fuelType?: FuelType | 'ALL';
  minPrice?: number;
  maxPrice?: number;
  seats?: number;
  isFeatured?: boolean;
  searchQuery?: string;
  sortBy?: 'price_asc' | 'price_desc' | 'year_desc' | 'title_asc' | 'created_desc';
  page?: number;
  limit?: number;
  includeDeleted?: boolean;
}

export interface PaginatedVehiclesResponse {
  vehicles: Vehicle[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

