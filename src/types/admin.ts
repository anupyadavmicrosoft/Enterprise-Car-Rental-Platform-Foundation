import { USER_ROLES } from '../constants/roles';
import { AgreementStatus, AgreementAuditLog } from './customer';

export interface AuditLog {
  id: string;
  timestamp: string;
  userId?: string;
  userName?: string;
  userRole?: USER_ROLES;
  action: string;
  resource: string;
  entityId?: string;
  details?: Record<string, any>;
  ipAddress?: string;
  status: 'SUCCESS' | 'WARNING' | 'FAILED';
}

export interface DriverLicenseVerification {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  licenseNumber: string;
  issueCountry: string;
  expiryDate: string;
  documentFrontUrl: string;
  documentBackUrl?: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  rejectionReason?: string;
  verifiedAt?: string;
  verifiedBy?: string;
  createdAt: string;
}

export interface RentalAgreement {
  id: string;
  agreementNumber: string;
  bookingId: string;
  bookingNumber?: string;
  userId: string;
  userName?: string;
  vehicleTitle: string;
  vehiclePlate: string;
  startDate: string;
  endDate: string;
  dailyRate?: number;
  totalAmount: number;
  securityDeposit: number;
  status: AgreementStatus;

  customerSignedAt?: string;
  customerSignatureUrl?: string;
  customerIpAddress?: string;
  customerSignerName?: string;

  companySignedAt?: string;
  companySignatureUrl?: string;
  companyIpAddress?: string;
  companySignerName?: string;

  auditHistory?: AgreementAuditLog[];

  signedAt?: string;
  pdfUrl?: string;
  termsVersion: string;
  createdAt?: string;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
  discountValue: number;
  minBookingValue?: number;
  maxDiscountAmount?: number;
  usageLimit?: number;
  usageCount: number;
  startDate: string;
  expiryDate: string;
  isActive: boolean;
  createdAt: string;
}

export interface AdminNotification {
  id: string;
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ALERT';
  read: boolean;
  category: 'BOOKING' | 'VEHICLE' | 'LICENSE' | 'SYSTEM' | 'PAYMENT';
  link?: string;
  createdAt: string;
}

export interface PlatformSettings {
  companyName: string;
  supportEmail: string;
  supportPhone: string;
  currency: string;
  taxRatePercentage: number;
  securityDepositDefault: number;
  autoApproveBookings: boolean;
  requireLicenseVerification: boolean;
  maintenanceAlertThreshold: number;
  systemMode: 'LIVE' | 'MAINTENANCE' | 'READ_ONLY';
  updatedAt: string;
}

export interface DashboardMetrics {
  totalVehicles: number;
  availableVehicles: number;
  activeReservations: number;
  completedReservations: number;
  cancelledReservations: number;
  totalCustomers: number;
  pendingLicenseVerifications: number;
  revenueToday: number;
  revenueThisMonth: number;
  revenueThisYear: number;
}
