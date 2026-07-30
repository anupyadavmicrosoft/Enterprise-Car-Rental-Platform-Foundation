import { BaseRepository, IBaseRepository } from './base.repository';
import { Booking, BookingStatus } from '../types/booking';
import { vehicleRepository } from './vehicle.repository';
import { userRepository } from './user.repository';

export interface IBookingRepository extends IBaseRepository<Booking> {
  findByUserId(userId: string): Promise<Booking[]>;
  checkVehicleAvailability(vehicleId: string, startDate: Date, endDate: Date, excludeBookingId?: string): Promise<boolean>;
  updateStatus(id: string, status: BookingStatus): Promise<Booking>;
  searchBookings(params: {
    query?: string;
    status?: BookingStatus | 'ALL';
    vehicleId?: string;
    userId?: string;
    page?: number;
    limit?: number;
  }): Promise<{ bookings: Booking[]; total: number; page: number; limit: number; totalPages: number }>;
}

const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'bk-1001',
    bookingNumber: 'BK-892101',
    userId: 'usr_cust_1',
    vehicleId: 'veh-porsche-911',
    startDate: new Date('2026-08-01T10:00:00Z'),
    endDate: new Date('2026-08-04T10:00:00Z'),
    pickupTime: '10:00 AM',
    returnTime: '10:00 AM',
    totalDays: 3,
    dailyRate: 950,
    subTotal: 2850,
    taxAmount: 256.5,
    totalAmount: 3106.5,
    advancePaid: 3106.5,
    remainingBalance: 0,
    status: BookingStatus.CONFIRMED,
    pickupLocation: 'JFK International Airport - VIP Terminal 4',
    dropoffLocation: 'Manhattan Executive Garage, 5th Ave',
    notes: 'Please ensure vehicle is detailed and fuel tank is full.',
    driverInfo: {
      firstName: 'Alexander',
      lastName: 'Wright',
      dateOfBirth: '1988-04-12',
      phone: '+1 (555) 019-2834',
      email: 'alexander.wright@luxury-client.com',
      licenseNumber: 'DL-NY-9823145',
      licenseExpiry: '2028-09-15',
      issuingCountry: 'United States (NY)',
      address: '740 Park Avenue, Apt 14B, New York, NY 10021',
      emergencyContactName: 'Eleanor Wright',
      emergencyContactPhone: '+1 (555) 998-1122',
    },
    documents: {
      licenseFrontUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80',
      licenseBackUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80',
      governmentIdUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80',
      passportUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80',
      selfieUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
      addressProofUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80',
      vehicleInsuranceAccepted: true,
      termsAccepted: true,
      verificationStatus: 'APPROVED',
    },
    payment: {
      paymentId: 'pay-1001',
      amount: 3106.5,
      advancePaid: 3106.5,
      remainingBalance: 0,
      paymentMode: 'FULL',
      paymentStatus: 'PAID',
      transactionRef: 'TXN-VIP-99201',
      paymentMethod: 'CREDIT_CARD',
      paidAt: '2026-07-20T14:31:00Z',
    },
    timeline: [
      { id: 'tl-1', event: 'Booking Submitted', timestamp: '2026-07-20T14:30:00Z', actor: 'Alexander Wright', statusBadge: 'PENDING' },
      { id: 'tl-2', event: 'Driver Details & Documents Uploaded', timestamp: '2026-07-20T14:30:30Z', actor: 'Alexander Wright', statusBadge: 'DOCS_UPLOADED' },
      { id: 'tl-3', event: 'Payment Processed ($3,106.50)', timestamp: '2026-07-20T14:31:00Z', actor: 'Payment Gateway', statusBadge: 'PAID' },
      { id: 'tl-4', event: 'Approved & Vehicle Reserved', timestamp: '2026-07-20T14:35:00Z', actor: 'System Administrator', statusBadge: 'APPROVED' },
    ],
    createdAt: new Date('2026-07-20T14:30:00Z'),
    updatedAt: new Date('2026-07-20T14:30:00Z'),
  },
  {
    id: 'bk-1002',
    bookingNumber: 'BK-892102',
    userId: 'usr_cust_2',
    vehicleId: 'veh-maybach-s680',
    startDate: new Date('2026-07-25T09:00:00Z'),
    endDate: new Date('2026-07-29T18:00:00Z'),
    pickupTime: '09:00 AM',
    returnTime: '06:00 PM',
    totalDays: 4,
    dailyRate: 1450,
    subTotal: 5800,
    taxAmount: 522,
    totalAmount: 6322,
    advancePaid: 6322,
    remainingBalance: 0,
    status: BookingStatus.IN_PROGRESS,
    pickupLocation: 'Beverly Hills Hotel Concierge Desk',
    dropoffLocation: 'LAX VIP Flight Center',
    notes: 'Chauffeur request attached. White-glove concierge preferred.',
    driverInfo: {
      firstName: 'Victoria',
      lastName: 'Beckett',
      dateOfBirth: '1985-08-22',
      phone: '+1 (555) 234-5678',
      email: 'victoria.beckett@global-corp.org',
      licenseNumber: 'DL-CA-4491023',
      licenseExpiry: '2029-04-20',
      issuingCountry: 'United States (CA)',
      address: '100 Rodeo Drive, Beverly Hills, CA 90210',
      emergencyContactName: 'David Beckett',
      emergencyContactPhone: '+1 (555) 887-3344',
    },
    documents: {
      licenseFrontUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80',
      licenseBackUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80',
      governmentIdUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80',
      selfieUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80',
      vehicleInsuranceAccepted: true,
      termsAccepted: true,
      verificationStatus: 'APPROVED',
    },
    payment: {
      paymentId: 'pay-1002',
      amount: 6322,
      advancePaid: 6322,
      remainingBalance: 0,
      paymentMode: 'FULL',
      paymentStatus: 'PAID',
      transactionRef: 'TXN-VIP-99202',
      paymentMethod: 'APPLE_PAY',
      paidAt: '2026-07-18T10:16:00Z',
    },
    timeline: [
      { id: 'tl-21', event: 'Booking Submitted', timestamp: '2026-07-18T10:15:00Z', actor: 'Victoria Beckett', statusBadge: 'PENDING' },
      { id: 'tl-22', event: 'Payment Processed ($6,322)', timestamp: '2026-07-18T10:16:00Z', actor: 'Apple Pay', statusBadge: 'PAID' },
      { id: 'tl-23', event: 'Approved & Vehicle Handed Over', timestamp: '2026-07-25T09:00:00Z', actor: 'Concierge Desk', statusBadge: 'IN_PROGRESS' },
    ],
    createdAt: new Date('2026-07-18T10:15:00Z'),
    updatedAt: new Date('2026-07-25T09:00:00Z'),
  },
  {
    id: 'bk-1003',
    bookingNumber: 'BK-892103',
    userId: 'usr_cust_3',
    vehicleId: 'veh-lamborghini-urus',
    startDate: new Date('2026-08-10T12:00:00Z'),
    endDate: new Date('2026-08-12T12:00:00Z'),
    pickupTime: '12:00 PM',
    returnTime: '12:00 PM',
    totalDays: 2,
    dailyRate: 1200,
    subTotal: 2400,
    taxAmount: 216,
    totalAmount: 2616,
    advancePaid: 1000,
    remainingBalance: 1616,
    status: BookingStatus.PENDING,
    pickupLocation: 'Miami International Airport Private Hangar',
    dropoffLocation: 'Miami International Airport Private Hangar',
    notes: 'Pending driver license verification.',
    driverInfo: {
      firstName: 'Marcus',
      lastName: 'Vance',
      dateOfBirth: '1992-11-05',
      phone: '+1 (555) 345-6789',
      email: 'marcus.vance@tech-exec.io',
      licenseNumber: 'DL-FL-7712390',
      licenseExpiry: '2027-11-30',
      issuingCountry: 'United States (FL)',
      address: '500 Brickell Ave, Miami, FL 33131',
      emergencyContactName: 'Sarah Vance',
      emergencyContactPhone: '+1 (555) 776-5544',
    },
    documents: {
      licenseFrontUrl: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=800&q=80',
      licenseBackUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80',
      governmentIdUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80',
      selfieUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
      vehicleInsuranceAccepted: true,
      termsAccepted: true,
      verificationStatus: 'PENDING',
    },
    payment: {
      paymentId: 'pay-1003',
      amount: 2616,
      advancePaid: 1000,
      remainingBalance: 1616,
      paymentMode: 'PARTIAL',
      paymentStatus: 'PARTIALLY_PAID',
      transactionRef: 'TXN-VIP-99203',
      paymentMethod: 'CREDIT_CARD',
      paidAt: '2026-07-27T16:00:00Z',
    },
    timeline: [
      { id: 'tl-31', event: 'Booking Submitted', timestamp: '2026-07-27T16:00:00Z', actor: 'Marcus Vance', statusBadge: 'PENDING' },
      { id: 'tl-32', event: 'Partial Advance Paid ($1,000.00)', timestamp: '2026-07-27T16:01:00Z', actor: 'Payment Gateway', statusBadge: 'PARTIAL' },
      { id: 'tl-33', event: 'Awaiting Admin Verification', timestamp: '2026-07-27T16:02:00Z', actor: 'System', statusBadge: 'IN_REVIEW' },
    ],
    createdAt: new Date('2026-07-27T16:00:00Z'),
    updatedAt: new Date('2026-07-27T16:00:00Z'),
  },
  {
    id: 'bk-1004',
    bookingNumber: 'BK-892099',
    userId: 'usr_cust_1',
    vehicleId: 'veh-ferrari-roma',
    startDate: new Date('2026-06-10T10:00:00Z'),
    endDate: new Date('2026-06-13T10:00:00Z'),
    pickupTime: '10:00 AM',
    returnTime: '10:00 AM',
    totalDays: 3,
    dailyRate: 1100,
    subTotal: 3300,
    taxAmount: 297,
    totalAmount: 3597,
    advancePaid: 3597,
    remainingBalance: 0,
    status: BookingStatus.COMPLETED,
    pickupLocation: 'JFK Airport',
    dropoffLocation: 'JFK Airport',
    notes: 'Returned in pristine condition.',
    driverInfo: {
      firstName: 'Alexander',
      lastName: 'Wright',
      dateOfBirth: '1988-04-12',
      phone: '+1 (555) 019-2834',
      email: 'alexander.wright@luxury-client.com',
      licenseNumber: 'DL-NY-9823145',
      licenseExpiry: '2028-09-15',
      issuingCountry: 'United States (NY)',
      address: '740 Park Avenue, Apt 14B, New York, NY 10021',
      emergencyContactName: 'Eleanor Wright',
      emergencyContactPhone: '+1 (555) 998-1122',
    },
    documents: {
      licenseFrontUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80',
      licenseBackUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80',
      governmentIdUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80',
      selfieUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
      vehicleInsuranceAccepted: true,
      termsAccepted: true,
      verificationStatus: 'APPROVED',
    },
    payment: {
      paymentId: 'pay-1004',
      amount: 3597,
      advancePaid: 3597,
      remainingBalance: 0,
      paymentMode: 'FULL',
      paymentStatus: 'PAID',
      transactionRef: 'TXN-VIP-99199',
      paymentMethod: 'CREDIT_CARD',
      paidAt: '2026-06-01T11:00:00Z',
    },
    timeline: [
      { id: 'tl-41', event: 'Booking Submitted', timestamp: '2026-06-01T11:00:00Z', actor: 'Alexander Wright', statusBadge: 'PENDING' },
      { id: 'tl-42', event: 'Approved & Completed', timestamp: '2026-06-13T10:00:00Z', actor: 'Fleet Manager', statusBadge: 'COMPLETED' },
    ],
    createdAt: new Date('2026-06-01T11:00:00Z'),
    updatedAt: new Date('2026-06-13T10:00:00Z'),
  },
];

