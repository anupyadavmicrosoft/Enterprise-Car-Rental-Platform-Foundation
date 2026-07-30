import { BaseRepository, IBaseRepository } from './base.repository';
import {
  Vehicle,
  VehicleCategory,
  VehicleFeature,
  VehicleAvailability,
  VehicleFilterParams,
  VehicleStatus,
  PaginatedVehiclesResponse,
  VehicleImage,
} from '../types/vehicle';
import { SEED_CATEGORIES, SEED_VEHICLES } from '../data/mockVehicles';
import { supabaseClient } from '../supabase/client';

export interface IVehicleRepository extends IBaseRepository<Vehicle> {
  findPaginated(filters: VehicleFilterParams): Promise<PaginatedVehiclesResponse>;
  findAvailableVehicles(filters: VehicleFilterParams): Promise<Vehicle[]>;
  updateStatus(id: string, status: VehicleStatus): Promise<Vehicle>;
  softDelete(id: string): Promise<boolean>;
  
  // Categories CRUD
  listCategories(): Promise<VehicleCategory[]>;
  getCategoryById(id: string): Promise<VehicleCategory | null>;
  createCategory(category: Omit<VehicleCategory, 'id' | 'createdAt' | 'updatedAt'>): Promise<VehicleCategory>;
  updateCategory(id: string, category: Partial<VehicleCategory>): Promise<VehicleCategory>;
  deleteCategory(id: string): Promise<boolean>;

  // Features CRUD
  listFeatures(): Promise<VehicleFeature[]>;
  getFeatureById(id: string): Promise<VehicleFeature | null>;
  createFeature(feature: Omit<VehicleFeature, 'id' | 'createdAt' | 'updatedAt'>): Promise<VehicleFeature>;
  updateFeature(id: string, feature: Partial<VehicleFeature>): Promise<VehicleFeature>;
  deleteFeature(id: string): Promise<boolean>;

  // Availability Management
  listAvailability(vehicleId?: string): Promise<VehicleAvailability[]>;
  createAvailability(availability: Omit<VehicleAvailability, 'id' | 'createdAt' | 'updatedAt'>): Promise<VehicleAvailability>;
  deleteAvailability(id: string): Promise<boolean>;
}

// Default initial features
const INITIAL_FEATURES: VehicleFeature[] = [
  { id: 'feat-pdk', name: 'PDK Dual-Clutch Transmission', code: 'PDK_TRANS', category: 'Performance', description: 'Ultra-fast 7-speed dual-clutch transmission' },
  { id: 'feat-bose', name: 'Bose Surround Sound System', code: 'BOSE_SOUND', category: 'Comfort', description: 'High-fidelity audio system with multi-channel amplifier' },
  { id: 'feat-gps', name: 'GPS Navigation System', code: 'GPS_NAV', category: 'Technology', description: 'Real-time satellite navigation with traffic alerts' },
  { id: 'feat-carbon', name: ' Weissach Carbon Package', code: 'CARBON_PKG', category: 'Exterior', description: 'Lightweight exposed carbon fiber panels and active wing' },
  { id: 'feat-burmester', name: 'Burmester 4D Audio System', code: 'BURMESTER_4D', category: 'Comfort', description: 'Studio grade sound with acoustic sound seats' },
  { id: 'feat-massage', name: 'Hot Stone Massage Seats', code: 'MASSAGE_SEATS', category: 'Comfort', description: 'Multi-contour seat climate control with massage presets' },
  { id: 'feat-all-wheel', name: 'All-Wheel Drive (AWD)', code: 'AWD_SYSTEM', category: 'Performance', description: 'Adaptive dynamic torque vectoring drive system' },
  { id: 'feat-starlight', name: 'Shooting Star Starlight Roof', code: 'STARLIGHT_ROOF', category: 'Exterior', description: 'Handcrafted fiber-optic ceiling constellation' },
  { id: 'feat-360-cam', name: '360 Surround View Camera', code: 'CAM_360', category: 'Safety', description: '360 degree bird-eye camera parking assistant' },
  { id: 'feat-headup', name: 'Head-Up Display (HUD)', code: 'HUD_DISPLAY', category: 'Technology', description: 'High contrast windshield instrument projector' },
];

