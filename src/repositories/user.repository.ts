import { BaseRepository, IBaseRepository } from './base.repository';
import { User, AccountStatus, UserProfile } from '../types/user';
import { USER_ROLES } from '../constants/roles';

export interface IUserRepository extends IBaseRepository<User> {
  findByEmail(email: string): Promise<User | null>;
  saveUser(user: User): Promise<User>;
  searchCustomers(params: {
    query?: string;
    status?: AccountStatus | 'ALL';
    page?: number;
    limit?: number;
  }): Promise<{ users: User[]; total: number; page: number; limit: number; totalPages: number }>;
  toggleUserStatus(id: string, status: AccountStatus): Promise<User>;
  updateProfile(userId: string, profileData: Partial<UserProfile>): Promise<User>;
}

const INITIAL_CUSTOMERS: User[] = [
  {
    id: 'usr_cust_1',
    email: 'alexander.wright@luxury-client.com',
    role: USER_ROLES.CUSTOMER,
    status: AccountStatus.ACTIVE,
    isEmailVerified: true,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-06-20'),
    profile: {
      id: 'prof-1',
      userId: 'usr_cust_1',
      firstName: 'Alexander',
      lastName: 'Wright',
      phoneNumber: '+1 (555) 234-5678',
      licenseNo: 'DL-NY-9823145',
      address: '742 Park Avenue, Suite 12B',
      city: 'New York',
      country: 'United States',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-06-20'),
    },
  },
  {
    id: 'usr_cust_2',
    email: 'victoria.beckett@global-corp.org',
    role: USER_ROLES.CUSTOMER,
    status: AccountStatus.ACTIVE,
    isEmailVerified: true,
    createdAt: new Date('2024-02-10'),
    updatedAt: new Date('2024-07-01'),
    profile: {
      id: 'prof-2',
      userId: 'usr_cust_2',
      firstName: 'Victoria',
      lastName: 'Beckett',
      phoneNumber: '+1 (555) 876-5432',
      licenseNo: 'DL-CA-4491023',
      address: '100 Rodeo Drive',
      city: 'Beverly Hills',
      country: 'United States',
      avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
      createdAt: new Date('2024-02-10'),
      updatedAt: new Date('2024-07-01'),
    },
  },
  {
    id: 'usr_cust_3',
    email: 'marcus.vance@tech-exec.io',
    role: USER_ROLES.CUSTOMER,
    status: AccountStatus.ACTIVE,
    isEmailVerified: true,
    createdAt: new Date('2024-03-05'),
    updatedAt: new Date('2024-07-12'),
    profile: {
      id: 'prof-3',
      userId: 'usr_cust_3',
      firstName: 'Marcus',
      lastName: 'Vance',
      phoneNumber: '+1 (555) 345-6789',
      licenseNo: 'DL-FL-7712390',
      address: '500 Brickell Key Dr',
      city: 'Miami',
      country: 'United States',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
      createdAt: new Date('2024-03-05'),
      updatedAt: new Date('2024-07-12'),
    },
  },
  {
    id: 'usr_cust_4',
    email: 'sophia.chen@innovate.co',
    role: USER_ROLES.CUSTOMER,
    status: AccountStatus.PENDING,
    isEmailVerified: false,
    createdAt: new Date('2024-05-18'),
    updatedAt: new Date('2024-05-18'),
    profile: {
      id: 'prof-4',
      userId: 'usr_cust_4',
      firstName: 'Sophia',
      lastName: 'Chen',
      phoneNumber: '+1 (555) 901-2345',
      licenseNo: 'DL-TX-1092834',
      address: '1200 Congress Ave',
      city: 'Austin',
      country: 'United States',
      createdAt: new Date('2024-05-18'),
      updatedAt: new Date('2024-05-18'),
    },
  },
  {
    id: 'usr_admin',
    email: 'admin@enterprise.com',
    role: USER_ROLES.ADMIN,
    status: AccountStatus.ACTIVE,
    isEmailVerified: true,
    createdAt: new Date('2023-01-01'),
    updatedAt: new Date('2024-01-01'),
    profile: {
      id: 'prof-admin',
      userId: 'usr_admin',
      firstName: 'System',
      lastName: 'Administrator',
      phoneNumber: '+1 (800) 555-LUXURY',
      licenseNo: 'DL-ADMIN-001',
      address: 'Enterprise HQ Tower',
      city: 'New York',
      country: 'United States',
      createdAt: new Date('2023-01-01'),
      updatedAt: new Date('2024-01-01'),
    },
  },
];

