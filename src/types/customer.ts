import { Booking } from './booking';
import { Payment } from './payment';
import { VehicleExtended } from '../data/mockVehicles';

export type DocumentType = 'DRIVER_LICENSE' | 'GOVERNMENT_ID' | 'PASSPORT' | 'PROOF_OF_ADDRESS';
export type VerificationStatus = 'VERIFIED' | 'PENDING' | 'REJECTED' | 'EXPIRED';

export interface CustomerDocument {
  id: string;
  userId: string;
  type: DocumentType;
  title: string;
  documentNumber?: string;
  fileUrl: string;
  fileName: string;
  fileSize: string;
  status: VerificationStatus;
  expiryDate?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WishlistItem {
  id: string;
  userId: string;
  vehicleId: string;
  addedAt: string;
  vehicle?: VehicleExtended;
}

export interface CustomerNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'CONFIRMED' | 'CANCELLED' | 'PAYMENT_SUCCESS' | 'PAYMENT_FAILED' | 'LICENSE_APPROVED' | 'LICENSE_REJECTED' | 'SYSTEM' | 'PROMO';
  read: boolean;
  actionUrl?: string;
  createdAt: string;
}

export interface CustomerAgreement {
  id: string;
  agreementNumber: string;
  userId: string;
  bookingId: string;
  bookingNumber: string;
  vehicleTitle: string;
  vehiclePlate: string;
  startDate: string;
  endDate: string;
  dailyRate: number;
  totalAmount: number;
  securityDeposit: number;
  termsVersion: string;
  status: 'SIGNED' | 'PENDING_SIGNATURE' | 'EXPIRED';
  signedAt?: string;
  signatureUrl?: string;
}

export interface NotificationPreferences {
  emailReservations: boolean;
  emailPromotional: boolean;
  smsAlerts: boolean;
  appPush: boolean;
}

export interface CustomerEmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export interface CustomerDashboardMetrics {
  upcomingCount: number;
  activeCount: number;
  completedCount: number;
  cancelledCount: number;
  totalSpent: number;
  walletBalance: number;
  rewardPoints: number;
  favoriteVehicleTitle: string;
  recentBookings: Booking[];
  pendingTasks: {
    pendingLicense: boolean;
    pendingPayment: boolean;
    pendingSignature: boolean;
  };
}
