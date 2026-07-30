import React, { useState, useEffect } from 'react';
import { CustomerLayout } from '../../components/layouts/CustomerLayout';
import { useAuth } from '../../hooks/useAuth';
import { customerService } from '../../services/customer.service';
import { CustomerDashboardMetrics } from '../../types/customer';
import {
  Car,
  CalendarCheck,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  ChevronRight,
} from 'lucide-react';

export const CustomerDashboardPage: React.FC<{ onNavigate?: (s: string) => void }> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<CustomerDashboardMetrics | null>(null);

  useEffect(() => {
    if (user?.id) {
      customerService
        .getDashboardData(user.id)
        .then((data) => setMetrics(data))
        .catch((err) => console.error('Error loading customer metrics:', err));
    }
  }, [user?.id]);

  const firstName = user?.profile?.firstName || user?.email?.split('@')[0] || 'Valued Client';

  return (
    <CustomerLayout activeSection="customer-dashboard" onNavigate={onNavigate}>
      <div className="space-y-6 animate-fadeIn pb-12">
        {/* Welcome Banner */}
        <div className="bg-zinc-950 dark:bg-zinc-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl border border-zinc-800 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider mb-3">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                CUSTOMER HUB & VIP ACCOUNT
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2">
                Welcome back, {firstName} <Sparkles className="w-5 h-5 text-emerald-400" />
              </h1>
              <p className="text-zinc-400 text-xs sm:text-sm mt-1 max-w-xl font-medium leading-relaxed">
                Manage your luxury vehicle rentals, review agreements, track live bookings, and discover top fleet additions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => onNavigate?.('customer-catalog')}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs shadow-lg transition-all cursor-pointer flex items-center gap-2"
              >
                <Car className="w-4 h-4" /> Reserve Vehicle
              </button>
              <button
                onClick={() => onNavigate?.('customer-reservations')}
                className="px-5 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-800 hover:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-200 border border-zinc-700 font-bold text-xs transition-all cursor-pointer flex items-center gap-2"
              >
                <CalendarCheck className="w-4 h-4" /> My Bookings
              </button>
            </div>
          </div>
        </div>

        {/* Action Required Alert */}
        {metrics?.pendingTasks &&
          (metrics.pendingTasks.pendingLicense ||
            metrics.pendingTasks.pendingSignature ||
            metrics.pendingTasks.pendingPayment) && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-5 text-amber-950 dark:text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-bold text-xs text-amber-950 dark:text-amber-200 uppercase tracking-wider">Action Required for Verification</h3>
                  <p className="text-xs text-amber-900/90 dark:text-amber-300 mt-0.5 font-medium">
                    {metrics.pendingTasks.pendingLicense && '• Upload your Driver License to unlock Instant Key Pickup. '}
                    {metrics.pendingTasks.pendingSignature && '• Complete your pending Rental Agreement e-signature. '}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {metrics.pendingTasks.pendingLicense && (
                  <button
                    onClick={() => onNavigate?.('customer-documents')}
                    className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                  >
                    Upload License <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
            <span className="text-[10px] font-bold uppercase text-zinc-400 dark:text-zinc-500 block">Total Rentals</span>
            <div className="text-2xl font-black text-zinc-900 dark:text-white mt-1">{metrics?.completedCount || 0}</div>
          </div>

          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
            <span className="text-[10px] font-bold uppercase text-zinc-400 dark:text-zinc-500 block">Active / Upcoming</span>
            <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{metrics?.upcomingCount || 0}</div>
          </div>

          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
            <span className="text-[10px] font-bold uppercase text-zinc-400 dark:text-zinc-500 block">Verification Status</span>
            <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-2 flex items-center gap-1">
              <ShieldCheck className="w-4 h-4" /> Account Verified
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
            <span className="text-[10px] font-bold uppercase text-zinc-400 dark:text-zinc-500 block">Reward Points</span>
            <div className="text-2xl font-black text-zinc-900 dark:text-white mt-1">{metrics?.rewardPoints || 0}</div>
          </div>
        </div>

        {/* Quick Fleet Catalog Banner */}
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-xs flex items-center justify-between">
          <div>
            <h3 className="text-sm font-black text-zinc-900 dark:text-white">Explore Available Luxury Fleet</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Browse performance coupes, executive sedans, and electric SUVs.</p>
          </div>
          <button
            onClick={() => onNavigate?.('customer-catalog')}
            className="px-4 py-2 bg-zinc-900 dark:bg-emerald-500 hover:bg-zinc-800 dark:hover:bg-emerald-600 text-white dark:text-zinc-950 rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
          >
            Browse Cars <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </CustomerLayout>
  );
};
