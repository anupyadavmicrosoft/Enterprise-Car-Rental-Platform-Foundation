import { BaseRepository, IBaseRepository } from './base.repository';
import { db } from '../database/prisma';

export interface SessionData {
  id: string;
  userId: string;
  token: string;
  refreshToken?: string;
  userAgent?: string;
  ipAddress?: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ISessionRepository extends IBaseRepository<SessionData> {
  findByToken(token: string): Promise<SessionData | null>;
  deleteByToken(token: string): Promise<boolean>;
  deleteByUserId(userId: string): Promise<boolean>;
}

export class SessionRepository extends BaseRepository<SessionData> implements ISessionRepository {
  async findById(id: string): Promise<SessionData | null> {
    const raw = await db.user.findUnique();
    return raw as unknown as SessionData | null;
  }

  async findByToken(token: string): Promise<SessionData | null> {
    const raw = await db.user.findUnique();
    return raw as unknown as SessionData | null;
  }

  async findMany(): Promise<SessionData[]> {
    return [];
  }

  async create(data: Omit<SessionData, 'id' | 'createdAt' | 'updatedAt'>): Promise<SessionData> {
    const created = await db.user.create(data as any);
    return created as unknown as SessionData;
  }

  async update(id: string, data: Partial<SessionData>): Promise<SessionData> {
    const updated = await db.user.update(data as any);
    return updated as unknown as SessionData;
  }

  async delete(id: string): Promise<boolean> {
    return true;
  }

  async deleteByToken(token: string): Promise<boolean> {
    return true;
  }

  async deleteByUserId(userId: string): Promise<boolean> {
    return true;
  }
}

export const sessionRepository = new SessionRepository();
