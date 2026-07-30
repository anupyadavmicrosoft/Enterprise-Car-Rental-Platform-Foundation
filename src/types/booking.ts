import { Vehicle } from './vehicle';
import { User } from './user';

export enum BookingStatus {
  PENDING = 'PENDING',
  PENDING_DOCUMENTS = 'PENDING_DOCUMENTS',
  CONFIRMED = 'CONFIRMED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

export interface BookingPricingSummary {
  dailyRate: number;
  totalDays: number;
  subTotal: number;
  taxAmount: number;
  insuranceAmount: number;
  totalAmount: number;
}

export interface DriverInfo {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  phone: string;
  email: string;
  licenseNumber: string;
  licenseExpiry: string;
  issuingCountry: string;
  address: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
}

export interface DriverDocuments {
  licenseFrontUrl: string;
  licenseBackUrl: string;
  governmentIdUrl: string;
  passportUrl?: string;
  selfieUrl: string;
  addressProofUrl?: string;
  licenseFrontStatus?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'REQUESTED_MORE';
  licenseBackStatus?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'REQUESTED_MORE';
  governmentIdStatus?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'REQUESTED_MORE';
  passportStatus?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'REQUESTED_MORE';
  selfieStatus?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'REQUESTED_MORE';
  addressProofStatus?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'REQUESTED_MORE';
  vehicleInsuranceAccepted: boolean;
  termsAccepted: boolean;
  verificationStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'REQUESTED_MORE';
  verificationNotes?: string;
}

export interface BookingPaymentRecord {
  paymentId: string;
  amount: number;
  advancePaid: number;
  remainingBalance: number;
  paymentMode: 'FULL' | 'PARTIAL' | 'NO_ADVANCE';
  paymentStatus: 'PAID' | 'PARTIALLY_PAID' | 'PENDING' | 'REFUNDED';
  transactionRef: string;
  paymentMethod: 'CREDIT_CARD' | 'DEBIT_CARD' | 'BANK_TRANSFER' | 'CRYPTO' | 'APPLE_PAY';
  paidAt: string | Date;
}

export interface TimelineEvent {
  id: string;
  event: string;
  timestamp: string | Date;
  actor: string;
  notes?: string;
  statusBadge?: string;
}

export interface Booking {
  id: string;
  bookingNumber: string;
  userId: string;
  user?: User;
  vehicleId: string;
  vehicle?: Vehicle;
  startDate: Date;
  endDate: Date;
  pickupTime?: string;
  returnTime?: string;
  totalDays: number;
  dailyRate: number;
  subTotal: number;
  taxAmount: number;
  insuranceAmount?: number;
  totalAmount: number;
  advancePaid?: number;
  remainingBalance?: number;
  status: BookingStatus;
  pickupLocation: string;
  dropoffLocation: string;
  notes?: string;
  driverInfo?: DriverInfo;
  documents?: DriverDocuments;
  payment?: BookingPaymentRecord;
  timeline?: TimelineEvent[];
  rejectionReason?: string;
  refundStatus?: 'NOT_APPLICABLE' | 'PENDING' | 'PROCESSED';
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateBookingDTO {
  vehicleId: string;
  startDate: string; // ISO date string YYYY-MM-DD
  endDate: string;   // ISO date string YYYY-MM-DD
  pickupTime?: string;
  returnTime?: string;
  pickupLocation: string;
  dropoffLocation: string;
  notes?: string;
  driverInfo?: DriverInfo;
  documents?: DriverDocuments;
  paymentMode?: 'FULL' | 'PARTIAL' | 'NO_ADVANCE';
  paymentMethod?: 'CREDIT_CARD' | 'DEBIT_CARD' | 'BANK_TRANSFER' | 'CRYPTO' | 'APPLE_PAY';
  advanceAmount?: number;
}

