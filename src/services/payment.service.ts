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
}

export const paymentService = new PaymentService();
