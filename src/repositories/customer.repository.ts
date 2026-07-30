import {
  CustomerDocument,
  WishlistItem,
  CustomerNotification,
  CustomerAgreement,
  NotificationPreferences,
  CustomerEmergencyContact,
} from '../types/customer';
import { SEED_VEHICLES, VehicleExtended } from '../data/mockVehicles';
import { supabaseClient } from '../supabase/client';

// Initial Mock Seed Data for Customer 'usr_cust_1' (Alexander Wright) & others
const INITIAL_WISHLISTS: WishlistItem[] = [
  {
    id: 'w-101',
    userId: 'usr_cust_1',
    vehicleId: 'veh-porsche-911',
    addedAt: '2026-07-20T10:00:00Z',
  },
  {
    id: 'w-102',
    userId: 'usr_cust_1',
    vehicleId: 'veh-ferrari-roma',
    addedAt: '2026-07-22T14:30:00Z',
  },
  {
    id: 'w-103',
    userId: 'usr_cust_2',
    vehicleId: 'veh-maybach-s680',
    addedAt: '2026-07-15T08:00:00Z',
  },
];

const INITIAL_NOTIFICATIONS: CustomerNotification[] = [
  {
    id: 'notif-1',
    userId: 'usr_cust_1',
    title: 'Reservation Confirmed! 🚗',
    message: 'Your booking BK-892101 for the Porsche 911 GT3 RS is confirmed for Aug 1, 2026.',
    type: 'CONFIRMED',
    read: false,
    createdAt: '2026-07-20T14:32:00Z',
  },
  {
    id: 'notif-2',
    userId: 'usr_cust_1',
    title: 'Payment Settlement Received 💳',
    message: 'Payment of $3,106.50 for booking BK-892101 was successfully processed via Visa *4242.',
    type: 'PAYMENT_SUCCESS',
    read: true,
    createdAt: '2026-07-20T14:31:00Z',
  },
  {
    id: 'notif-3',
    userId: 'usr_cust_1',
    title: 'Driver License Verified ✓',
    message: 'Your NY Driver License DL-NY-9823145 has been verified by our compliance desk.',
    type: 'LICENSE_APPROVED',
    read: true,
    createdAt: '2026-07-16T11:00:00Z',
  },
  {
    id: 'notif-4',
    userId: 'usr_cust_1',
    title: 'Welcome VIP Rewards Bonus 🎁',
    message: 'You earned 450 Enterprise Loyalty points for your recent completed reservation.',
    type: 'PROMO',
    read: false,
    createdAt: '2026-07-28T09:00:00Z',
  },
];

const INITIAL_DOCUMENTS: CustomerDocument[] = [
  {
    id: 'doc-101',
    userId: 'usr_cust_1',
    type: 'DRIVER_LICENSE',
    title: 'New York Driver License (Class D)',
    documentNumber: 'DL-NY-9823145',
    fileUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80',
    fileName: 'Alexander_Wright_NY_Driver_License.pdf',
    fileSize: '1.8 MB',
    status: 'VERIFIED',
    expiryDate: '2029-11-15',
    createdAt: '2026-01-15T10:00:00Z',
    updatedAt: '2026-01-15T10:00:00Z',
  },
  {
    id: 'doc-102',
    userId: 'usr_cust_1',
    type: 'PASSPORT',
    title: 'US Passport - Executive Travel',
    documentNumber: 'P-992102931',
    fileUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80',
    fileName: 'US_Passport_Wright.pdf',
    fileSize: '2.4 MB',
    status: 'VERIFIED',
    expiryDate: '2032-04-20',
    createdAt: '2026-02-01T12:00:00Z',
    updatedAt: '2026-02-01T12:00:00Z',
  },
  {
    id: 'doc-103',
    userId: 'usr_cust_1',
    type: 'PROOF_OF_ADDRESS',
    title: 'Park Avenue Residence Utility Statement',
    fileUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80',
    fileName: 'ProofOfAddress_ParkAve_Jul2026.pdf',
    fileSize: '890 KB',
    status: 'VERIFIED',
    createdAt: '2026-07-01T09:00:00Z',
    updatedAt: '2026-07-01T09:00:00Z',
  },
];

