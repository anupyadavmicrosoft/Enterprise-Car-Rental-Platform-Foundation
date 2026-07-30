import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/admin.service';
import { DashboardMetrics } from '../../types/admin';
import { bookingService } from '../../services/booking.service';
import { Booking } from '../../types/booking';
import { userRepository } from '../../repositories/user.repository';
import { User } from '../../types/user';
import {
  Car,
  CalendarCheck,
  TrendingUp,
  ShieldAlert,
  ArrowUpRight,
  Plus,
  Download,
  ChevronRight,
  Sparkles,
  Activity,
  Users,
} from 'lucide-react';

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
      <div className="space-y-6 animate-pulse p-1">
        <div className="h-28 bg-slate-100 rounded-2xl border border-slate-200/80" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-slate-100 rounded-2xl border border-slate-200/80" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Executive Command Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 text-white p-6 rounded-2xl shadow-sm border border-slate-800 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-400 font-mono text-[10px] font-bold uppercase tracking-wider rounded border border-emerald-500/30">
              OPERATIONS TELEMETRY
            </span>
            <span className="text-xs text-slate-400 font-mono">• North America Hub</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
            Fleet Command Center
            <Sparkles className="w-5 h-5 text-emerald-400" />
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Real-time business intelligence, revenue telemetry, active booking clearance, and customer verification pipelines.
          </p>
        </div>

        <div className="flex items-center gap-2.5 relative z-10 flex-wrap">
          <button
            onClick={() => onNavigate && onNavigate('admin-reservations')}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> New Reservation
          </button>
          <button
            onClick={() => onNavigate && onNavigate('admin-analytics')}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export Analytics
          </button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all group">
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Total Active Fleet</span>
            <div className="p-2.5 bg-slate-100 text-slate-900 rounded-xl group-hover:bg-slate-900 group-hover:text-white transition-colors">
              <Car className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-slate-900">{metrics?.totalVehicles}</div>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                {metrics?.availableVehicles} Ready
              </span>
              <span className="text-xs text-slate-500 font-medium">Available now</span>
            </div>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all group">
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Active Bookings</span>
            <div className="p-2.5 bg-blue-50 text-blue-700 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <CalendarCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-slate-900">{metrics?.activeReservations}</div>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="text-[10px] font-extrabold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                {metrics?.completedReservations} Completed
              </span>
              <span className="text-xs text-slate-500 font-medium">Lifetime total</span>
            </div>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all group">
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Monthly Revenue</span>
            <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-slate-900">
              ${metrics?.revenueThisMonth?.toLocaleString()}
            </div>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 flex items-center gap-0.5">
                <ArrowUpRight className="w-3 h-3" /> +18.4%
              </span>
              <span className="text-xs text-slate-500 font-medium">vs prior month</span>
            </div>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all group">
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Pending Verification</span>
            <div className="p-2.5 bg-amber-50 text-amber-700 rounded-xl group-hover:bg-amber-600 group-hover:text-white transition-colors">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-slate-900">{metrics?.pendingLicenseVerifications}</div>
            <div className="flex items-center gap-2 mt-1.5">
              <button
                onClick={() => onNavigate && onNavigate('admin-licenses')}
                className="text-[10px] font-extrabold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 hover:bg-amber-100 transition-colors cursor-pointer flex items-center gap-1"
              >
                Inspect Queue <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics & Telemetry Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Growth Bar Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
                Monthly Gross Rental Revenue
                <Activity className="w-4 h-4 text-emerald-600" />
              </h3>
              <p className="text-xs text-slate-500 font-medium">6-month revenue progression across North America hubs</p>
            </div>
            <span className="text-[11px] font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-xl border border-slate-200">
              YTD 2026
            </span>
          </div>

          <div className="h-48 flex items-end justify-between gap-3 pt-6 border-b border-slate-100">
            {[
              { month: 'Feb', value: 42, amount: '$38,200' },
              { month: 'Mar', value: 58, amount: '$52,100' },
              { month: 'Apr', value: 50, amount: '$45,800' },
              { month: 'May', value: 72, amount: '$68,400' },
              { month: 'Jun', value: 88, amount: '$85,000' },
              { month: 'Jul', value: 98, amount: '$96,250' },
            ].map((bar, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 group relative cursor-pointer">
                <div className="opacity-0 group-hover:opacity-100 absolute -top-9 bg-slate-900 text-white text-[10px] font-mono font-bold py-1 px-2.5 rounded-lg transition-all pointer-events-none whitespace-nowrap shadow-xl z-20">
                  {bar.amount}
                </div>
                <div
                  className="w-full bg-slate-900 group-hover:bg-emerald-500 rounded-t-xl transition-all duration-300"
                  style={{ height: `${bar.value}%` }}
                ></div>
                <span className="text-xs font-bold text-slate-500 group-hover:text-slate-900">{bar.month}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-1 font-medium">
            <span>Peak rental utilization recorded in July</span>
            <span className="font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              +24% YoY Surge
            </span>
          </div>
        </div>

        {/* Fleet Distribution Status */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-black text-slate-900 tracking-tight">Fleet Availability State</h3>
            <p className="text-xs text-slate-500 font-medium">Active distribution of vehicle readiness</p>

            <div className="space-y-4 mt-6">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-slate-700 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Available
                  </span>
                  <span className="text-emerald-700">72%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: '72%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-slate-700 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-600"></span> On Road (Rented)
                  </span>
                  <span className="text-blue-700">20%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-full rounded-full" style={{ width: '20%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-slate-700 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span> Maintenance / Audit
                  </span>
                  <span className="text-amber-700">8%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-full" style={{ width: '8%' }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 mt-6">
            <span className="text-xs font-bold text-slate-900 block">Rotation Efficiency Score</span>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
              98.2% uptime with zero critical turn-around delays.
            </p>
          </div>
        </div>
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Reservations Table */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-base font-black text-slate-900 tracking-tight">Recent Reservations</h3>
            <button
              onClick={() => onNavigate && onNavigate('admin-reservations')}
              className="text-xs font-bold text-slate-900 hover:text-emerald-600 transition-colors flex items-center gap-1 cursor-pointer"
            >
              Full Queue <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 text-slate-500 font-extrabold text-[10px] uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Ref #</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Amount</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {recentBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-slate-900">{b.bookingNumber}</td>
                    <td className="py-3 px-3 text-slate-700 font-bold">
                      {b.user?.profile ? `${b.user.profile.firstName} ${b.user.profile.lastName}` : b.userId}
                    </td>
                    <td className="py-3 px-3 font-black text-slate-900">${b.totalAmount}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          b.status === 'CONFIRMED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : b.status === 'PENDING'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-slate-100 text-slate-700'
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

        {/* Latest Customer Registrations */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-base font-black text-slate-900 tracking-tight">Customer Registrations</h3>
            <button
              onClick={() => onNavigate && onNavigate('admin-customers')}
              className="text-xs font-bold text-slate-900 hover:text-emerald-600 transition-colors flex items-center gap-1 cursor-pointer"
            >
              Directory <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 text-slate-500 font-extrabold text-[10px] uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Email</th>
                  <th className="py-2.5 px-3">License State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {recentCustomers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 font-extrabold text-slate-900">
                      {c.profile ? `${c.profile.firstName} ${c.profile.lastName}` : 'Driver'}
                    </td>
                    <td className="py-3 px-3 text-slate-500 font-mono truncate max-w-[150px]">{c.email}</td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {c.profile?.licenseNo ? 'Uploaded' : 'Pending'}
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
