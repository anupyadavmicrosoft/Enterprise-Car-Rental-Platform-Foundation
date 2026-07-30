import { BaseService } from './base.service';
import {
  DriverLicenseVerification,
  RentalAgreement,
  Coupon,
  AdminNotification,
  PlatformSettings,
  DashboardMetrics,
} from '../types/admin';
import { vehicleRepository } from '../repositories/vehicle.repository';
import { bookingRepository } from '../repositories/booking.repository';
import { userRepository } from '../repositories/user.repository';
import { BookingStatus } from '../types/booking';
import { auditService } from './audit.service';
import { agreementService } from './agreement.service';

const INITIAL_LICENSES: DriverLicenseVerification[] = [
  {
    id: 'lic-101',
    userId: 'usr_cust_1',
    userName: 'Alexander Wright',
    userEmail: 'alexander.wright@luxury-client.com',
    licenseNumber: 'DL-NY-9823145',
    issueCountry: 'United States (NY)',
    expiryDate: '2028-09-15',
    documentFrontUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80',
    status: 'VERIFIED',
    verifiedAt: '2026-07-28T10:30:00Z',
    verifiedBy: 'System Administrator',
    createdAt: '2026-07-15T09:00:00Z',
  },
  {
    id: 'lic-102',
    userId: 'usr_cust_2',
    userName: 'Victoria Beckett',
    userEmail: 'victoria.beckett@global-corp.org',
    licenseNumber: 'DL-CA-4491023',
    issueCountry: 'United States (CA)',
    expiryDate: '2029-04-20',
    documentFrontUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80',
    status: 'VERIFIED',
    verifiedAt: '2026-07-18T11:00:00Z',
    verifiedBy: 'System Administrator',
    createdAt: '2026-07-18T10:00:00Z',
  },
  {
    id: 'lic-103',
    userId: 'usr_cust_3',
    userName: 'Marcus Vance',
    userEmail: 'marcus.vance@tech-exec.io',
    licenseNumber: 'DL-FL-7712390',
    issueCountry: 'United States (FL)',
    expiryDate: '2027-11-30',
    documentFrontUrl: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=800&q=80',
    status: 'PENDING',
    createdAt: '2026-07-27T16:05:00Z',
  },
  {
    id: 'lic-104',
    userId: 'usr_cust_4',
    userName: 'Sophia Chen',
    userEmail: 'sophia.chen@innovate.co',
    licenseNumber: 'DL-TX-1092834',
    issueCountry: 'United States (TX)',
    expiryDate: '2025-01-10',
    documentFrontUrl: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=800&q=80',
    status: 'PENDING',
    createdAt: '2026-07-28T08:00:00Z',
  },
];

const INITIAL_AGREEMENTS: RentalAgreement[] = [
  {
    id: 'agr-2001',
    agreementNumber: 'AGR-2026-892101',
    bookingId: 'bk-1001',
    userId: 'usr_cust_1',
    userName: 'Alexander Wright',
    vehicleTitle: 'Porsche 911 GT3 RS',
    vehiclePlate: 'LUX-911-RS',
    startDate: '2026-08-01',
    endDate: '2026-08-04',
    totalAmount: 3106.5,
    securityDeposit: 2500,
    status: 'FULLY_SIGNED',
    signedAt: '2026-07-20T14:35:00Z',
    termsVersion: 'v2.4-2026',
    createdAt: '2026-07-20T14:30:00Z',
  },
  {
    id: 'agr-2002',
    agreementNumber: 'AGR-2026-892102',
    bookingId: 'bk-1002',
    userId: 'usr_cust_2',
    userName: 'Victoria Beckett',
    vehicleTitle: 'Mercedes-Maybach S 680',
    vehiclePlate: 'MAYBACH-680',
    startDate: '2026-07-25',
    endDate: '2026-07-29',
    totalAmount: 6322,
    securityDeposit: 3000,
    status: 'FULLY_SIGNED',
    signedAt: '2026-07-18T10:20:00Z',
    termsVersion: 'v2.4-2026',
    createdAt: '2026-07-18T10:15:00Z',
  },
  {
    id: 'agr-2003',
    agreementNumber: 'AGR-2026-892103',
    bookingId: 'bk-1003',
    userId: 'usr_cust_3',
    userName: 'Marcus Vance',
    vehicleTitle: 'Lamborghini Urus Performante',
    vehiclePlate: 'URUS-PERF',
    startDate: '2026-08-10',
    endDate: '2026-08-12',
    totalAmount: 2616,
    securityDeposit: 2000,
    status: 'PENDING_CUSTOMER_SIGNATURE',
    termsVersion: 'v2.4-2026',
    createdAt: '2026-07-27T16:00:00Z',
  },
];

