import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/admin.service';
import { AdminNotification } from '../../types/admin';

export const AdminNotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const data = await adminService.listNotifications();
      setNotifications(data);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const markRead = async (id: string) => {
    try {
      await adminService.markNotificationRead(id);
      loadNotifications();
    } catch (err: any) {
      alert(err.message || 'Failed to update notification');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <span className="text-xs font-black uppercase tracking-widest text-blue-600">Operational Alerts</span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-0.5">Admin Notification Center</h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time alerts on pending verifications, high-value bookings, and vehicle maintenance triggers.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
        {loading ? (
          <div className="p-8 text-center text-slate-500 text-xs font-bold">Loading alerts...</div>
        ) : notifications.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs font-bold">No active notifications.</div>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`p-4 rounded-xl border flex items-center justify-between gap-4 transition-all ${
                  n.read ? 'bg-slate-50 border-slate-200 opacity-75' : 'bg-blue-50/40 border-blue-200 shadow-xs'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      n.type === 'SUCCESS'
                        ? 'bg-emerald-500'
                        : n.type === 'WARNING'
                        ? 'bg-amber-500'
                        : n.type === 'ALERT'
                        ? 'bg-rose-500'
                        : 'bg-blue-500'
                    }`}
                  ></span>
                  <div>
                    <h4 className="text-xs font-black text-slate-900">{n.title}</h4>
                    <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      {new Date(n.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                {!n.read && (
                  <button
                    onClick={() => markRead(n.id)}
                    className="px-3 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs rounded-lg cursor-pointer shrink-0"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