class UserDataStore {
  private static instance: UserDataStore;
  public users: User[] = [];

  private constructor() {
    this.users = [...INITIAL_CUSTOMERS];
  }

  public static getInstance(): UserDataStore {
    if (!UserDataStore.instance) {
      UserDataStore.instance = new UserDataStore();
    }
    return UserDataStore.instance;
  }
}

export class UserRepository extends BaseRepository<User> implements IUserRepository {
  private store = UserDataStore.getInstance();

  async findById(id: string): Promise<User | null> {
    const user = this.store.users.find((u) => u.id === id);
    return user || null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = this.store.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    return user || null;
  }

  async saveUser(user: User): Promise<User> {
    const existingIdx = this.store.users.findIndex(
      (u) => u.id === user.id || u.email.toLowerCase() === user.email.toLowerCase()
    );
    if (existingIdx !== -1) {
      this.store.users[existingIdx] = {
        ...this.store.users[existingIdx],
        ...user,
        updatedAt: new Date(),
      };
      return this.store.users[existingIdx];
    }
    this.store.users.unshift(user);
    return user;
  }

  async findMany(): Promise<User[]> {
    return this.store.users;
  }

  async searchCustomers(params: {
    query?: string;
    status?: AccountStatus | 'ALL';
    page?: number;
    limit?: number;
  }): Promise<{ users: User[]; total: number; page: number; limit: number; totalPages: number }> {
    let filtered = this.store.users.filter((u) => u.role === USER_ROLES.CUSTOMER);

    if (params.status && params.status !== 'ALL') {
      filtered = filtered.filter((u) => u.status === params.status);
    }

    if (params.query && params.query.trim()) {
      const q = params.query.toLowerCase().trim();
      filtered = filtered.filter(
        (u) =>
          u.email.toLowerCase().includes(q) ||
          u.id.toLowerCase().includes(q) ||
          (u.profile &&
            (`${u.profile.firstName} ${u.profile.lastName}`.toLowerCase().includes(q) ||
              (u.profile.licenseNo && u.profile.licenseNo.toLowerCase().includes(q)) ||
              (u.profile.phoneNumber && u.profile.phoneNumber.toLowerCase().includes(q))))
      );
    }

    const total = filtered.length;
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, params.limit || 10);
    const totalPages = Math.ceil(total / limit) || 1;

    const startIndex = (page - 1) * limit;
    const paginated = filtered.slice(startIndex, startIndex + limit);

    return {
      users: paginated,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async create(data: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    const newId = `usr_${Date.now()}`;
    const now = new Date();
    const newUser: User = {
      ...data,
      id: newId,
      createdAt: now,
      updatedAt: now,
    };
    this.store.users.unshift(newUser);
    return newUser;
  }

  async update(id: string, data: Partial<User>): Promise<User> {
    const index = this.store.users.findIndex((u) => u.id === id);
    if (index === -1) {
      throw new Error(`User '${id}' not found`);
    }
    const updated: User = {
      ...this.store.users[index],
      ...data,
      updatedAt: new Date(),
    };
    this.store.users[index] = updated;
    return updated;
  }

  async toggleUserStatus(id: string, status: AccountStatus): Promise<User> {
    return this.update(id, { status });
  }

  async updateProfile(userId: string, profileData: Partial<UserProfile>): Promise<User> {
    const user = await this.findById(userId);
    if (!user) throw new Error(`User '${userId}' not found`);

    const existingProfile = user.profile || {
      id: `prof-${userId}`,
      userId,
      firstName: '',
      lastName: '',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updatedProfile: UserProfile = {
      ...existingProfile,
      ...profileData,
      updatedAt: new Date(),
    };

    return this.update(userId, { profile: updatedProfile });
  }

  async delete(id: string): Promise<boolean> {
    const index = this.store.users.findIndex((u) => u.id === id);
    if (index === -1) return false;
    this.store.users.splice(index, 1);
    return true;
  }
}

export const userRepository = new UserRepository();
