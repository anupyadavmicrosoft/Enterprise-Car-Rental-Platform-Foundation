import { SYSTEM_CONFIG } from '../constants/config-constants';
import { BookingPricingSummary } from '../types/booking';

export function calculateRentalDays(startDateInput: Date | string, endDateInput: Date | string): number {
  const start = new Date(startDateInput);
  const end = new Date(endDateInput);

  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays > 0 ? diffDays : 1;
}

export function calculatePricingSummary(dailyRate: number, totalDays: number): BookingPricingSummary {
  const subTotal = dailyRate * totalDays;
  const taxAmount = (subTotal * SYSTEM_CONFIG.TAX_RATE_PERCENTAGE) / 100;
  const insuranceAmount = totalDays * 15; // $15/day standard vehicle collision damage waiver
  const totalAmount = subTotal + taxAmount + insuranceAmount;

  return {
    dailyRate,
    totalDays,
    subTotal,
    taxAmount,
    insuranceAmount,
    totalAmount,
  };
}

export function formatDateString(dateInput: Date | string): string {
  const d = new Date(dateInput);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
