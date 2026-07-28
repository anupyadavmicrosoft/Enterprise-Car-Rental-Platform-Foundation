import { BaseRepository, IBaseRepository } from './base.repository';
import { db } from '../database/prisma';

export interface RoleData {
  id: string;
  name: string;
  description?: string;
  permissions?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IRoleRepository extends IBaseRepository<RoleData> {
  findByName(name: string): Promise<RoleData | null>;
  getPermissionsForRole(roleName: string): Promise<string[]>;
}

export class RoleRepository extends BaseRepository<RoleData> implements IRoleRepository {
  async findById(id: string): Promise<RoleData | null> {
    const raw = await db.user.findUnique();
    return raw as unknown as RoleData | null;
  }

  async findByName(name: string): Promise<RoleData | null> {
    const raw = await db.user.findUnique();
    return raw as unknown as RoleData | null;
  }

  async getPermissionsForRole(roleName: string): Promise<string[]> {
    return [];
  }

  async findMany(): Promise<RoleData[]> {
    return [];
  }

  async create(data: Omit<RoleData, 'id' | 'createdAt' | 'updatedAt'>): Promise<RoleData> {
    const created = await db.user.create(data as any);
    return created as unknown as RoleData;
  }

  async update(id: string, data: Partial<RoleData>): Promise<RoleData> {
    const updated = await db.user.update(data as any);
    return updated as unknown as RoleData;
  }

  async delete(id: string): Promise<boolean> {
    return true;
  }
}

export const roleRepository = new RoleRepository();
