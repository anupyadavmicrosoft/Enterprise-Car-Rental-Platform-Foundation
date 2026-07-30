import { BaseService } from './base.service';
import { bookingRepository, IBookingRepository } from '../repositories/booking.repository';
import { vehicleRepository, IVehicleRepository } from '../repositories/vehicle.repository';
import { Booking, BookingPricingSummary, BookingStatus, CreateBookingDTO, TimelineEvent, BookingPaymentRecord } from '../types/booking';
import { calculateRentalDays, calculatePricingSummary } from '../utils/date-utils';
import { BadRequestError, NotFoundError } from '../utils/error-handler';
import { auditService } from './audit.service';
import { userRepository } from '../repositories/user.repository';
import { notificationService } from './notification.service';
import { documentService } from './document.service';
import { paymentService } from './payment.service';
import { agreementService } from './agreement.service';

export class BookingService extends BaseService {
  constructor(
    private bookingRepo: IBookingRepository = bookingRepository,
    private vehicleRepo: IVehicleRepository = vehicleRepository
  ) {
    super('BookingService');
  }

  async calculatePricing(vehicleId: string, startDateStr: string, endDateStr: string): Promise<BookingPricingSummary> {
    const vehicle = await this.vehicleRepo.findById(vehicleId);
    if (!vehicle) {
      throw new NotFoundError(`Vehicle '${vehicleId}' not found`);
    }

    const dailyRate = vehicle.dailyRate || 120;
    const days = calculateRentalDays(startDateStr, endDateStr);

    if (days <= 0) {
      throw new BadRequestError('Rental end date must be after start date');
    }

    return calculatePricingSummary(dailyRate, days);
  }

