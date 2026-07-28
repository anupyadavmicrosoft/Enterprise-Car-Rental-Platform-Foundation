import React, { useState } from 'react';

interface PaymentRecord {
  id: string;
  transactionRef: string;
  bookingNumber: string;
  customerName: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  status: 'SETTLED' | 'PENDING' | 'REFUNDED' | 'FAILED';
  createdAt: string;
}

const MOCK_PAYMENTS: PaymentRecord[] = [
  {
    id: 'pay-901',
    transactionRef: 'TXN-998201-US',
    bookingNumber: 'BK-892101',
    customerName: 'Alexander Wright',
    amount: 3106.5,
    currency: 'USD',
    paymentMethod: 'Visa Ending in 4242 (Stripe Encrypted)',
    status: 'SETTLED',
    createdAt: '2026-07-20T14:31:00Z',
  },
  {
    id: 'pay-902',
    transactionRef: 'TXN-998202-US',
    bookingNumber: 'BK-892102',
    customerName: 'Victoria Beckett',
    amount: 6322.0,
    currency: 'USD',
    paymentMethod: 'American Express Centurion (Stripe)',
    status: 'SETTLED',
    createdAt: '2026-07-18T10:16:00Z',
  },
  {
    id: 'pay-903',
    transactionRef: 'TXN-998203-US',
    bookingNumber: 'BK-892103',
    customerName: 'Marcus Vance',
    amount: 2616.0,
    currency: 'USD',
    paymentMethod: 'MasterCard World Elite',
    status: 'PENDING',
    createdAt: '2026-07-27T16:01:00Z',
  },
  {
    id: 'pay-904',
    transactionRef: 'TXN-998190-US',
    bookingNumber: 'BK-892090',
    customerName: 'Sophia Chen',
    amount: 1450.0,
    currency: 'USD',
    paymentMethod: 'Apple Pay / Digital Wallet',
    status: 'REFUNDED',
    createdAt: '2026-06-15T09:30:00Z',
  },
];

export const AdminPaymentsPage: React.FC = () => {
  const [payments, setPayments] = useState<PaymentRecord[]>(MOCK_PAYMENTS);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [search, setSearch] = useState('');

  const handleRefund = (id: string) => {
    if (confirm('Are you sure you want to issue a full gateway refund for this transaction?')) {
      setPayments((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status: 'REFUNDED' } : p))
      );
    }
  };

  const filtered = payments.filter((p) => {
    if (filterStatus !== 'ALL' && p.status !== filterStatus) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        p.transactionRef.toLowerCase().includes(q) ||
        p.bookingNumber.toLowerCase().includes(q) ||
        p.customerName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <span className="text-xs font-black uppercase tracking-widest text-blue-600">Financial Management</span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-0.5">Payment Ledger & Receipts</h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time gateway settlements, chargebacks, Stripe webhooks logs, and security deposit holds.
          </p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        <input
          type="text"
          placeholder="Search TXN #, booking, customer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-80 text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5"
        />

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 font-bold text-slate-700"
        >
          <option value="ALL">All Payment States</option>
          <option value="SETTLED">Settled</option>
          <option value="PENDING">Pending Hold</option>
          <option value="REFUNDED">Refunded</option>
          <option value="FAILED">Failed</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-black tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Transaction Ref</th>
                <th className="py-3 px-4">Booking</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/80">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{p.transactionRef}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-800">{p.bookingNumber}</td>
                  <td className="py-3.5 px-4 font-medium text-slate-700">{p.customerName}</td>
                  <td className="py-3.5 px-4 text-slate-500 text-[11px]">{p.paymentMethod}</td>
                  <td className="py-3.5 px-4 font-black text-slate-900">${p.amount.toLocaleString()}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-lg font-black text-[10px] uppercase ${
                        p.status === 'SETTLED'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : p.status === 'PENDING'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {p.status === 'SETTLED' && (
                      <button
                        onClick={() => handleRefund(p.id)}
                        className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg cursor-pointer"
                      >
                        Issue Refund
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
