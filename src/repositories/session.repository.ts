import { BaseRepository, IBaseRepository } from './base.repository';
import { User } from '../types/user';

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
  user?: User;
}

export interface ISessionRepository extends IBaseRepository<SessionData> {
  findByToken(token: string): Promise<SessionData | null>;
  deleteByToken(token: string): Promise<boolean>;
  deleteByUserId(userId: string): Promise<boolean>;
}

class SessionDataStore {
  private static instance: SessionDataStore;
  public sessions: SessionData[] = [];

  public static getInstance(): SessionDataStore {
    if (!SessionDataStore.instance) {
      SessionDataStore.instance = new SessionDataStore();
    }
    return SessionDataStore.instance;
  }
}

export class SessionRepository extends BaseRepository<SessionData> implements ISessionRepository {
  private store = SessionDataStore.getInstance();

  async findById(id: string): Promise<SessionData | null> {
    return this.store.sessions.find((s) => s.id === id) || null;
  }

  async findByToken(token: string): Promise<SessionData | null> {
    if (!token) return null;
    const cleanToken = token.replace('Bearer ', '').trim();
    return this.store.sessions.find((s) => s.token === cleanToken || s.token === token) || null;
  }

  async findMany(): Promise<SessionData[]> {
    return this.store.sessions;
  }

  async create(data: Omit<SessionData, 'id' | 'createdAt' | 'updatedAt'>): Promise<SessionData> {
    const now = new Date();
    const session: SessionData = {
      ...data,
      id: `sess_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: now,
      updatedAt: now,
    };
    // Replace any old session with same token
    const existingIdx = this.store.sessions.findIndex((s) => s.token === session.token);
    if (existingIdx !== -1) {
      this.store.sessions[existingIdx] = session;
    } else {
      this.store.sessions.unshift(session);
    }
    return session;
  }

  async update(id: string, data: Partial<SessionData>): Promise<SessionData> {
    const idx = this.store.sessions.findIndex((s) => s.id === id);
    if (idx === -1) {
      throw new Error(`Session '${id}' not found`);
    }
    const updated = {
      ...this.store.sessions[idx],
      ...data,
      updatedAt: new Date(),
    };
    this.store.sessions[idx] = updated;
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    const idx = this.store.sessions.findIndex((s) => s.id === id);
    if (idx === -1) return false;
    this.store.sessions.splice(idx, 1);
    return true;
  }

  async deleteByToken(token: string): Promise<boolean> {
    const cleanToken = token.replace('Bearer ', '').trim();
    const idx = this.store.sessions.findIndex((s) => s.token === cleanToken || s.token === token);
    if (idx === -1) return false;
    this.store.sessions.splice(idx, 1);
    return true;
  }

  async deleteByUserId(userId: string): Promise<boolean> {
    this.store.sessions = this.store.sessions.filter((s) => s.userId !== userId);
    return true;
  }
}

export const sessionRepository = new SessionRepository();