const INITIAL_COUPONS: Coupon[] = [
  {
    id: 'cpn-1',
    code: 'SUMMER20',
    description: '20% discount on luxury sports cars for summer rentals',
    discountType: 'PERCENTAGE',
    discountValue: 20,
    minBookingValue: 1000,
    maxDiscountAmount: 500,
    usageLimit: 100,
    usageCount: 24,
    startDate: '2026-06-01',
    expiryDate: '2026-08-31',
    isActive: true,
    createdAt: '2026-05-15T00:00:00Z',
  },
  {
    id: 'cpn-2',
    code: 'VIP500',
    description: '$500 flat discount on executive SUV rentals above 3 days',
    discountType: 'FIXED_AMOUNT',
    discountValue: 500,
    minBookingValue: 2500,
    usageLimit: 50,
    usageCount: 12,
    startDate: '2026-01-01',
    expiryDate: '2026-12-31',
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'cpn-3',
    code: 'WELCOME10',
    description: '10% welcome bonus for first time verified clients',
    discountType: 'PERCENTAGE',
    discountValue: 10,
    minBookingValue: 500,
    usageLimit: 500,
    usageCount: 142,
    startDate: '2026-01-01',
    expiryDate: '2026-12-31',
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
  },
];

const INITIAL_NOTIFICATIONS: AdminNotification[] = [
  {
    id: 'notif-1',
    title: 'New License Uploaded',
    message: 'Marcus Vance uploaded a driver license requiring verification.',
    type: 'WARNING',
    read: false,
    category: 'LICENSE',
    createdAt: '2026-07-27T16:05:00Z',
  },
  {
    id: 'notif-2',
    title: 'High-Value Reservation Received',
    message: 'Booking BK-892102 ($6,322) confirmed for Mercedes-Maybach S 680.',
    type: 'SUCCESS',
    read: true,
    category: 'BOOKING',
    createdAt: '2026-07-25T09:00:00Z',
  },
  {
    id: 'notif-3',
    title: 'Scheduled Maintenance Due',
    message: 'Porsche 911 GT3 RS is scheduled for 10k mile service on Aug 1st.',
    type: 'INFO',
    read: false,
    category: 'VEHICLE',
    createdAt: '2026-07-24T12:00:00Z',
  },
];

const DEFAULT_SETTINGS: PlatformSettings = {
  companyName: 'Enterprise Luxury Car Rental & VIP Fleet',
  supportEmail: 'concierge@enterprise-luxury.com',
  supportPhone: '+1 (800) 555-LUXURY',
  currency: 'USD ($)',
  taxRatePercentage: 9.0,
  securityDepositDefault: 2000,
  autoApproveBookings: false,
  requireLicenseVerification: true,
  maintenanceAlertThreshold: 5000,
  systemMode: 'LIVE',
  updatedAt: new Date().toISOString(),
};

class AdminDataStore {
  private static instance: AdminDataStore;
  public licenses: DriverLicenseVerification[] = [];
  public agreements: RentalAgreement[] = [];
  public coupons: Coupon[] = [];
  public notifications: AdminNotification[] = [];
  public settings: PlatformSettings = { ...DEFAULT_SETTINGS };

  private constructor() {
    this.licenses = [...INITIAL_LICENSES];
    this.agreements = [...INITIAL_AGREEMENTS];
    this.coupons = [...INITIAL_COUPONS];
    this.notifications = [...INITIAL_NOTIFICATIONS];
  }

  public static getInstance(): AdminDataStore {
    if (!AdminDataStore.instance) {
      AdminDataStore.instance = new AdminDataStore();
    }
    return AdminDataStore.instance;
  }
}

export class AdminService extends BaseService {
  private store = AdminDataStore.getInstance();

  constructor() {
    super('AdminService');
  }

  // Dashboard Metrics
  async getDashboardMetrics(): Promise<DashboardMetrics> {
    const vehicles = await vehicleRepository.findMany({ limit: 1000 });
    const totalVehicles = vehicles.length;
    const availableVehicles = vehicles.filter((v) => v.status === 'AVAILABLE').length;

    const bookings = await bookingRepository.findMany();
    const activeReservations = bookings.filter((b) => b.status === BookingStatus.IN_PROGRESS || b.status === BookingStatus.CONFIRMED).length;
    const completedReservations = bookings.filter((b) => b.status === BookingStatus.COMPLETED).length;
    const cancelledReservations = bookings.filter((b) => b.status === BookingStatus.CANCELLED).length;

    const customers = await userRepository.searchCustomers({ limit: 1000 });
    const totalCustomers = customers.total;

    const pendingLicenseVerifications = this.store.licenses.filter((l) => l.status === 'PENDING').length;

    // Calculate revenue
    const revenueToday = 3106.5;
    const revenueThisMonth = bookings
      .filter((b) => b.status === BookingStatus.COMPLETED || b.status === BookingStatus.IN_PROGRESS || b.status === BookingStatus.CONFIRMED)
      .reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);
    const revenueThisYear = revenueThisMonth + 48500;

