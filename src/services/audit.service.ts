import { BaseService } from './base.service';
import { AuditLog } from '../types/admin';
import { USER_ROLES } from '../constants/roles';

const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-101',
    timestamp: new Date('2026-07-28T12:00:00Z').toISOString(),
    userId: 'usr_admin',
    userName: 'System Administrator',
    userRole: USER_ROLES.ADMIN,
    action: 'ADMIN_LOGIN',
    resource: 'AUTH',
    entityId: 'usr_admin',
    details: { ip: '192.168.1.1', userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' },
    ipAddress: '192.168.1.1',
    status: 'SUCCESS',
  },
  {
    id: 'log-102',
    timestamp: new Date('2026-07-28T11:45:00Z').toISOString(),
    userId: 'usr_admin',
    userName: 'System Administrator',
    userRole: USER_ROLES.ADMIN,
    action: 'UPDATE_VEHICLE',
    resource: 'VEHICLE',
    entityId: 'veh-porsche-911',
    details: { changes: { dailyRate: 950 } },
    ipAddress: '192.168.1.1',
    status: 'SUCCESS',
  },
  {
    id: 'log-103',
    timestamp: new Date('2026-07-28T10:30:00Z').toISOString(),
    userId: 'usr_admin',
    userName: 'System Administrator',
    userRole: USER_ROLES.ADMIN,
    action: 'APPROVE_LICENSE',
    resource: 'DRIVER_LICENSE',
    entityId: 'lic-101',
    details: { userEmail: 'alexander.wright@luxury-client.com' },
    ipAddress: '192.168.1.1',
    status: 'SUCCESS',
  },
  {
    id: 'log-104',
    timestamp: new Date('2026-07-27T16:20:00Z').toISOString(),
    userId: 'usr_cust_3',
    userName: 'Marcus Vance',
    userRole: USER_ROLES.CUSTOMER,
    action: 'CREATE_BOOKING',
    resource: 'BOOKING',
    entityId: 'bk-1003',
    details: { vehicle: 'Lamborghini Urus Performante', totalAmount: 2616 },
    ipAddress: '72.14.201.2',
    status: 'SUCCESS',
  },
  {
    id: 'log-105',
    timestamp: new Date('2026-07-26T09:15:00Z').toISOString(),
    userId: 'usr_admin',
    userName: 'System Administrator',
    userRole: USER_ROLES.ADMIN,
    action: 'CREATE_COUPON',
    resource: 'COUPON',
    entityId: 'cpn-summer20',
    details: { code: 'SUMMER20', discount: '20%' },
    ipAddress: '192.168.1.1',
    status: 'SUCCESS',
  },
];

class AuditStore {
  private static instance: AuditStore;
  public logs: AuditLog[] = [];

  private constructor() {
    this.logs = [...INITIAL_AUDIT_LOGS];
  }

  public static getInstance(): AuditStore {
    if (!AuditStore.instance) {
      AuditStore.instance = new AuditStore();
    }
    return AuditStore.instance;
  }
}

export class AuditService extends BaseService {
  private store = AuditStore.getInstance();

  constructor() {
    super('AuditService');
  }

  async recordAction(
    userId: string | undefined,
    action: string,
    resource: string,
    details?: unknown,
    ipAddress?: string,
    userName?: string,
    userRole?: USER_ROLES
  ): Promise<AuditLog> {
    const newLog: AuditLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      userId: userId || 'ANONYMOUS',
      userName: userName || (userId === 'usr_admin' ? 'System Administrator' : userId || 'Anonymous'),
      userRole: userRole || (userId === 'usr_admin' ? USER_ROLES.ADMIN : USER_ROLES.CUSTOMER),
      action,
      resource,
      details: (details as Record<string, any>) || {},
      ipAddress: ipAddress || '127.0.0.1',
      status: 'SUCCESS',
    };

    this.store.logs.unshift(newLog);
    this.logInfo(`Audit Record: [${action}] on resource [${resource}] by User [${userId || 'ANONYMOUS'}]`);
    return newLog;
  }

  async searchLogs(params: {
    query?: string;
    action?: string;
    resource?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<{ logs: AuditLog[]; total: number; page: number; limit: number; totalPages: number }> {
    let list = [...this.store.logs];

    if (params.action && params.action !== 'ALL') {
      list = list.filter((l) => l.action.toLowerCase() === params.action?.toLowerCase());
    }

    if (params.resource && params.resource !== 'ALL') {
      list = list.filter((l) => l.resource.toLowerCase() === params.resource?.toLowerCase());
    }

    if (params.status && params.status !== 'ALL') {
      list = list.filter((l) => l.status === params.status);
    }

    if (params.query && params.query.trim()) {
      const q = params.query.toLowerCase().trim();
      list = list.filter(
        (l) =>
          l.action.toLowerCase().includes(q) ||
          l.resource.toLowerCase().includes(q) ||
          (l.userName && l.userName.toLowerCase().includes(q)) ||
          (l.userId && l.userId.toLowerCase().includes(q)) ||
          (l.ipAddress && l.ipAddress.includes(q))
      );
    }

    list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    const total = list.length;
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, params.limit || 15);
    const totalPages = Math.ceil(total / limit) || 1;

    const startIndex = (page - 1) * limit;
    const paginated = list.slice(startIndex, startIndex + limit);

    return {
      logs: paginated,
      total,
      page,
      limit,
      totalPages,
    };
  }
}

export const auditService = new AuditService();
