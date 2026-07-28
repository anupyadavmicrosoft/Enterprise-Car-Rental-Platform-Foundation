import React, { useState, useEffect } from 'react';
import { CustomerLayout } from '../../components/layouts/CustomerLayout';
import { useAuth } from '../../hooks/useAuth';
import { customerService } from '../../services/customer.service';
import { CustomerDashboardMetrics } from '../../types/customer';

export const CustomerDashboardPage: React.FC<{ onNavigate?: (s: string) => void }> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<CustomerDashboardMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      setIsLoading(true);
      customerService
        .getDashboardData(user.id)
        .then((data) => setMetrics(data))
        .catch((err) => console.error('Error loading customer metrics:', err))
        .finally(() => setIsLoading(false));
    }
  }, [user?.id]);

  const firstName = user?.profile?.firstName || user?.email?.split('@')[0] || 'Valued Client';

  return (
    <CustomerLayout activeSection="customer-dashboard" onNavigate={onNavigate}>
      <div className="space-y-8 pb-12">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-semibold mb-3">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Customer Portal & Account Center
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Welcome back, {firstName} 👋
              </h1>
              <p className="text-slate-300 text-sm mt-1 max-w-xl">
                Manage your luxury vehicle rentals, review active agreements, monitor payments, and explore top fleet releases.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => onNavigate?.('customer-catalog')}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-lg shadow-blue-600/30 transition-all cursor-pointer flex items-center gap-2"
              >
                <span>🚗</span> Reserve Vehicle
              </button>
              <button
                onClick={() => onNavigate?.('customer-reservations')}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-sm transition-all cursor-pointer flex items-center gap-2"
              >
                <span>📑</span> My Reservations
              </button>
            </div>
          </div>
        </div>

        {/* Action Needed Alerts */}
        {metrics?.pendingTasks && (metrics.pendingTasks.pendingLicense || metrics.pendingTasks.pendingSignature || metrics.pendingTasks.pendingPayment) && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-5 text-amber-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="text-2xl">⚠️</span>
              <div>
                <h3 className="font-bold text-sm text-amber-950">Pending Action Required</h3>
                <p className="text-xs text-amber-800/90 mt-0.5">
                  {metrics.pendingTasks.pendingLicense && '• Upload your valid Driver License to complete account verification. '}
                  {metrics.pendingTasks.pendingSignature && '• You have pending Rental Agreements awaiting your electronic signature. '}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {metrics.pendingTasks.pendingLicense && (
                <button
                  onClick={() => onNavigate?.('customer-documents')}
                  className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all cursor-pointer"
                >
                  Verify License
                </button>
              )}
              {metrics.pendingTasks.pendingSignature && (
                <button
                  onClick={() => onNavigate?.('customer-agreements')}
                  className="px-3.5 py-1.5 rounded-lg bg-amber-900 hover:bg-amber-950 text-white text-xs font-bold transition-all cursor-pointer"
                >
                  Sign Agreements
                </button>
              )}
            </div>
          </div>
        )}

        {/* Main Stat Cards */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 bg-slate-200 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Upcoming Trips</p>
                <h3 className="text-2xl font-black text-slate-900 mt-1">{metrics?.upcomingCount || 0}</h3>
                <p className="text-[11px] text-blue-600 font-medium mt-1">Confirmed & Pending</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl font-bold">
                📅
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Rentals</p>
                <h3 className="text-2xl font-black text-emerald-600 mt-1">{metrics?.activeCount || 0}</h3>
                <p className="text-[11px] text-emerald-600 font-medium mt-1">Currently On the Road</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl font-bold">
                🔑
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Completed Trips</p>
                <h3 className="text-2xl font-black text-slate-900 mt-1">{metrics?.completedCount || 0}</h3>
                <p className="text-[11px] text-slate-500 font-medium mt-1">
                  {metrics?.cancelledCount ? `${metrics.cancelledCount} Cancelled` : 'Past Journeys'}
                </p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-xl font-bold">
                🏁
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Investment</p>
                <h3 className="text-2xl font-black text-slate-900 mt-1">
                  ${metrics?.totalSpent?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
                </h3>
                <p className="text-[11px] text-purple-600 font-medium mt-1">Lifetime Rental Spend</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center text-xl font-bold">
                💳
              </div>
            </div>
          </div>
        )}

        {/* Wallet & Quick Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Wallet & Rewards */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Wallet & Privileges</span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                VIP Tier Status
              </span>
            </div>
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-slate-900 text-white flex justify-between items-center">
                <div>
                  <p className="text-[11px] text-slate-400 uppercase font-semibold">Account Wallet Balance</p>
                  <p className="text-xl font-extrabold text-emerald-400 mt-0.5">
                    ${metrics?.walletBalance?.toFixed(2) || '0.00'}
                  </p>
                </div>
                <button
                  onClick={() => onNavigate?.('customer-payments')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs transition-all cursor-pointer"
                >
                  + Add Credit
                </button>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center">
                <div>
                  <p className="text-[11px] text-slate-500 uppercase font-semibold">Loyalty Reward Points</p>
                  <p className="text-lg font-bold text-amber-600 mt-0.5">{metrics?.rewardPoints || 0} pts</p>
                </div>
                <span className="text-xs text-slate-500 font-medium">Redeemable on next booking</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Quick Client Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => onNavigate?.('customer-catalog')}
                className="p-3.5 rounded-xl bg-slate-50 hover:bg-blue-50 hover:border-blue-200 border border-slate-200 text-left transition-all group cursor-pointer"
              >
                <span className="text-2xl block mb-1">🚘</span>
                <p className="font-bold text-xs text-slate-900 group-hover:text-blue-600">Browse Catalog</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Explore luxury vehicles</p>
              </button>

              <button
                onClick={() => onNavigate?.('customer-documents')}
                className="p-3.5 rounded-xl bg-slate-50 hover:bg-blue-50 hover:border-blue-200 border border-slate-200 text-left transition-all group cursor-pointer"
              >
                <span className="text-2xl block mb-1">📂</span>
                <p className="font-bold text-xs text-slate-900 group-hover:text-blue-600">My Documents</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Manage IDs & License</p>
              </button>

              <button
                onClick={() => onNavigate?.('customer-agreements')}
                className="p-3.5 rounded-xl bg-slate-50 hover:bg-blue-50 hover:border-blue-200 border border-slate-200 text-left transition-all group cursor-pointer"
              >
                <span className="text-2xl block mb-1">📄</span>
                <p className="font-bold text-xs text-slate-900 group-hover:text-blue-600">Agreements</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Sign rental contracts</p>
              </button>

              <button
                onClick={() => onNavigate?.('customer-wishlist')}
                className="p-3.5 rounded-xl bg-slate-50 hover:bg-blue-50 hover:border-blue-200 border border-slate-200 text-left transition-all group cursor-pointer"
              >
                <span className="text-2xl block mb-1">❤️</span>
                <p className="font-bold text-xs text-slate-900 group-hover:text-blue-600">Saved Wishlist</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Saved dream cars</p>
              </button>
            </div>
          </div>

          {/* Favorite Vehicle */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Favorite Model</span>
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 text-white relative overflow-hidden">
                <span className="text-3xl block mb-2">🏎️</span>
                <h4 className="font-bold text-base">{metrics?.favoriteVehicleTitle || 'Porsche 911 GT3 RS'}</h4>
                <p className="text-xs text-slate-300 mt-1">Most frequently reserved luxury performance vehicle.</p>
                <button
                  onClick={() => onNavigate?.('customer-catalog')}
                  className="mt-4 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all cursor-pointer"
                >
                  Book Again →
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Reservations */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Recent Reservations</h2>
              <p className="text-xs text-slate-500 mt-0.5">Your latest booking records and trip statuses.</p>
            </div>
            <button
              onClick={() => onNavigate?.('customer-reservations')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors cursor-pointer"
            >
              View All Reservations →
            </button>
          </div>

          {!metrics?.recentBookings || metrics.recentBookings.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-xl">
              <span className="text-3xl block mb-2">📑</span>
              <p className="text-slate-600 text-sm font-semibold">No reservations found yet</p>
              <p className="text-slate-400 text-xs mt-1">Start by browsing our luxury fleet catalog.</p>
              <button
                onClick={() => onNavigate?.('customer-catalog')}
                className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 transition-all"
              >
                Browse Fleet
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase font-semibold">
                    <th className="pb-3 pl-2">Booking #</th>
                    <th className="pb-3">Vehicle</th>
                    <th className="pb-3">Rental Dates</th>
                    <th className="pb-3">Pickup Location</th>
                    <th className="pb-3">Total</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right pr-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {metrics.recentBookings.map((bk) => (
                    <tr key={bk.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 pl-2 font-mono font-bold text-slate-900">{bk.bookingNumber}</td>
                      <td className="py-3.5 font-bold text-slate-800">
                        {bk.vehicle?.title || 'Luxury Performance Model'}
                      </td>
                      <td className="py-3.5 text-slate-600">
                        {new Date(bk.startDate).toLocaleDateString()} - {new Date(bk.endDate).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 text-slate-600 truncate max-w-[180px]">{bk.pickupLocation}</td>
                      <td className="py-3.5 font-bold text-slate-900">${bk.totalAmount?.toFixed(2)}</td>
                      <td className="py-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                            bk.status === 'CONFIRMED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : bk.status === 'IN_PROGRESS'
                              ? 'bg-blue-100 text-blue-800 animate-pulse'
                              : bk.status === 'COMPLETED'
                              ? 'bg-slate-100 text-slate-700'
                              : bk.status === 'PENDING'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {bk.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right pr-2">
                        <button
                          onClick={() => onNavigate?.('customer-reservations')}
                          className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold transition-all cursor-pointer"
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </CustomerLayout>
  );
};
