import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/admin.service';
import { DashboardMetrics } from '../../types/admin';
import { bookingService } from '../../services/booking.service';
import { Booking } from '../../types/booking';
import { userRepository } from '../../repositories/user.repository';
import { User } from '../../types/user';

export const AdminDashboardPage: React.FC<{ onNavigate?: (s: string) => void }> = ({ onNavigate }) => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [recentCustomers, setRecentCustomers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const m = await adminService.getDashboardMetrics();
        setMetrics(m);

        const b = await bookingService.listBookings({ limit: 5 });
        setRecentBookings(b.bookings);

        const c = await userRepository.searchCustomers({ limit: 5 });
        setRecentCustomers(c.users);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Executive Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 text-white p-6 rounded-2xl shadow-xl">
        <div>
          <span className="text-xs font-black uppercase tracking-widest text-blue-400">Executive Overview</span>
          <h1 className="text-2xl font-black tracking-tight mt-1">Car Rental Fleet Command Center</h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time business performance, revenue telemetry, and fleet utilization metrics.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate && onNavigate('admin-reservations')}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer"
          >
            + New Reservation
          </button>
          <button
            onClick={() => onNavigate && onNavigate('admin-analytics')}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 transition-all cursor-pointer"
          >
            Export Analytics
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Fleet</span>
            <span className="p-2 bg-blue-50 text-blue-600 rounded-xl text-lg">🚗</span>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-slate-900">{metrics?.totalVehicles}</span>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                {metrics?.availableVehicles} Ready
              </span>
              <span className="text-xs text-slate-400">Available to rent</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Bookings</span>
            <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl text-lg">📅</span>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-slate-900">{metrics?.activeReservations}</span>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                {metrics?.completedReservations} Completed
              </span>
              <span className="text-xs text-slate-400">Total lifetime</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Monthly Revenue</span>
            <span className="p-2 bg-emerald-50 text-emerald-600 rounded-xl text-lg">💳</span>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-slate-900">
              ${metrics?.revenueThisMonth.toLocaleString()}
            </span>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                +18.4%
              </span>
              <span className="text-xs text-slate-400">vs last month</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending Licenses</span>
            <span className="p-2 bg-amber-50 text-amber-600 rounded-xl text-lg">🪪</span>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-slate-900">{metrics?.pendingLicenseVerifications}</span>
            <div className="flex items-center gap-2 mt-1">
              <button
                onClick={() => onNavigate && onNavigate('admin-licenses')}
                className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md hover:underline cursor-pointer"
              >
                Action Required →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Telemetry Charts Mockup */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Monthly Fleet Revenue Trend</h3>
              <p className="text-xs text-slate-500">Gross rental revenue over past 6 months</p>
            </div>
            <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-lg">2026 YTD</span>
          </div>
          
          {/* Simulated CSS Chart */}
          <div className="h-48 flex items-end justify-between gap-3 pt-6 border-b border-slate-100">
            {[
              { month: 'Feb', value: 38, amount: '$38,200' },
              { month: 'Mar', value: 52, amount: '$52,100' },
              { month: 'Apr', value: 45, amount: '$45,800' },
              { month: 'May', value: 68, amount: '$68,400' },
              { month: 'Jun', value: 85, amount: '$85,000' },
              { month: 'Jul', value: 96, amount: '$96,250' },
            ].map((bar, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 group relative">
                <div className="opacity-0 group-hover:opacity-100 absolute -top-8 bg-slate-900 text-white text-[10px] font-bold py-1 px-2 rounded transition-all pointer-events-none whitespace-nowrap shadow-lg">
                  {bar.amount}
                </div>
                <div
                  className="w-full bg-blue-600/90 group-hover:bg-blue-500 rounded-t-xl transition-all"
                  style={{ height: `${bar.value}%` }}
                ></div>
                <span className="text-xs font-bold text-slate-500">{bar.month}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 pt-4">
            <span>Peak performance in July (Summer VIP Travel Season)</span>
            <span className="font-bold text-emerald-600">+24% YoY Growth</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Fleet Status Distribution</h3>
            <p className="text-xs text-slate-500">Current state of vehicles in system</p>
            
            <div className="space-y-3 mt-6">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-slate-700">Available for Booking</span>
                  <span className="text-emerald-600">72%</span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: '72%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-slate-700">Currently Rented</span>
                  <span className="text-blue-600">20%</span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-full rounded-full" style={{ width: '20%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-slate-700">Maintenance / Inspection</span>
                  <span className="text-amber-600">8%</span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-full" style={{ width: '8%' }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 mt-6">
            <span className="text-xs font-bold text-slate-700 block">System Utilization Score</span>
            <p className="text-xs text-slate-500 mt-0.5">High efficiency fleet rotation with minimal downtime.</p>
          </div>
        </div>
      </div>

      {/* Tables Row: Recent Bookings & Latest Customers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Bookings */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-base font-bold text-slate-900">Recent Reservations</h3>
            <button
              onClick={() => onNavigate && onNavigate('admin-reservations')}
              className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
            >
              View All →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-black tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Booking #</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Total</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-3 font-bold text-slate-900">{b.bookingNumber}</td>
                    <td className="py-3 px-3 text-slate-600">
                      {b.user?.profile ? `${b.user.profile.firstName} ${b.user.profile.lastName}` : b.userId}
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-900">${b.totalAmount}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                          b.status === 'CONFIRMED'
                            ? 'bg-emerald-50 text-emerald-700'
                            : b.status === 'IN_PROGRESS'
                            ? 'bg-blue-50 text-blue-700'
                            : b.status === 'PENDING'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Latest Customers */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-base font-bold text-slate-900">Latest Customer Registrations</h3>
            <button
              onClick={() => onNavigate && onNavigate('admin-customers')}
              className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
            >
              Customer Directory →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-black tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Name</th>
                  <th className="py-2.5 px-3">Email</th>
                  <th className="py-2.5 px-3">License</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentCustomers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-3 font-bold text-slate-900">
                      {c.profile ? `${c.profile.firstName} ${c.profile.lastName}` : 'N/A'}
                    </td>
                    <td className="py-3 px-3 text-slate-600 truncate max-w-[150px]">{c.email}</td>
                    <td className="py-3 px-3 text-slate-600">{c.profile?.licenseNo || 'Not Uploaded'}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                          c.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