class BookingDataStore {
  private static instance: BookingDataStore;
  public bookings: Booking[] = [];

  private constructor() {
    this.loadFromStorage();
  }

  public loadFromStorage() {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const stored = localStorage.getItem('enterprise_car_rental_bookings');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            this.bookings = parsed.map((b: any) => ({
              ...b,
              startDate: new Date(b.startDate),
              endDate: new Date(b.endDate),
              createdAt: new Date(b.createdAt),
              updatedAt: new Date(b.updatedAt),
            }));
            return;
          }
        }
      } catch (e) {
        console.error('Failed to load bookings from localStorage:', e);
      }
    }
    this.bookings = [...INITIAL_BOOKINGS];
    this.saveToStorage();
  }

  public saveToStorage() {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem('enterprise_car_rental_bookings', JSON.stringify(this.bookings));
      } catch (e) {
        console.error('Failed to save bookings to localStorage:', e);
      }
    }
  }

  public static getInstance(): BookingDataStore {
    if (!BookingDataStore.instance) {
      BookingDataStore.instance = new BookingDataStore();
    }
    return BookingDataStore.instance;
  }
}

export class BookingRepository extends BaseRepository<Booking> implements IBookingRepository {
  private store = BookingDataStore.getInstance();

  private async populateBooking(b: Booking): Promise<Booking> {
    const vehicle = await vehicleRepository.findById(b.vehicleId);
    const user = await userRepository.findById(b.userId);
    return {
      ...b,
      vehicle: vehicle || undefined,
      user: user || undefined,
    };
  }

