import { BaseService } from './base.service';
import { paymentRepository, IPaymentRepository } from '../repositories/payment.repository';
import { Payment, PaymentMethod, PaymentStatus, StripePaymentIntentDTO } from '../types/payment';

export class PaymentService extends BaseService {
  constructor(private paymentRepo: IPaymentRepository = paymentRepository) {
    super('PaymentService');
  }

  async createPaymentIntent(dto: StripePaymentIntentDTO): Promise<{ clientSecret: string; paymentId: string }> {
    this.logInfo('Initializing Stripe Payment Intent for booking', dto.bookingId);

    const paymentData: Omit<Payment, 'id' | 'createdAt' | 'updatedAt'> = {
      bookingId: dto.bookingId,
      amount: dto.amount,
      currency: dto.currency || 'USD',
      method: PaymentMethod.STRIPE,
      status: PaymentStatus.PENDING,
      transactionId: `tx_stripe_${Date.now()}`,
    };

    const payment = await this.paymentRepo.create(paymentData);

    return {
      clientSecret: `pi_stripe_secret_mock_${Date.now()}`,
      paymentId: payment.id,
    };
  }

  async processBookingPayment(params: {
    bookingId: string;
    amount: number;
    paymentMode: 'FULL' | 'PARTIAL' | 'NO_ADVANCE';
    paymentMethod: PaymentMethod | string;
    currency?: string;
  }): Promise<Payment> {
    this.logInfo(`Processing payment for booking ${params.bookingId}, mode: ${params.paymentMode}`);

    let status = PaymentStatus.COMPLETED;
    if (params.paymentMode === 'NO_ADVANCE') {
      status = PaymentStatus.PENDING;
    } else if (params.paymentMode === 'PARTIAL') {
      status = PaymentStatus.PARTIALLY_REFUNDED; // Or custom partial status
    }

    const transactionId = `TXN-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;

    const paymentData: Omit<Payment, 'id' | 'createdAt' | 'updatedAt'> = {
      bookingId: params.bookingId,
      amount: params.amount,
      currency: params.currency || 'USD',
      method: (params.paymentMethod as PaymentMethod) || PaymentMethod.CREDIT_CARD,
      status,
      transactionId,
    };

    return this.paymentRepo.create(paymentData);
  }

  async getPaymentsByBooking(bookingId: string): Promise<Payment[]> {
    const payment = await this.paymentRepo.findByBookingId(bookingId);
    return payment ? [payment] : [];
  }
}

export const paymentService = new PaymentService();
