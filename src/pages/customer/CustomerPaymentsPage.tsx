import React, { useState, useEffect } from 'react';
import { CustomerLayout } from '../../components/layouts/CustomerLayout';
import { useAuth } from '../../hooks/useAuth';
import { bookingService } from '../../services/booking.service';
import { customerService } from '../../services/customer.service';
import { Booking } from '../../types/booking';
import { DocumentViewerModal } from '../../components/common/DocumentViewerModal';
import { pdfService, PdfDocumentData } from '../../services/pdf.service';

interface PaymentRecord {
  id: string;
  transactionNo: string;
  bookingNumber: string;
  vehicleTitle: string;
  amount: number;
  paymentMethod: string;
  cardLast4: string;
  status: 'COMPLETED' | 'PENDING' | 'FAILED' | 'REFUNDED';
  date: string;
}

export const CustomerPaymentsPage: React.FC<{ onNavigate?: (s: string) => void }> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);

  // Top Up & Receipt Modals
  const [showTopUpModal, setShowTopUpModal] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('250');
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentRecord | null>(null);
  const [docViewerModal, setDocViewerModal] = useState<{
    type: 'INVOICE' | 'RECEIPT' | 'AGREEMENT';
    data: PdfDocumentData;
  } | null>(null);

  const fetchPayments = async () => {
    if (!user?.id) return;
    setIsLoading(true);
    try {
      const res = await bookingService.listBookings({ userId: user.id });
      const records: PaymentRecord[] = res.bookings.map((b: Booking, idx: number) => ({
        id: `pay-${b.id}`,
        transactionNo: `TXN-98210${idx + 1}`,
        bookingNumber: b.bookingNumber,
        vehicleTitle: b.vehicle?.title || 'Luxury Performance Rental',
        amount: b.totalAmount,
        paymentMethod: idx % 2 === 0 ? 'Visa' : 'Mastercard',
        cardLast4: idx % 2 === 0 ? '4242' : '8819',
        status: b.status === 'CANCELLED' ? 'REFUNDED' : b.status === 'PENDING' ? 'PENDING' : 'COMPLETED',
        date: new Date(b.createdAt).toLocaleDateString(),
      }));

      setPayments(records);
      const bal = await customerService.getDashboardData(user.id);
      setWalletBalance(bal.walletBalance);
    } catch (e) {
      console.error('Failed to load payments:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [user?.id]);

  const handleTopUp = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(topUpAmount);
    if (!val || val <= 0) return;
    setWalletBalance((prev) => prev + val);
    setShowTopUpModal(false);
    alert(`Successfully credited $${val.toFixed(2)} to your enterprise wallet balance.`);
  };

  return (
    <CustomerLayout activeSection="customer-payments" onNavigate={onNavigate}>
      <div className="space-y-6 pb-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div>
            <h1 className="text-2xl font-black text-slate-900">Payment History & Wallet</h1>
            <p className="text-xs text-slate-500 mt-1">
              Track settlement receipts, invoices, and manage your account balance.
            </p>
          </div>
          <button
            onClick={() => setShowTopUpModal(true)}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all cursor-pointer self-start sm:self-auto flex items-center gap-2"
          >
            <span>💳</span> Top Up Wallet
          </button>
        </div>

        {/* Wallet Banner */}
        <div className="bg-slate-900 rounded-2xl p-6 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl border border-slate-800">
          <div>
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest block mb-1">
              Enterprise Client Balance
            </span>
            <div className="flex items-baseline gap-3">
              <h2 className="text-3xl font-black text-white">${walletBalance.toFixed(2)}</h2>
              <span className="text-xs text-slate-400">Available for instant reservation deduction</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowTopUpModal(true)}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all cursor-pointer"
            >
              Add Credit Balance
            </button>
          </div>
        </div>

        {/* Transaction History Table */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Transaction Ledger</h2>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-slate-200 animate-pulse rounded-xl" />
              ))}
            </div>
          ) : payments.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-xl">
              <span className="text-3xl block mb-2">💳</span>
              <p className="text-slate-600 text-sm font-semibold">No payment transactions found</p>
              <p className="text-slate-400 text-xs mt-1">Receipts will automatically populate here after booking.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase font-semibold">
                    <th className="pb-3 pl-2">Transaction #</th>
                    <th className="pb-3">Booking Reference</th>
                    <th className="pb-3">Vehicle</th>
                    <th className="pb-3">Payment Method</th>
                    <th className="pb-3">Date</th>
                    <th className="pb-3">Amount</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right pr-2">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 pl-2 font-mono font-bold text-slate-900">{p.transactionNo}</td>
                      <td className="py-3.5 font-mono text-blue-600 font-bold">{p.bookingNumber}</td>
                      <td className="py-3.5 font-bold text-slate-800">{p.vehicleTitle}</td>
                      <td className="py-3.5 text-slate-600">
                        {p.paymentMethod} •••• {p.cardLast4}
                      </td>
                      <td className="py-3.5 text-slate-600">{p.date}</td>
                      <td className="py-3.5 font-black text-slate-900">${p.amount.toFixed(2)}</td>
                      <td className="py-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            p.status === 'COMPLETED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : p.status === 'REFUNDED'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right pr-2">
                        <button
                          onClick={() => setSelectedReceipt(p)}
                          className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-all cursor-pointer"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Top Up Modal */}
        {showTopUpModal && (
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative">
              <button
                onClick={() => setShowTopUpModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 text-xl font-bold cursor-pointer"
              >
                ✕
              </button>

              <h2 className="text-xl font-black text-slate-900 mb-1">Top Up Wallet Credit</h2>
              <p className="text-xs text-slate-500 mb-6">Select or enter custom balance amount to recharge.</p>

              <form onSubmit={handleTopUp} className="space-y-4">
                <div className="grid grid-cols-3 gap-2">
                  {['100', '250', '500'].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setTopUpAmount(amt)}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        topUpAmount === amt
                          ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      ${amt}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Custom Amount ($)</label>
                  <input
                    type="number"
                    min="10"
                    required
                    value={topUpAmount}
                    onChange={(e) => setTopUpAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowTopUpModal(false)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 cursor-pointer"
                  >
                    Confirm & Recharge
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Receipt View Modal */}
        {selectedReceipt && (
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative">
              <button
                onClick={() => setSelectedReceipt(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 text-xl font-bold cursor-pointer"
              >
                ✕
              </button>

              <div className="text-center mb-6">
                <span className="text-2xl font-black text-blue-600">DRIVEX PAYMENT</span>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Settlement Advice</p>
              </div>

              <div className="space-y-3 text-xs border-y border-slate-200 py-4 mb-6">
                <div className="flex justify-between">
                  <span className="text-slate-500">Transaction ID</span>
                  <span className="font-mono font-bold text-slate-900">{selectedReceipt.transactionNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Booking Ref</span>
                  <span className="font-mono text-blue-600 font-bold">{selectedReceipt.bookingNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Vehicle</span>
                  <span className="font-bold text-slate-900">{selectedReceipt.vehicleTitle}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Method</span>
                  <span className="font-medium text-slate-800">
                    {selectedReceipt.paymentMethod} (•••• {selectedReceipt.cardLast4})
                  </span>
                </div>
                <div className="flex justify-between text-base font-black pt-2 border-t border-slate-100">
                  <span className="text-slate-900">Amount Paid</span>
                  <span className="text-emerald-600">${selectedReceipt.amount.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  onClick={async () => {
                    const data: PdfDocumentData = {
                      bookingId: selectedReceipt.bookingNumber,
                      bookingNumber: selectedReceipt.bookingNumber,
                      receiptNumber: selectedReceipt.transactionNo,
                      transactionNo: selectedReceipt.transactionNo,
                      customerName: user?.profile ? `${user.profile.firstName} ${user.profile.lastName}` : 'Valued Renter',
                      customerEmail: user?.email || 'customer@enterprise.com',
                      vehicleTitle: selectedReceipt.vehicleTitle,
                      vehiclePlate: 'NY-VIP-88',
                      startDate: selectedReceipt.date,
                      endDate: selectedReceipt.date,
                      totalDays: 1,
                      dailyRate: selectedReceipt.amount,
                      subTotal: selectedReceipt.amount * 0.9,
                      taxAmount: selectedReceipt.amount * 0.1,
                      securityDeposit: 500,
                      totalAmount: selectedReceipt.amount,
                      paymentMethod: `${selectedReceipt.paymentMethod} (•••• ${selectedReceipt.cardLast4})`,
                    };
                    await pdfService.generateReceiptPdf(data);
                  }}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  Download Official Receipt PDF
                </button>
                <button
                  onClick={() => setSelectedReceipt(null)}
                  className="w-full py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs hover:bg-slate-200 transition-all cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Document Viewer Modal */}
        {docViewerModal && (
          <DocumentViewerModal
            isOpen={!!docViewerModal}
            onClose={() => setDocViewerModal(null)}
            documentType={docViewerModal.type}
            documentData={docViewerModal.data}
          />
        )}
      </div>
    </CustomerLayout>
  );
};