  async findById(id: string): Promise<Booking | null> {
    this.store.loadFromStorage();
    const b = this.store.bookings.find((item) => item.id === id || item.bookingNumber === id);
    if (!b) return null;
    return this.populateBooking(b);
  }

  async findMany(): Promise<Booking[]> {
    this.store.loadFromStorage();
    return Promise.all(this.store.bookings.map((b) => this.populateBooking(b)));
  }

  async findByUserId(userId: string): Promise<Booking[]> {
    this.store.loadFromStorage();
    const userBookings = this.store.bookings.filter((b) => b.userId === userId);
    return Promise.all(userBookings.map((b) => this.populateBooking(b)));
  }

  async checkVehicleAvailability(vehicleId: string, startDate: Date, endDate: Date, excludeBookingId?: string): Promise<boolean> {
    this.store.loadFromStorage();
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();

    const conflicting = this.store.bookings.find((b) => {
      if (b.id === excludeBookingId) return false;
      if (b.vehicleId !== vehicleId) return false;
      if (b.status === BookingStatus.CANCELLED || b.status === BookingStatus.REFUNDED) return false;

      const bStart = new Date(b.startDate).getTime();
      const bEnd = new Date(b.endDate).getTime();

      // Overlap check
      return start < bEnd && end > bStart;
    });

    return !conflicting;
  }