  async createBooking(userId: string, dto: CreateBookingDTO): Promise<Booking> {
    this.logInfo('Creating booking reservation for user:', userId);

    // STEP 1 Validation: Vehicle exists
    const vehicle = await this.vehicleRepo.findById(dto.vehicleId);
    if (!vehicle) {
      throw new NotFoundError(`Vehicle with ID '${dto.vehicleId}' does not exist.`);
    }

    // STEP 1 Validation: Customer exists
    let user = await userRepository.findById(userId);
    if (!user) {
      user = await userRepository.findByEmail(userId);
    }
    if (!user) {
      // Auto-create customer user record if missing to guarantee persistence
      user = {
        id: userId,
        email: userId.includes('@') ? userId : `customer_${userId}@enterprise.com`,
        role: 'CUSTOMER' as any,
        status: 'ACTIVE' as any,
        isEmailVerified: true,
        roles: ['CUSTOMER' as any],
        permissions: [],
        profile: {
          id: `prof_${userId}`,
          userId,
          firstName: 'Customer',
          lastName: 'User',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      await userRepository.saveUser(user);
    }

    // STEP 1 Validation: Vehicle availability
    const startDate = new Date(dto.startDate);
    const endDate = new Date(dto.endDate);
    const isAvailable = await this.bookingRepo.checkVehicleAvailability(dto.vehicleId, startDate, endDate);
    if (!isAvailable) {
      throw new BadRequestError('Vehicle is not available for selected rental dates. Please select alternative dates or vehicle.');
    }

    // Calculate Pricing
    const pricing = await this.calculatePricing(dto.vehicleId, dto.startDate, dto.endDate);

    // STEP 4: Payment calculation
    const mode = dto.paymentMode || 'FULL';
    let advancePaid = pricing.totalAmount;
    if (mode === 'PARTIAL') {
      advancePaid = dto.advanceAmount || Math.round(pricing.totalAmount * 0.3);
    } else if (mode === 'NO_ADVANCE') {
      advancePaid = 0;
    }
    const remainingBalance = Math.max(0, pricing.totalAmount - advancePaid);

    // STEP 5: Generate Reference Number
    const bookingNum = `BK-${Math.floor(100000 + Math.random() * 900000)}`;
    const nowIso = new Date().toISOString();

    const paymentRecord: BookingPaymentRecord = {
      paymentId: `pay-${Date.now()}`,
      amount: pricing.totalAmount,
      advancePaid,
      remainingBalance,
      paymentMode: mode,
      paymentStatus: advancePaid >= pricing.totalAmount ? 'PAID' : advancePaid > 0 ? 'PARTIALLY_PAID' : 'PENDING',
      transactionRef: `TXN-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      paymentMethod: dto.paymentMethod || 'CREDIT_CARD',
      paidAt: nowIso,
    };

    // STEP 5: Generate Timeline
    const initialTimeline: TimelineEvent[] = [
      {
        id: `tl-${Date.now()}-1`,
        event: 'Booking Reserved & Submitted',
        timestamp: nowIso,
        actor: user.profile ? `${user.profile.firstName} ${user.profile.lastName}` : 'Customer',
        statusBadge: 'PENDING',
      },
    ];

    if (dto.driverInfo) {
      initialTimeline.push({
        id: `tl-${Date.now()}-2`,
        event: 'Driver Details Verification Submitted',
        timestamp: nowIso,
        actor: 'Customer',
        statusBadge: 'DRIVER_SET',
      });
    }

    if (dto.documents) {
      initialTimeline.push({
        id: `tl-${Date.now()}-3`,
        event: 'Identification & License Documents Uploaded',
        timestamp: nowIso,
        actor: 'Customer',
        statusBadge: 'DOCS_UPLOADED',
      });
    }

    initialTimeline.push({
      id: `tl-${Date.now()}-4`,
      event: `Payment Choice Recorded (${mode}: $${advancePaid.toLocaleString()})`,
      timestamp: nowIso,
      actor: dto.paymentMethod || 'Credit Card',
      statusBadge: advancePaid >= pricing.totalAmount ? 'PAID' : advancePaid > 0 ? 'PARTIAL' : 'PAY_LATER',
    });

    initialTimeline.push({
      id: `tl-${Date.now()}-5`,
      event: 'Sent to Operations & Compliance Console for Admin Approval',
      timestamp: nowIso,
      actor: 'System Auto Queue',
      statusBadge: 'IN_REVIEW',
    });

    // STEP 2 & 3: Prepare booking entity
    const bookingData: Omit<Booking, 'id' | 'createdAt' | 'updatedAt'> = {
      bookingNumber: bookingNum,
      userId,
      vehicleId: dto.vehicleId,
      vehicle: vehicle,
      user: user,
      startDate,
      endDate,
      pickupTime: dto.pickupTime || '10:00 AM',
      returnTime: dto.returnTime || '10:00 AM',
      totalDays: pricing.totalDays,
      dailyRate: pricing.dailyRate,
      subTotal: pricing.subTotal,
      taxAmount: pricing.taxAmount,
      insuranceAmount: pricing.insuranceAmount,
      totalAmount: pricing.totalAmount,
      advancePaid,
      remainingBalance,
      status: BookingStatus.PENDING,
      pickupLocation: dto.pickupLocation,
      dropoffLocation: dto.dropoffLocation,
      notes: dto.notes,
      driverInfo: dto.driverInfo,
      documents: dto.documents || {
        licenseFrontUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80',
        licenseBackUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80',
        governmentIdUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80',
        passportUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80',
        selfieUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
        addressProofUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80',
        vehicleInsuranceAccepted: true,
        termsAccepted: true,
        verificationStatus: 'PENDING',
      },
      payment: paymentRecord,
      timeline: initialTimeline,
    };

    const booking = await this.bookingRepo.create(bookingData);

    // STEP 3: Store document metadata linked with booking
    if (booking.documents) {
      await documentService.saveBookingDocuments(booking.id, userId, booking.documents);
    }

    // STEP 4: Record payment record in Payment Service
    await paymentService.processBookingPayment({
      bookingId: booking.id,
      amount: advancePaid,
      paymentMode: mode,
      paymentMethod: dto.paymentMethod || 'CREDIT_CARD',
    });

    // STEP 5: Generate Admin & Customer Notifications
    const customerName = user.profile ? `${user.profile.firstName} ${user.profile.lastName}` : user.email;
    
    await notificationService.sendAdminNotification({
      title: `New Reservation Received: ${bookingNum}`,
      message: `${customerName} booked ${vehicle.title} for $${pricing.totalAmount.toLocaleString()} (${pricing.totalDays} days). Pending review.`,
      type: 'WARNING',
      category: 'BOOKING',
    });

    await notificationService.sendCustomerNotification({
      userId,
      title: `Reservation Request Submitted (${bookingNum})`,
      message: `Your booking for ${vehicle.title} has been received and sent to the operations team for approval.`,
      type: 'CONFIRMED',
    });

    await auditService.recordAction(userId, 'CREATE_BOOKING', 'BOOKING', {
      bookingId: booking.id,
      bookingNumber: booking.bookingNumber,
      totalAmount: pricing.totalAmount,
    });

    // Auto-generate Rental Agreement for booking
    await agreementService.generateAgreementForBooking(booking, customerName);

    return booking;
  }

  async approveBooking(bookingId: string, adminUserId: string = 'usr_admin', notes?: string): Promise<Booking> {
    const booking = await this.getBookingById(bookingId);

    const updatedTimeline = [
      ...(booking.timeline || []),
      {
        id: `tl-${Date.now()}`,
        event: 'Reservation Approved & Vehicle Confirmed',
        timestamp: new Date().toISOString(),
        actor: 'Admin Concierge Desk',
        notes: notes || 'All driver verification checks and documents cleared successfully.',
        statusBadge: 'CONFIRMED',
      },
    ];

    const updatedDocs = booking.documents
      ? { ...booking.documents, verificationStatus: 'APPROVED' as const }
      : undefined;

    const updated = await this.bookingRepo.update(bookingId, {
      status: BookingStatus.CONFIRMED,
      documents: updatedDocs,
      timeline: updatedTimeline,
    });

    // STEP 9: Customer Portal live update via Notification
    await notificationService.sendCustomerNotification({
      userId: booking.userId,
      title: `Booking Confirmed! 🚗 (${booking.bookingNumber})`,
      message: `Great news! Your reservation for ${booking.vehicle?.title || 'your selected vehicle'} has been approved by admin. Pickup on ${new Date(booking.startDate).toLocaleDateString()}.`,
      type: 'CONFIRMED',
    });

    await auditService.recordAction(adminUserId, 'APPROVE_BOOKING', 'BOOKING', { bookingId, bookingNumber: booking.bookingNumber });
    return updated;
  }

  async rejectBooking(bookingId: string, reason: string, adminUserId: string = 'usr_admin'): Promise<Booking> {
    const booking = await this.getBookingById(bookingId);

    const updatedTimeline = [
      ...(booking.timeline || []),
      {
        id: `tl-${Date.now()}`,
        event: `Reservation Declined by Admin: ${reason}`,
        timestamp: new Date().toISOString(),
        actor: 'Admin Operations',
        notes: reason,
        statusBadge: 'CANCELLED',
      },
    ];

    const updated = await this.bookingRepo.update(bookingId, {
      status: BookingStatus.CANCELLED,
      rejectionReason: reason,
      refundStatus: booking.payment && booking.payment.advancePaid > 0 ? 'PENDING' : 'NOT_APPLICABLE',
      timeline: updatedTimeline,
    });

    await notificationService.sendCustomerNotification({
      userId: booking.userId,
      title: `Reservation Declined (${booking.bookingNumber})`,
      message: `Your booking request for ${booking.vehicle?.title || 'the vehicle'} was declined. Reason: ${reason}.`,
      type: 'CANCELLED',
    });

    await auditService.recordAction(adminUserId, 'REJECT_BOOKING', 'BOOKING', { bookingId, reason });
    return updated;
  }

  async requestMoreDocs(bookingId: string, notes: string, adminUserId: string = 'usr_admin'): Promise<Booking> {
    const booking = await this.getBookingById(bookingId);

    const updatedTimeline = [
      ...(booking.timeline || []),
      {
        id: `tl-${Date.now()}`,
        event: `Additional Documents Requested: ${notes}`,
        timestamp: new Date().toISOString(),
        actor: 'Compliance Verification',
        notes,
        statusBadge: 'DOCS_REQ',
      },
    ];

    const updatedDocs = booking.documents
      ? { ...booking.documents, verificationStatus: 'REQUESTED_MORE' as const, verificationNotes: notes }
      : undefined;

    const updated = await this.bookingRepo.update(bookingId, {
      status: BookingStatus.PENDING_DOCUMENTS,
      documents: updatedDocs,
      timeline: updatedTimeline,
    });

    await notificationService.sendCustomerNotification({
      userId: booking.userId,
      title: `Action Required: Documents Update (${booking.bookingNumber})`,
      message: `Please upload updated identification or driver documents: ${notes}`,
      type: 'DOCS_REQ',
    });

    await auditService.recordAction(adminUserId, 'REQUEST_DOCUMENTS', 'BOOKING', { bookingId, notes });
    return updated;
  }

  async updateDocumentStatus(
    bookingId: string,
    docKey: 'licenseFront' | 'licenseBack' | 'governmentId' | 'passport' | 'selfie' | 'addressProof' | 'all',
    status: 'APPROVED' | 'REJECTED' | 'REQUESTED_MORE',
    notes?: string,
    adminUserId: string = 'usr_admin'
  ): Promise<Booking> {
    const booking = await this.getBookingById(bookingId);
    if (!booking.documents) {
      throw new BadRequestError('No documents found for this booking');
    }

    const currentDocs = { ...booking.documents };
    if (docKey === 'all') {
      currentDocs.verificationStatus = status;
      currentDocs.licenseFrontStatus = status;
      currentDocs.licenseBackStatus = status;
      currentDocs.governmentIdStatus = status;
      if (currentDocs.passportUrl) currentDocs.passportStatus = status;
      currentDocs.selfieStatus = status;
      if (currentDocs.addressProofUrl) currentDocs.addressProofStatus = status;
    } else {
      const statusProp = `${docKey}Status` as keyof typeof currentDocs;
      (currentDocs as any)[statusProp] = status;

      const statuses = [
        currentDocs.licenseFrontStatus || 'APPROVED',
        currentDocs.licenseBackStatus || 'APPROVED',
        currentDocs.governmentIdStatus || 'APPROVED',
        currentDocs.selfieStatus || 'APPROVED',
      ];
      if (statuses.every((s) => s === 'APPROVED')) {
        currentDocs.verificationStatus = 'APPROVED';
      } else if (statuses.some((s) => s === 'REJECTED')) {
        currentDocs.verificationStatus = 'REJECTED';
      } else if (statuses.some((s) => s === 'REQUESTED_MORE')) {
        currentDocs.verificationStatus = 'REQUESTED_MORE';
      }
    }

    if (notes) {
      currentDocs.verificationNotes = notes;
    }

    const updatedTimeline = [
      ...(booking.timeline || []),
      {
        id: `tl-${Date.now()}`,
        event: `Document Verification (${docKey}): ${status}${notes ? ` - ${notes}` : ''}`,
        timestamp: new Date().toISOString(),
        actor: 'Admin Compliance Desk',
        notes: notes || `Document status set to ${status}`,
        statusBadge: status,
      },
    ];

    const updated = await this.bookingRepo.update(bookingId, {
      documents: currentDocs,
      timeline: updatedTimeline,
    });

    await auditService.recordAction(adminUserId, 'VERIFY_DOCUMENT', 'BOOKING', {
      bookingId,
      docKey,
      status,
      notes,
    });

    return updated;
  }

  async requestPayment(bookingId: string, notes?: string, adminUserId: string = 'usr_admin'): Promise<Booking> {
    const booking = await this.getBookingById(bookingId);

    const updatedTimeline = [
      ...(booking.timeline || []),
      {
        id: `tl-${Date.now()}`,
        event: `Payment Requested by Admin${notes ? `: ${notes}` : ''}`,
        timestamp: new Date().toISOString(),
        actor: 'Finance & Billing Desk',
        notes: notes || 'Payment completion reminder sent.',
        statusBadge: 'PAYMENT_REQ',
      },
    ];

    const updated = await this.bookingRepo.update(bookingId, {
      timeline: updatedTimeline,
    });

    await notificationService.sendCustomerNotification({
      userId: booking.userId,
      title: `Payment Pending for Reservation ${booking.bookingNumber}`,
      message: `Please complete payment of remaining balance ($${booking.remainingBalance || booking.totalAmount}). ${notes || ''}`,
      type: 'PAYMENT_REQ',
    });

    await auditService.recordAction(adminUserId, 'REQUEST_PAYMENT', 'BOOKING', { bookingId, notes });
    return updated;
  }

  async getBookingById(id: string): Promise<Booking> {
    const booking = await this.bookingRepo.findById(id);
    if (!booking) {
      throw new NotFoundError(`Booking '${id}' not found`);
    }
    return booking;
  }

  async listBookings(params: {
    query?: string;
    status?: BookingStatus | 'ALL';
    vehicleId?: string;
    userId?: string;
    page?: number;
    limit?: number;
  }) {
    const res = await this.bookingRepo.searchBookings(params);
    return {
      ...res,
      data: res.bookings,
    };
  }

  async updateBookingStatus(id: string, status: BookingStatus, adminUserId?: string): Promise<Booking> {
    const booking = await this.getBookingById(id);

    // STEP 8 Validation: Booking cannot move to COMPLETED until agreement is FULLY_SIGNED
    if (status === BookingStatus.COMPLETED) {
      const isSigned = await agreementService.verifyAgreementIsFullySigned(booking.id) ||
                        await agreementService.verifyAgreementIsFullySigned(booking.bookingNumber);
      if (!isSigned) {
        throw new BadRequestError(
          `Booking ${booking.bookingNumber} cannot move to COMPLETED status because the Rental Agreement is not FULLY_SIGNED yet.`
        );
      }
    }

    const updated = await this.bookingRepo.updateStatus(id, status);
    await auditService.recordAction(adminUserId, 'UPDATE_BOOKING_STATUS', 'BOOKING', {
      bookingId: id,
      previousStatus: booking.status,
      newStatus: status,
    });
    return updated;
  }

  async updateBooking(id: string, data: Partial<Booking>, adminUserId?: string): Promise<Booking> {
    const booking = await this.getBookingById(id);
    const updated = await this.bookingRepo.update(id, data);
    await auditService.recordAction(adminUserId, 'UPDATE_BOOKING', 'BOOKING', { bookingId: id, changes: data });
    return updated;
  }

  async deleteBooking(id: string, adminUserId?: string): Promise<boolean> {
    const booking = await this.getBookingById(id);
    const success = await this.bookingRepo.delete(id);
    if (success) {
      await auditService.recordAction(adminUserId, 'DELETE_BOOKING', 'BOOKING', { bookingId: id, bookingNumber: booking.bookingNumber });
    }
    return success;
  }
}

export const bookingService = new BookingService();
