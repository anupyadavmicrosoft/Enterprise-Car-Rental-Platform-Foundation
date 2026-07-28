import React, { useState, useEffect } from 'react';
import { CustomerLayout } from '../../components/layouts/CustomerLayout';
import { useAuth } from '../../hooks/useAuth';
import { customerService } from '../../services/customer.service';
import { CustomerNotification } from '../../types/customer';

export const CustomerNotificationsPage: React.FC<{ onNavigate?: (s: string) => void }> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<CustomerNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'UNREAD'>('ALL');

  const loadNotifications = async () => {
    if (!user?.id) return;
    setIsLoading(true);
    try {
      const list = await customerService.getNotifications(user.id);
      setNotifications(list);
    } catch (e) {
      console.error('Failed to load notifications:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [user?.id]);

  const handleMarkRead = async (id: string) => {
    if (!user?.id) return;
    await customerService.markNotificationRead(user.id, id);
    setNotifications(notifications.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const handleMarkAllRead = async () => {
    if (!user?.id) return;
    await customerService.markAllNotificationsRead(user.id);
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const handleDelete = async (id: string) => {
    if (!user?.id) return;
    await customerService.deleteNotification(user.id, id);
    setNotifications(notifications.filter((n) => n.id !== id));
  };

  const filtered = notifications.filter((n) => (filter === 'UNREAD' ? !n.read : true));

  return (
    <CustomerLayout activeSection="customer-notifications" onNavigate={onNavigate}>
      <div className="space-y-6 pb-12 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div>
            <h1 className="text-2xl font-black text-slate-900">Notifications & Alerts</h1>
            <p className="text-xs text-slate-500 mt-1">Real-time status updates on reservations, compliance, and billing.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleMarkAllRead}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-all cursor-pointer"
            >
              ✓ Mark All Read
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-4 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
              filter === 'ALL' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            All Alerts ({notifications.length})
          </button>
          <button
            onClick={() => setFilter('UNREAD')}
            className={`px-4 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
              filter === 'UNREAD' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            Unread ({notifications.filter((n) => !n.read).length})
          </button>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-slate-200 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
            <span className="text-4xl block mb-2">🔔</span>
            <h3 className="font-bold text-slate-800 text-base">No notifications</h3>
            <p className="text-xs text-slate-500 mt-1">You are all caught up with your notifications.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((n) => (
              <div
                key={n.id}
                className={`p-5 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                  !n.read ? 'bg-blue-50/50 border-blue-200 shadow-sm' : 'bg-white border-slate-200/80'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-xl mt-0.5">
                    {n.type === 'CONFIRMED'
                      ? '🚗'
                      : n.type === 'PAYMENT_SUCCESS'
                      ? '💳'
                      : n.type === 'LICENSE_APPROVED'
                      ? '🪪'
                      : '🔔'}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900 text-sm">{n.title}</h3>
                      {!n.read && (
                        <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                    <span className="text-[10px] text-slate-400 mt-2 block">
                      {new Date(n.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!n.read && (
                    <button
                      onClick={() => handleMarkRead(n.id)}
                      className="px-2.5 py-1 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-800 text-[11px] font-bold transition-all cursor-pointer"
                    >
                      Read
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(n.id)}
                    className="p-1 rounded-lg text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                    title="Delete"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </CustomerLayout>
  );
};