const INITIAL_AGREEMENTS: CustomerAgreement[] = [
  {
    id: 'rag-2026-01',
    agreementNumber: 'RA-2026-982101',
    userId: 'usr_cust_1',
    bookingId: 'bk-1001',
    bookingNumber: 'BK-892101',
    vehicleTitle: '2024 Porsche 911 GT3 RS',
    vehiclePlate: 'NY-VIP-911',
    startDate: '2026-08-01',
    endDate: '2026-08-04',
    dailyRate: 950,
    totalAmount: 3106.5,
    securityDeposit: 2500,
    termsVersion: 'v2.4 - Luxury Vehicle Indemnity',
    status: 'FULLY_SIGNED',
    signedAt: '2026-07-20T14:31:30Z',
    signatureUrl: 'Alexander Wright [E-Signed]',
  },
  {
    id: 'rag-2026-02',
    agreementNumber: 'RA-2026-982099',
    userId: 'usr_cust_1',
    bookingId: 'bk-1004',
    bookingNumber: 'BK-892099',
    vehicleTitle: '2023 Ferrari Roma Spider',
    vehiclePlate: 'NY-LUX-777',
    startDate: '2026-06-10',
    endDate: '2026-06-13',
    dailyRate: 1100,
    totalAmount: 3597,
    securityDeposit: 3000,
    termsVersion: 'v2.3 - Supercar Terms',
    status: 'FULLY_SIGNED',
    signedAt: '2026-06-01T11:05:00Z',
    signatureUrl: 'Alexander Wright [E-Signed]',
  },
];

const INITIAL_EMERGENCY_CONTACTS: Record<string, CustomerEmergencyContact> = {
  usr_cust_1: {
    name: 'Eleanor Wright',
    relationship: 'Spouse',
    phone: '+1 (555) 998-1122',
  },
};

const INITIAL_NOTIF_PREFS: Record<string, NotificationPreferences> = {
  usr_cust_1: {
    emailReservations: true,
    emailPromotional: false,
    smsAlerts: true,
    appPush: true,
  },
};

class CustomerDataStore {
  private static instance: CustomerDataStore;
  public wishlists: WishlistItem[] = [...INITIAL_WISHLISTS];
  public notifications: CustomerNotification[] = [...INITIAL_NOTIFICATIONS];
  public documents: CustomerDocument[] = [...INITIAL_DOCUMENTS];
  public agreements: CustomerAgreement[] = [...INITIAL_AGREEMENTS];
  public emergencyContacts: Record<string, CustomerEmergencyContact> = { ...INITIAL_EMERGENCY_CONTACTS };
  public notificationPreferences: Record<string, NotificationPreferences> = { ...INITIAL_NOTIF_PREFS };
  public walletBalances: Record<string, number> = { usr_cust_1: 450.0, usr_cust_2: 1250.0 };
  public rewardPoints: Record<string, number> = { usr_cust_1: 1850, usr_cust_2: 3200 };

  public static getInstance(): CustomerDataStore {
    if (!CustomerDataStore.instance) {
      CustomerDataStore.instance = new CustomerDataStore();
    }
    return CustomerDataStore.instance;
  }
}

export class CustomerRepository {
  private store = CustomerDataStore.getInstance();

  // Wishlist
  async getWishlist(userId: string): Promise<WishlistItem[]> {
    const list = this.store.wishlists.filter((w) => w.userId === userId);
    return list.map((item) => ({
      ...item,
      vehicle: SEED_VEHICLES.find((v: VehicleExtended) => v.id === item.vehicleId),
    }));
  }

  async addToWishlist(userId: string, vehicleId: string): Promise<WishlistItem> {
    const existing = this.store.wishlists.find((w) => w.userId === userId && w.vehicleId === vehicleId);
    if (existing) {
      return {
        ...existing,
        vehicle: SEED_VEHICLES.find((v: VehicleExtended) => v.id === vehicleId),
      };
    }
    const newItem: WishlistItem = {
      id: `w-${Date.now()}`,
      userId,
      vehicleId,
      addedAt: new Date().toISOString(),
    };
    this.store.wishlists.unshift(newItem);
    return {
      ...newItem,
      vehicle: SEED_VEHICLES.find((v: VehicleExtended) => v.id === vehicleId),
    };
  }

  async removeFromWishlist(userId: string, vehicleId: string): Promise<boolean> {
    const idx = this.store.wishlists.findIndex((w) => w.userId === userId && w.vehicleId === vehicleId);
    if (idx === -1) return false;
    this.store.wishlists.splice(idx, 1);
    return true;
  }

