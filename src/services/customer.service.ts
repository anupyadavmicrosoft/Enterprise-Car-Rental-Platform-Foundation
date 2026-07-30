import { customerRepository, CustomerRepository } from '../repositories/customer.repository';
import { bookingRepository, BookingRepository } from '../repositories/booking.repository';
import { userRepository, UserRepository } from '../repositories/user.repository';
import { agreementService } from './agreement.service';
import { BookingStatus } from '../types/booking';
import {
  CustomerDashboardMetrics,
  CustomerDocument,
  WishlistItem,
  CustomerNotification,
  CustomerAgreement,
  NotificationPreferences,
  CustomerEmergencyContact,
} from '../types/customer';

export class CustomerService {
  constructor(
    private customerRepo: CustomerRepository = customerRepository,
    private bookingRepo: BookingRepository = bookingRepository,
    private userRepo: UserRepository = userRepository
  ) {}

  // Strictly enforce user ownership verification helper
  private verifyOwnership(authenticatedUserId: string, targetUserId: string) {
    if (authenticatedUserId !== targetUserId) {
      throw new Error('403 Forbidden: You are strictly unauthorized to access or modify another client profile.');
    }
  }

  async getDashboardData(userId: string): Promise<CustomerDashboardMetrics> {
    const userBookings = await this.bookingRepo.findByUserId(userId);
    const documents = await this.customerRepo.getDocuments(userId);
    const agreements = await this.customerRepo.getAgreements(userId);
    const walletBalance = await this.customerRepo.getWalletBalance(userId);
    const rewardPoints = await this.customerRepo.getRewardPoints(userId);

    const upcoming = userBookings.filter((b) => b.status === BookingStatus.CONFIRMED || b.status === BookingStatus.PENDING);
    const active = userBookings.filter((b) => b.status === BookingStatus.IN_PROGRESS);
    const completed = userBookings.filter((b) => b.status === BookingStatus.COMPLETED);
    const cancelled = userBookings.filter((b) => b.status === BookingStatus.CANCELLED || b.status === BookingStatus.REFUNDED);

    const totalSpent = userBookings
      .filter((b) => b.status === BookingStatus.COMPLETED || b.status === BookingStatus.CONFIRMED || b.status === BookingStatus.IN_PROGRESS)
      .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

    // Pending tasks
    const hasLicense = documents.some((d) => d.type === 'DRIVER_LICENSE' && d.status === 'VERIFIED');
    const pendingPayment = userBookings.some((b) => b.status === BookingStatus.PENDING);
    const pendingSignature = agreements.some((a) => a.status === 'PENDING_CUSTOMER_SIGNATURE');

    const recentBookings = [...userBookings].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);

    // Favorite vehicle
    const vehicleCounts: Record<string, number> = {};
    userBookings.forEach((b) => {
      if (b.vehicle?.title) {
        vehicleCounts[b.vehicle.title] = (vehicleCounts[b.vehicle.title] || 0) + 1;
      }
    });

    let favoriteVehicleTitle = 'Porsche 911 GT3 RS';
    let maxCount = 0;
    Object.entries(vehicleCounts).forEach(([title, count]) => {
      if (count > maxCount) {
        maxCount = count;
        favoriteVehicleTitle = title;
      }
    });

    return {
      upcomingCount: upcoming.length,
      activeCount: active.length,
      completedCount: completed.length,
      cancelledCount: cancelled.length,
      totalSpent,
      walletBalance,
      rewardPoints,
      favoriteVehicleTitle,
      recentBookings,
      pendingTasks: {
        pendingLicense: !hasLicense,
        pendingPayment,
        pendingSignature,
      },
    };
  }

  // Wishlist
  async getWishlist(authUserId: string) {
    return this.customerRepo.getWishlist(authUserId);
  }

  async addToWishlist(authUserId: string, vehicleId: string) {
    return this.customerRepo.addToWishlist(authUserId, vehicleId);
  }

  async removeFromWishlist(authUserId: string, vehicleId: string) {
    return this.customerRepo.removeFromWishlist(authUserId, vehicleId);
  }

  async isInWishlist(authUserId: string, vehicleId: string) {
    return this.customerRepo.isInWishlist(authUserId, vehicleId);
  }

  // Notifications
  async getNotifications(authUserId: string) {
    return this.customerRepo.getNotifications(authUserId);
  }

  async markNotificationRead(authUserId: string, notificationId: string) {
    return this.customerRepo.markNotificationRead(authUserId, notificationId);
  }

  async markAllNotificationsRead(authUserId: string) {
    return this.customerRepo.markAllNotificationsRead(authUserId);
  }

  async deleteNotification(authUserId: string, notificationId: string) {
    return this.customerRepo.deleteNotification(authUserId, notificationId);
  }

  // Documents
  async getDocuments(authUserId: string) {
    return this.customerRepo.getDocuments(authUserId);
  }

  async uploadDocument(authUserId: string, docData: Omit<CustomerDocument, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) {
    const doc = await this.customerRepo.addDocument(authUserId, docData);
    await this.customerRepo.createNotification({
      userId: authUserId,
      title: 'Document Uploaded',
      message: `Your document '${doc.title}' was submitted and is pending verification.`,
      type: 'SYSTEM',
    });
    return doc;
  }

  async deleteDocument(authUserId: string, docId: string) {
    return this.customerRepo.deleteDocument(authUserId, docId);
  }

  // Agreements
  async getAgreements(authUserId: string) {
    return agreementService.getAgreementsForUser(authUserId);
  }

  async signAgreement(
    authUserId: string,
    agreementId: string,
    signatureDataUrl: string,
    signerName: string,
    ipAddress?: string
  ) {
    const ag = await agreementService.customerSignAgreement(
      agreementId,
      authUserId,
      signatureDataUrl,
      signerName,
      ipAddress || '192.168.1.100'
    );
    await this.customerRepo.createNotification({
      userId: authUserId,
      title: 'Rental Agreement Signed 📄',
      message: `Agreement ${ag.agreementNumber} was successfully signed and sent for company approval.`,
      type: 'CONFIRMED',
    });
    return ag;
  }

  // Profile & Contact
  async getEmergencyContact(authUserId: string) {
    return this.customerRepo.getEmergencyContact(authUserId);
  }

  async updateEmergencyContact(authUserId: string, contact: CustomerEmergencyContact) {
    return this.customerRepo.updateEmergencyContact(authUserId, contact);
  }

  async getNotificationPreferences(authUserId: string) {
    return this.customerRepo.getNotificationPreferences(authUserId);
  }

  async updateNotificationPreferences(authUserId: string, prefs: NotificationPreferences) {
    return this.customerRepo.updateNotificationPreferences(authUserId, prefs);
  }
}

export const customerService = new CustomerService();