// Default initial availability records
const INITIAL_AVAILABILITIES: VehicleAvailability[] = [
  {
    id: 'avail-1',
    vehicleId: 'veh-porsche-911',
    startDate: '2026-08-01',
    endDate: '2026-08-05',
    type: 'MAINTENANCE' as any,
    reason: 'Scheduled 10,000 Mile Track Service Inspection',
    status: 'SCHEDULED',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'avail-2',
    vehicleId: 'veh-maybach-s680',
    startDate: '2026-08-10',
    endDate: '2026-08-12',
    type: 'RESERVED' as any,
    reason: 'Executive Chauffeur Summit Reservation',
    status: 'SCHEDULED',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// In-Memory Global Store to preserve runtime modifications across API calls
class VehicleDataStore {
  private static instance: VehicleDataStore;
  public vehicles: Vehicle[] = [];
  public categories: VehicleCategory[] = [];
  public features: VehicleFeature[] = [];
  public availabilities: VehicleAvailability[] = [];

  private constructor() {
    this.categories = [...SEED_CATEGORIES];
    this.features = [...INITIAL_FEATURES];
    this.availabilities = [...INITIAL_AVAILABILITIES];
    this.vehicles = SEED_VEHICLES.map((v) => {
      const imgs: VehicleImage[] = (v.imageUrls || []).map((url, idx) => ({
        id: `img-${v.id}-${idx}`,
        vehicleId: v.id,
        url,
        isPrimary: idx === 0,
        sortOrder: idx,
        altText: `${v.title} image ${idx + 1}`,
      }));

      return {
        ...v,
        isDeleted: false,
        images: imgs,
        imageUrls: v.imageUrls || [],
      };
    });
  }

  public static getInstance(): VehicleDataStore {
    if (!VehicleDataStore.instance) {
      VehicleDataStore.instance = new VehicleDataStore();
    }
    return VehicleDataStore.instance;
  }
}

export class VehicleRepository extends BaseRepository<Vehicle> implements IVehicleRepository {
  private store = VehicleDataStore.getInstance();

  async findById(id: string): Promise<Vehicle | null> {
    const v = this.store.vehicles.find((item) => item.id === id && !item.isDeleted);
    if (!v) return null;
    return this.populateCategory(v);
  }

  async findMany(filters?: VehicleFilterParams): Promise<Vehicle[]> {
    const response = await this.findPaginated({ ...filters, limit: 1000 });
    return response.vehicles;
  }

  async findPaginated(filters: VehicleFilterParams = {}): Promise<PaginatedVehiclesResponse> {
    let list = this.store.vehicles.filter((v) => (filters.includeDeleted ? true : !v.isDeleted));

    // Category Filter
    if (filters.categoryId && filters.categoryId !== 'all') {
      list = list.filter((v) => v.categoryId === filters.categoryId || v.category?.slug === filters.categoryId);
    }

    // Brand Filter
    if (filters.brand && filters.brand !== 'all') {
      list = list.filter((v) => v.brand.toLowerCase() === filters.brand?.toLowerCase());
    }

    // Status Filter
    if (filters.status && filters.status !== ('ALL' as any)) {
      list = list.filter((v) => v.status === filters.status);
    }

    // Transmission Filter
    if (filters.transmission && filters.transmission !== ('ALL' as any)) {
      list = list.filter((v) => v.transmission === filters.transmission);
    }

    // Fuel Type Filter
    if (filters.fuelType && filters.fuelType !== ('ALL' as any)) {
      list = list.filter((v) => v.fuelType === filters.fuelType);
    }

    // Min / Max Price Filter
    if (filters.minPrice !== undefined) {
      list = list.filter((v) => v.dailyRate >= filters.minPrice!);
    }
    if (filters.maxPrice !== undefined) {
      list = list.filter((v) => v.dailyRate <= filters.maxPrice!);
    }

    // Seats Filter
    if (filters.seats !== undefined) {
      list = list.filter((v) => v.seats >= filters.seats!);
    }

    // Featured Filter
    if (filters.isFeatured) {
      list = list.filter((v) => v.isFeatured);
    }

    // Search Query (matches Title, Brand, Model, License Plate, VIN)
    if (filters.searchQuery && filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase().trim();
      list = list.filter(
        (v) =>
          v.title.toLowerCase().includes(q) ||
          v.brand.toLowerCase().includes(q) ||
          v.model.toLowerCase().includes(q) ||
          v.licensePlate.toLowerCase().includes(q) ||
          (v.vin && v.vin.toLowerCase().includes(q))
      );
    }

    // Sorting
    const sortBy = filters.sortBy || 'title_asc';
    list = [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.dailyRate - b.dailyRate;
      if (sortBy === 'price_desc') return b.dailyRate - a.dailyRate;
      if (sortBy === 'year_desc') return b.year - a.year;
      if (sortBy === 'created_desc') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return a.title.localeCompare(b.title);
    });

    // Populate category on items
    list = list.map((v) => this.populateCategory(v));

    const total = list.length;
    const page = Math.max(1, filters.page || 1);
    const limit = Math.max(1, filters.limit || 10);
    const totalPages = Math.ceil(total / limit) || 1;

    const startIndex = (page - 1) * limit;
    const paginatedItems = list.slice(startIndex, startIndex + limit);

    return {
      vehicles: paginatedItems,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async findAvailableVehicles(filters: VehicleFilterParams = {}): Promise<Vehicle[]> {
    return (await this.findMany({ ...filters, status: VehicleStatus.AVAILABLE })).filter((v) => !v.isDeleted);
  }

  async create(data: Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt'>): Promise<Vehicle> {
    // Check registration number uniqueness
    const existingPlate = this.store.vehicles.find(
      (v) => !v.isDeleted && v.licensePlate.toLowerCase() === data.licensePlate.toLowerCase()
    );
    if (existingPlate) {
      throw new Error(`Vehicle with license plate / registration '${data.licensePlate}' already exists.`);
    }

    // Check VIN uniqueness if provided
    if (data.vin && data.vin.trim()) {
      const existingVin = this.store.vehicles.find(
        (v) => !v.isDeleted && v.vin && v.vin.toLowerCase() === data.vin!.toLowerCase()
      );
      if (existingVin) {
        throw new Error(`Vehicle with VIN '${data.vin}' already exists.`);
      }
    }

    const newId = `veh-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();

    const formattedImages: VehicleImage[] = (data.images || []).map((img, idx) => ({
      id: img.id || `img-${newId}-${idx}`,
      vehicleId: newId,
      url: img.url,
      isPrimary: img.isPrimary || idx === 0,
      sortOrder: img.sortOrder !== undefined ? img.sortOrder : idx,
      altText: img.altText || `${data.title} image ${idx + 1}`,
    }));

    const imageUrls = formattedImages.length > 0 ? formattedImages.map((i) => i.url) : data.imageUrls || [];

    const newVehicle: Vehicle = {
      ...data,
      id: newId,
      isDeleted: false,
      images: formattedImages,
      imageUrls,
      createdAt: now,
      updatedAt: now,
    };

    this.store.vehicles.unshift(newVehicle);
    return this.populateCategory(newVehicle);
  }

  async update(id: string, data: Partial<Vehicle>): Promise<Vehicle> {
    const index = this.store.vehicles.findIndex((v) => v.id === id);
    if (index === -1) {
      throw new Error(`Vehicle with ID '${id}' was not found.`);
    }

    const current = this.store.vehicles[index];

    // License Plate uniqueness check if changed
    if (data.licensePlate && data.licensePlate.toLowerCase() !== current.licensePlate.toLowerCase()) {
      const existingPlate = this.store.vehicles.find(
        (v) => v.id !== id && !v.isDeleted && v.licensePlate.toLowerCase() === data.licensePlate!.toLowerCase()
      );
      if (existingPlate) {
        throw new Error(`Vehicle with license plate / registration '${data.licensePlate}' already exists.`);
      }
    }

    // VIN uniqueness check if changed
    if (data.vin && data.vin.trim() && data.vin.toLowerCase() !== (current.vin || '').toLowerCase()) {
      const existingVin = this.store.vehicles.find(
        (v) => v.id !== id && !v.isDeleted && v.vin && v.vin.toLowerCase() === data.vin!.toLowerCase()
      );
      if (existingVin) {
        throw new Error(`Vehicle with VIN '${data.vin}' already exists.`);
      }
    }

    const updatedImages = data.images
      ? data.images.map((img, idx) => ({
          id: img.id || `img-${id}-${idx}`,
          vehicleId: id,
          url: img.url,
          isPrimary: img.isPrimary,
          sortOrder: img.sortOrder,
          altText: img.altText,
        }))
      : current.images;

    const imageUrls = updatedImages && updatedImages.length > 0 
      ? updatedImages.map((i) => i.url) 
      : data.imageUrls || current.imageUrls;

    const updatedVehicle: Vehicle = {
      ...current,
      ...data,
      images: updatedImages,
      imageUrls,
      updatedAt: new Date().toISOString(),
    };

    this.store.vehicles[index] = updatedVehicle;
    return this.populateCategory(updatedVehicle);
  }

  async updateStatus(id: string, status: VehicleStatus): Promise<Vehicle> {
    return this.update(id, { status });
  }

  async softDelete(id: string): Promise<boolean> {
    const vehicle = await this.findById(id);
    if (!vehicle) return false;
    await this.update(id, { isDeleted: true, status: VehicleStatus.OUT_OF_SERVICE });
    return true;
  }

  async delete(id: string): Promise<boolean> {
    return this.softDelete(id);
  }

  // Categories CRUD Implementation
  async listCategories(): Promise<VehicleCategory[]> {
    return this.store.categories
      .filter((c) => !c.isDeleted)
      .map((c) => ({
        ...c,
        vehicleCount: this.store.vehicles.filter((v) => v.categoryId === c.id && !v.isDeleted).length,
      }));
  }

  async getCategoryById(id: string): Promise<VehicleCategory | null> {
    const cat = this.store.categories.find((c) => c.id === id && !c.isDeleted);
    if (!cat) return null;
    return {
      ...cat,
      vehicleCount: this.store.vehicles.filter((v) => v.categoryId === cat.id && !v.isDeleted).length,
    };
  }

  async createCategory(category: Omit<VehicleCategory, 'id' | 'createdAt' | 'updatedAt'>): Promise<VehicleCategory> {
    const existing = this.store.categories.find(
      (c) => !c.isDeleted && (c.name.toLowerCase() === category.name.toLowerCase() || c.slug.toLowerCase() === category.slug.toLowerCase())
    );
    if (existing) {
      throw new Error(`Category with name '${category.name}' or slug '${category.slug}' already exists.`);
    }

    const newCategory: VehicleCategory = {
      ...category,
      id: `cat-${Date.now()}`,
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      vehicleCount: 0,
    };

    this.store.categories.push(newCategory);
    return newCategory;
  }

  async updateCategory(id: string, category: Partial<VehicleCategory>): Promise<VehicleCategory> {
    const index = this.store.categories.findIndex((c) => c.id === id);
    if (index === -1) {
      throw new Error(`Category with ID '${id}' was not found.`);
    }

    const current = this.store.categories[index];

    if (category.name && category.name.toLowerCase() !== current.name.toLowerCase()) {
      const existing = this.store.categories.find((c) => c.id !== id && !c.isDeleted && c.name.toLowerCase() === category.name!.toLowerCase());
      if (existing) {
        throw new Error(`Category with name '${category.name}' already exists.`);
      }
    }

    const updated = {
      ...current,
      ...category,
      updatedAt: new Date().toISOString(),
    };

    this.store.categories[index] = updated;
    return updated;
  }

  async deleteCategory(id: string): Promise<boolean> {
    const index = this.store.categories.findIndex((c) => c.id === id);
    if (index === -1) return false;
    this.store.categories[index].isDeleted = true;
    return true;
  }

  // Features CRUD Implementation
  async listFeatures(): Promise<VehicleFeature[]> {
    return this.store.features.filter((f) => !f.isDeleted);
  }

  async getFeatureById(id: string): Promise<VehicleFeature | null> {
    return this.store.features.find((f) => f.id === id && !f.isDeleted) || null;
  }

  async createFeature(feature: Omit<VehicleFeature, 'id' | 'createdAt' | 'updatedAt'>): Promise<VehicleFeature> {
    const existing = this.store.features.find((f) => !f.isDeleted && f.code.toUpperCase() === feature.code.toUpperCase());
    if (existing) {
      throw new Error(`Feature with code '${feature.code}' already exists.`);
    }

    const newFeature: VehicleFeature = {
      ...feature,
      id: `feat-${Date.now()}`,
      code: feature.code.toUpperCase(),
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.store.features.push(newFeature);
    return newFeature;
  }

  async updateFeature(id: string, feature: Partial<VehicleFeature>): Promise<VehicleFeature> {
    const index = this.store.features.findIndex((f) => f.id === id);
    if (index === -1) {
      throw new Error(`Feature with ID '${id}' was not found.`);
    }

    const current = this.store.features[index];
    const updated = {
      ...current,
      ...feature,
      code: feature.code ? feature.code.toUpperCase() : current.code,
      updatedAt: new Date().toISOString(),
    };

    this.store.features[index] = updated;
    return updated;
  }

  async deleteFeature(id: string): Promise<boolean> {
    const index = this.store.features.findIndex((f) => f.id === id);
    if (index === -1) return false;
    this.store.features[index].isDeleted = true;
    return true;
  }

  // Availability Management Implementation
  async listAvailability(vehicleId?: string): Promise<VehicleAvailability[]> {
    if (vehicleId) {
      return this.store.availabilities.filter((a) => a.vehicleId === vehicleId);
    }
    return this.store.availabilities;
  }

  async createAvailability(
    availability: Omit<VehicleAvailability, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<VehicleAvailability> {
    const newAvail: VehicleAvailability = {
      ...availability,
      id: `avail-${Date.now()}`,
      status: availability.status || 'SCHEDULED',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.store.availabilities.push(newAvail);

    // Also update vehicle status if availability is MAINTENANCE or RESERVED right now
    if (availability.type === ('MAINTENANCE' as any)) {
      await this.updateStatus(availability.vehicleId, VehicleStatus.MAINTENANCE);
    } else if (availability.type === ('RESERVED' as any)) {
      await this.updateStatus(availability.vehicleId, VehicleStatus.RESERVED);
    }

    return newAvail;
  }

  async deleteAvailability(id: string): Promise<boolean> {
    const index = this.store.availabilities.findIndex((a) => a.id === id);
    if (index === -1) return false;
    this.store.availabilities.splice(index, 1);
    return true;
  }

  private populateCategory(v: Vehicle): Vehicle {
    const cat = this.store.categories.find((c) => c.id === v.categoryId);
    return {
      ...v,
      category: cat ? { id: cat.id, name: cat.name, slug: cat.slug, description: cat.description } : v.category,
    };
  }
}

export const vehicleRepository = new VehicleRepository();

