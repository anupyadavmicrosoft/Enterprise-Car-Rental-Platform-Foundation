/**
 * Enterprise Repository Pattern Abstraction Layer
 * Enforces Clean Architecture and decouples data access logic from business services.
 */

export interface IBaseRepository<T, ID = string> {
  findById(id: ID): Promise<T | null>;
  findMany(filter?: unknown): Promise<T[]>;
  create(data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T>;
  update(id: ID, data: Partial<T>): Promise<T>;
  delete(id: ID): Promise<boolean>;
}

export abstract class BaseRepository<T, ID = string> implements IBaseRepository<T, ID> {
  abstract findById(id: ID): Promise<T | null>;
  abstract findMany(filter?: unknown): Promise<T[]>;
  abstract create(data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T>;
  abstract update(id: ID, data: Partial<T>): Promise<T>;
  abstract delete(id: ID): Promise<boolean>;
}
