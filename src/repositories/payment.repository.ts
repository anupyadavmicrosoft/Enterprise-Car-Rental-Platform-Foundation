import { BaseRepository, IBaseRepository } from './base.repository';
import { Payment } from '../types/payment';
import { db } from '../database/prisma';

export interface IPaymentRepository extends IBaseRepository<Payment> {
  findByBookingId(bookingId: string): Promise<Payment | null>;
}

export class PaymentRepository extends BaseRepository<Payment> implements IPaymentRepository {
  async findById(id: string): Promise<Payment | null> {
    const raw = await db.payment.findUnique();
    return raw as unknown as Payment | null;
  }

  async findByBookingId(bookingId: string): Promise<Payment | null> {
    const raw = await db.payment.findUnique();
    return raw as unknown as Payment | null;
  }

  async findMany(): Promise<Payment[]> {
    return [];
  }

  async create(data: Omit<Payment, 'id' | 'createdAt' | 'updatedAt'>): Promise<Payment> {
    const created = await db.payment.create(data);
    return created as unknown as Payment;
  }

  async update(id: string, data: Partial<Payment>): Promise<Payment> {
    const updated = await db.payment.update(data);
    return updated as unknown as Payment;
  }

  async delete(id: string): Promise<boolean> {
    return true;
  }
}

export const paymentRepository = new PaymentRepository();