    return {
      totalVehicles,
      availableVehicles,
      activeReservations,
      completedReservations,
      cancelledReservations,
      totalCustomers,
      pendingLicenseVerifications,
      revenueToday,
      revenueThisMonth,
      revenueThisYear,
    };
  }

  // License Verifications
  async listLicenses(status?: string): Promise<DriverLicenseVerification[]> {
    if (status && status !== 'ALL') {
      return this.store.licenses.filter((l) => l.status === status);
    }
    return this.store.licenses;
  }

  async verifyLicense(id: string, approve: boolean, rejectionReason?: string, adminUserId?: string): Promise<DriverLicenseVerification> {
    const index = this.store.licenses.findIndex((l) => l.id === id);
    if (index === -1) throw new Error(`License record '${id}' not found`);

    const updated: DriverLicenseVerification = {
      ...this.store.licenses[index],
      status: approve ? 'VERIFIED' : 'REJECTED',
      rejectionReason: approve ? undefined : rejectionReason || 'Document unreadable or invalid expiration date.',
      verifiedAt: new Date().toISOString(),
      verifiedBy: 'System Administrator',
    };

    this.store.licenses[index] = updated;

    await auditService.recordAction(
      adminUserId,
      approve ? 'APPROVE_DRIVER_LICENSE' : 'REJECT_DRIVER_LICENSE',
      'DRIVER_LICENSE',
      { licenseId: id, userEmail: updated.userEmail, reason: rejectionReason }
    );

    return updated;
  }

  // Agreements
  async listAgreements(): Promise<RentalAgreement[]> {
    return (await agreementService.getAllAgreements()) as RentalAgreement[];
  }

  async updateAgreementStatus(id: string, status: RentalAgreement['status'], adminUserId?: string): Promise<RentalAgreement> {
    const ag = await agreementService.getAgreementById(id);
    if (!ag) throw new Error(`Agreement '${id}' not found`);

    if (status === 'FULLY_SIGNED') {
      await agreementService.approveAgreement(id, adminUserId || 'System Administrator');
    } else if (status === 'REJECTED') {
      await agreementService.rejectAgreement(id, adminUserId || 'System Administrator', 'Declined by Admin');
    } else {
      ag.status = status;
    }

    await auditService.recordAction(adminUserId, 'UPDATE_AGREEMENT_STATUS', 'RENTAL_AGREEMENT', { agreementId: id, status });
    return ag as RentalAgreement;
  }

  async companySignAgreement(id: string, adminName: string, signatureDataUrl: string, ipAddress?: string): Promise<RentalAgreement> {
    const ag = await agreementService.companySignAgreement(id, adminName, signatureDataUrl, ipAddress || '10.0.4.15');
    await auditService.recordAction('usr_admin', 'COMPANY_SIGN_AGREEMENT', 'RENTAL_AGREEMENT', { agreementId: id, adminName });
    return ag as RentalAgreement;
  }

  // Coupons
  async listCoupons(): Promise<Coupon[]> {
    return this.store.coupons;
  }

  async createCoupon(data: Omit<Coupon, 'id' | 'usageCount' | 'createdAt'>, adminUserId?: string): Promise<Coupon> {
    const newCoupon: Coupon = {
      ...data,
      id: `cpn-${Date.now()}`,
      code: data.code.toUpperCase(),
      usageCount: 0,
      createdAt: new Date().toISOString(),
    };

    this.store.coupons.unshift(newCoupon);
    await auditService.recordAction(adminUserId, 'CREATE_COUPON', 'COUPON', { code: newCoupon.code });
    return newCoupon;
  }

  async toggleCoupon(id: string, adminUserId?: string): Promise<Coupon> {
    const index = this.store.coupons.findIndex((c) => c.id === id);
    if (index === -1) throw new Error(`Coupon '${id}' not found`);

    const updated = {
      ...this.store.coupons[index],
      isActive: !this.store.coupons[index].isActive,
    };

    this.store.coupons[index] = updated;
    await auditService.recordAction(adminUserId, 'TOGGLE_COUPON', 'COUPON', { couponId: id, isActive: updated.isActive });
    return updated;
  }

  async deleteCoupon(id: string, adminUserId?: string): Promise<boolean> {
    const index = this.store.coupons.findIndex((c) => c.id === id);
    if (index === -1) return false;
    const deleted = this.store.coupons.splice(index, 1)[0];
    await auditService.recordAction(adminUserId, 'DELETE_COUPON', 'COUPON', { code: deleted.code });
    return true;
  }

  // Notifications
  async listNotifications(): Promise<AdminNotification[]> {
    return this.store.notifications;
  }

  async addNotification(data: Omit<AdminNotification, 'id' | 'createdAt' | 'read'>): Promise<AdminNotification> {
    const notif: AdminNotification = {
      ...data,
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    this.store.notifications.unshift(notif);
    return notif;
  }

  async markNotificationRead(id: string): Promise<boolean> {
    const notif = this.store.notifications.find((n) => n.id === id);
    if (!notif) return false;
    notif.read = true;
    return true;
  }

  // Settings
  async getSettings(): Promise<PlatformSettings> {
    return this.store.settings;
  }

  async updateSettings(data: Partial<PlatformSettings>, adminUserId?: string): Promise<PlatformSettings> {
    this.store.settings = {
      ...this.store.settings,
      ...data,
      updatedAt: new Date().toISOString(),
    };

    await auditService.recordAction(adminUserId, 'UPDATE_PLATFORM_SETTINGS', 'SETTINGS', data);
    return this.store.settings;
  }
}

export const adminService = new AdminService();
