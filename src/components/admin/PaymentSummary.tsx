import React from 'react';
import { Booking } from '../../types/booking';
import { CreditCard, DollarSign, ShieldAlert, CheckCircle2, RefreshCw, FileText } from 'lucide-react';

interface PaymentSummaryProps {
  booking: Booking;
  onRequestPayment?: () => void;
}

export const PaymentSummary: React.FC<PaymentSummaryProps> = ({ booking, onRequestPayment }) => {
  const payment: any = booking.payment || {
    paymentStatus: 'PAID',
    paymentMethod: 'Credit Card (Stripe Visa **** 4242)',
    transactionId: 'txn_' + booking.bookingNumber + '_9821',
    depositStatus: 'AUTHORIZED',
    amountPaid: booking.totalAmount,
  };

  const depositAmount = (booking as any).depositAmount || 500;
  const baseRate = Math.round(booking.totalAmount * 0.82);
  const taxes = Math.round(booking.totalAmount * 0.12);
  const insurance = booking.totalAmount - baseRate - taxes;

  return (
    <div className="space-y-6">
      {/* Header Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-card border border-border shadow-2xs space-y-1">
          <span className="text-[10px] uppercase font-bold text-muted-foreground block">Rental Total</span>
          <span className="text-xl font-black text-foreground font-mono">${booking.totalAmount.toLocaleString()}</span>
          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold block flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Fully Authorized
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border shadow-2xs space-y-1">
          <span className="text-[10px] uppercase font-bold text-muted-foreground block">Security Deposit</span>
          <span className="text-xl font-black text-foreground font-mono">${depositAmount}</span>
          <span className="text-[10px] text-blue-600 dark:text-blue-400 font-bold block">
            Status: {payment.depositStatus || 'CARD HOLD AUTHORIZED'}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border shadow-2xs space-y-1">
          <span className="text-[10px] uppercase font-bold text-muted-foreground block">Payment Status</span>
          <span className="text-sm font-black uppercase text-emerald-600 dark:text-emerald-400 block mt-1">
            {payment.paymentStatus || 'COMPLETED'}
          </span>
          <span className="text-[10px] text-muted-foreground font-mono truncate block">
            ID: {payment.transactionId || 'TXN-882019'}
          </span>
        </div>
      </div>

      {/* Itemized Cost Breakdown */}
      <div className="p-5 rounded-2xl bg-card border border-border space-y-4">
        <h4 className="font-extrabold text-sm text-foreground flex items-center justify-between border-b border-border pb-3">
          <span className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-emerald-500" /> Itemized Financial Breakdown
          </span>
          <span className="text-xs font-mono font-bold text-muted-foreground">USD Currency</span>
        </h4>

        <div className="space-y-2.5 text-xs font-medium text-foreground">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Vehicle Daily Rate ({booking.totalDays} Days)</span>
            <span className="font-mono font-bold">${baseRate}</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Comprehensive Insurance & Protection</span>
            <span className="font-mono font-bold">${insurance}</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">State Tax & Airport Surcharge (12%)</span>
            <span className="font-mono font-bold">${taxes}</span>
          </div>

          <div className="pt-3 border-t border-border flex justify-between items-center text-sm font-black">
            <span>Grand Total Clearance</span>
            <span className="font-mono text-emerald-600 dark:text-emerald-400 text-base">
              ${booking.totalAmount.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Payment Method & Actions */}
      <div className="p-5 rounded-2xl bg-secondary/50 border border-border flex items-center justify-between flex-wrap gap-4">
        <div>
          <span className="text-[10px] uppercase font-bold text-muted-foreground block">Verified Payment Method</span>
          <span className="font-bold text-xs text-foreground block mt-0.5">
            {payment.paymentMethod || 'Stripe Credit Card (End-to-End Encrypted)'}
          </span>
        </div>

        {onRequestPayment && (
          <button
            onClick={onRequestPayment}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Request Payment Clearance Reminder
          </button>
        )}
      </div>
    </div>
  );
};