  async isInWishlist(userId: string, vehicleId: string): Promise<boolean> {
    return this.store.wishlists.some((w) => w.userId === userId && w.vehicleId === vehicleId);
  }

  // Notifications
  async getNotifications(userId: string): Promise<CustomerNotification[]> {
    return this.store.notifications
      .filter((n) => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async addNotification(data: Omit<CustomerNotification, 'id' | 'createdAt' | 'read'>): Promise<CustomerNotification> {
    const notif: CustomerNotification = {
      ...data,
      id: `cnotif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    this.store.notifications.unshift(notif);
    return notif;
  }

  async markNotificationRead(userId: string, notificationId: string): Promise<boolean> {
    const n = this.store.notifications.find((item) => item.id === notificationId && item.userId === userId);
    if (!n) return false;
    n.read = true;
    return true;
  }

  async markAllNotificationsRead(userId: string): Promise<boolean> {
    this.store.notifications.forEach((n) => {
      if (n.userId === userId) n.read = true;
    });
    return true;
  }

  async deleteNotification(userId: string, notificationId: string): Promise<boolean> {
    const idx = this.store.notifications.findIndex((n) => n.id === notificationId && n.userId === userId);
    if (idx === -1) return false;
    this.store.notifications.splice(idx, 1);
    return true;
  }

  async createNotification(data: Omit<CustomerNotification, 'id' | 'createdAt' | 'read'>): Promise<CustomerNotification> {
    const newNotif: CustomerNotification = {
      ...data,
      id: `notif-${Date.now()}`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    this.store.notifications.unshift(newNotif);
    return newNotif;
  }

  // Documents
  async getDocuments(userId: string): Promise<CustomerDocument[]> {
    return this.store.documents.filter((d) => d.userId === userId);
  }

  async addDocument(userId: string, doc: Omit<CustomerDocument, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<CustomerDocument> {
    const newDoc: CustomerDocument = {
      ...doc,
      id: `doc-${Date.now()}`,
      userId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.store.documents.unshift(newDoc);
    return newDoc;
  }

  async updateDocument(userId: string, docId: string, data: Partial<CustomerDocument>): Promise<CustomerDocument> {
    const idx = this.store.documents.findIndex((d) => d.id === docId && d.userId === userId);
    if (idx === -1) throw new Error('Document not found or access denied');
    this.store.documents[idx] = {
      ...this.store.documents[idx],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    return this.store.documents[idx];
  }

  async deleteDocument(userId: string, docId: string): Promise<boolean> {
    const idx = this.store.documents.findIndex((d) => d.id === docId && d.userId === userId);
    if (idx === -1) return false;
    this.store.documents.splice(idx, 1);
    return true;
  }

  // Agreements
  async getAgreements(userId: string): Promise<CustomerAgreement[]> {
    return this.store.agreements.filter((a) => a.userId === userId);
  }

  async signAgreement(userId: string, agreementId: string, signatureText: string): Promise<CustomerAgreement> {
    const a = this.store.agreements.find((item) => item.id === agreementId && item.userId === userId);
    if (!a) throw new Error('Agreement not found or access denied');
    a.status = 'FULLY_SIGNED';
    a.signedAt = new Date().toISOString();
    a.signatureUrl = `${signatureText} [E-Signed]`;
    return a;
  }

  // Preferences & Emergency Contact
  async getEmergencyContact(userId: string): Promise<CustomerEmergencyContact | null> {
    return this.store.emergencyContacts[userId] || null;
  }

  async updateEmergencyContact(userId: string, contact: CustomerEmergencyContact): Promise<CustomerEmergencyContact> {
    this.store.emergencyContacts[userId] = contact;
    return contact;
  }

  async getNotificationPreferences(userId: string): Promise<NotificationPreferences> {
    return (
      this.store.notificationPreferences[userId] || {
        emailReservations: true,
        emailPromotional: false,
        smsAlerts: true,
        appPush: true,
      }
    );
  }

  async updateNotificationPreferences(userId: string, prefs: NotificationPreferences): Promise<NotificationPreferences> {
    this.store.notificationPreferences[userId] = prefs;
    return prefs;
  }

  // Wallet & Rewards
  async getWalletBalance(userId: string): Promise<number> {
    return this.store.walletBalances[userId] ?? 0;
  }

  async getRewardPoints(userId: string): Promise<number> {
    return this.store.rewardPoints[userId] ?? 0;
  }
}

export const customerRepository = new CustomerRepository();