  async searchBookings(params: {
    query?: string;
    status?: BookingStatus | 'ALL';
    vehicleId?: string;
    userId?: string;
    page?: number;
    limit?: number;
  }): Promise<{ bookings: Booking[]; total: number; page: number; limit: number; totalPages: number }> {
    let list = await this.findMany();

    if (params.status && params.status !== 'ALL') {
      list = list.filter((b) => b.status === params.status);
    }

    if (params.vehicleId && params.vehicleId.toLowerCase() !== 'all') {
      list = list.filter((b) => b.vehicleId === params.vehicleId);
    }

    if (params.userId) {
      list = list.filter((b) => b.userId === params.userId);
    }

    if (params.query && params.query.trim()) {
      const q = params.query.toLowerCase().trim();
      list = list.filter(
        (b) =>
          b.bookingNumber.toLowerCase().includes(q) ||
          b.pickupLocation.toLowerCase().includes(q) ||
          b.dropoffLocation.toLowerCase().includes(q) ||
          (b.user && (b.user.email.toLowerCase().includes(q) || (b.user.profile && `${b.user.profile.firstName} ${b.user.profile.lastName}`.toLowerCase().includes(q)))) ||
          (b.vehicle && (b.vehicle.title.toLowerCase().includes(q) || b.vehicle.licensePlate.toLowerCase().includes(q)))
      );
    }

    // Sort by created date desc
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const total = list.length;
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, params.limit || 10);
    const totalPages = Math.ceil(total / limit) || 1;

    const startIndex = (page - 1) * limit;
    const paginated = list.slice(startIndex, startIndex + limit);

    return {
      bookings: paginated,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async create(data: Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>): Promise<Booking> {
    this.store.loadFromStorage();
    const newId = `bk-${Date.now()}`;
    const now = new Date();
    const newBooking: Booking = {
      ...data,
      id: newId,
      createdAt: now,
      updatedAt: now,
    };

    this.store.bookings.unshift(newBooking);
    this.store.saveToStorage();
    return this.populateBooking(newBooking);
  }

  async update(id: string, data: Partial<Booking>): Promise<Booking> {
    this.store.loadFromStorage();
    const index = this.store.bookings.findIndex((b) => b.id === id);
    if (index === -1) {
      throw new Error(`Booking '${id}' not found`);
    }

    const updated: Booking = {
      ...this.store.bookings[index],
      ...data,
      updatedAt: new Date(),
    };

    this.store.bookings[index] = updated;
    this.store.saveToStorage();
    return this.populateBooking(updated);
  }

  async updateStatus(id: string, status: BookingStatus): Promise<Booking> {
    return this.update(id, { status });
  }

  async delete(id: string): Promise<boolean> {
    this.store.loadFromStorage();
    const index = this.store.bookings.findIndex((b) => b.id === id);
    if (index === -1) return false;
    this.store.bookings.splice(index, 1);
    this.store.saveToStorage();
    return true;
  }
}

export const bookingRepository = new BookingRepository();
