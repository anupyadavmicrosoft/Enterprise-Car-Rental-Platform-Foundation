import { BaseService } from './base.service';
import { vehicleRepository, IVehicleRepository } from '../repositories/vehicle.repository';
import {
  Vehicle,
  VehicleCategory,
  VehicleFeature,
  VehicleAvailability,
  VehicleFilterParams,
  VehicleStatus,
  PaginatedVehiclesResponse,
} from '../types/vehicle';
import { NotFoundError } from '../utils/error-handler';

export class VehicleService extends BaseService {
  constructor(private vehicleRepo: IVehicleRepository = vehicleRepository) {
    super('VehicleService');
  }

  async getVehicleById(id: string): Promise<Vehicle> {
    const vehicle = await this.vehicleRepo.findById(id);
    if (!vehicle) {
      throw new NotFoundError(`Vehicle with ID '${id}' was not found`);
    }
    return vehicle;
  }

  async listVehicles(filters: VehicleFilterParams = {}): Promise<Vehicle[]> {
    this.logInfo('Fetching vehicle catalog with filters', filters);
    return this.vehicleRepo.findMany(filters);
  }

  async listPaginatedVehicles(filters: VehicleFilterParams = {}): Promise<PaginatedVehiclesResponse> {
    this.logInfo('Fetching paginated vehicles catalog', filters);
    return this.vehicleRepo.findPaginated(filters);
  }

  async listAvailableVehicles(filters: VehicleFilterParams = {}): Promise<Vehicle[]> {
    this.logInfo('Fetching available vehicles catalog', filters);
    return this.vehicleRepo.findAvailableVehicles(filters);
  }

  async createVehicle(data: Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt'>): Promise<Vehicle> {
    this.logInfo('Creating new vehicle entry', { title: data.title, reg: data.licensePlate });
    return this.vehicleRepo.create(data);
  }

  async updateVehicle(id: string, data: Partial<Vehicle>): Promise<Vehicle> {
    this.logInfo(`Updating vehicle ${id}`, data);
    await this.getVehicleById(id);
    return this.vehicleRepo.update(id, data);
  }

  async updateVehicleStatus(id: string, status: VehicleStatus): Promise<Vehicle> {
    this.logInfo(`Updating vehicle ${id} status to ${status}`);
    await this.getVehicleById(id);
    return this.vehicleRepo.updateStatus(id, status);
  }

  async deleteVehicle(id: string): Promise<boolean> {
    this.logInfo(`Soft deleting vehicle ${id}`);
    await this.getVehicleById(id);
    return this.vehicleRepo.softDelete(id);
  }

  // Categories Service
  async listCategories(): Promise<VehicleCategory[]> {
    return this.vehicleRepo.listCategories();
  }

  async getCategoryById(id: string): Promise<VehicleCategory> {
    const cat = await this.vehicleRepo.getCategoryById(id);
    if (!cat) {
      throw new NotFoundError(`Category with ID '${id}' was not found`);
    }
    return cat;
  }

  async createCategory(data: Omit<VehicleCategory, 'id' | 'createdAt' | 'updatedAt'>): Promise<VehicleCategory> {
    this.logInfo('Creating category', data.name);
    return this.vehicleRepo.createCategory(data);
  }

  async updateCategory(id: string, data: Partial<VehicleCategory>): Promise<VehicleCategory> {
    this.logInfo(`Updating category ${id}`, data);
    await this.getCategoryById(id);
    return this.vehicleRepo.updateCategory(id, data);
  }

  async deleteCategory(id: string): Promise<boolean> {
    this.logInfo(`Deleting category ${id}`);
    await this.getCategoryById(id);
    return this.vehicleRepo.deleteCategory(id);
  }

  // Features Service
  async listFeatures(): Promise<VehicleFeature[]> {
    return this.vehicleRepo.listFeatures();
  }

  async getFeatureById(id: string): Promise<VehicleFeature> {
    const feat = await this.vehicleRepo.getFeatureById(id);
    if (!feat) {
      throw new NotFoundError(`Feature with ID '${id}' was not found`);
    }
    return feat;
  }

  async createFeature(data: Omit<VehicleFeature, 'id' | 'createdAt' | 'updatedAt'>): Promise<VehicleFeature> {
    this.logInfo('Creating feature', data.name);
    return this.vehicleRepo.createFeature(data);
  }

  async updateFeature(id: string, data: Partial<VehicleFeature>): Promise<VehicleFeature> {
    this.logInfo(`Updating feature ${id}`, data);
    await this.getFeatureById(id);
    return this.vehicleRepo.updateFeature(id, data);
  }

  async deleteFeature(id: string): Promise<boolean> {
    this.logInfo(`Deleting feature ${id}`);
    await this.getFeatureById(id);
    return this.vehicleRepo.deleteFeature(id);
  }

  // Availability Service
  async listAvailability(vehicleId?: string): Promise<VehicleAvailability[]> {
    return this.vehicleRepo.listAvailability(vehicleId);
  }

  async createAvailability(
    data: Omit<VehicleAvailability, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<VehicleAvailability> {
    this.logInfo('Scheduling vehicle availability override', data);
    return this.vehicleRepo.createAvailability(data);
  }

  async deleteAvailability(id: string): Promise<boolean> {
    this.logInfo(`Deleting availability entry ${id}`);
    return this.vehicleRepo.deleteAvailability(id);
  }
}

export const vehicleService = new VehicleService();

