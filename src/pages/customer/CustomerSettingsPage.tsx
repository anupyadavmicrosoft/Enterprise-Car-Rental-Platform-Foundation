import React, { useState, useEffect } from 'react';
import { CustomerLayout } from '../../components/layouts/CustomerLayout';
import { useAuth } from '../../hooks/useAuth';
import { customerService } from '../../services/customer.service';
import { NotificationPreferences } from '../../types/customer';

export const CustomerSettingsPage: React.FC<{ onNavigate?: (s: string) => void }> = ({ onNavigate }) => {
  const { user, logout } = useAuth();

  // Notification Preferences State
  const [prefs, setPrefs] = useState<NotificationPreferences>({
    emailReservations: true,
    emailPromotional: false,
    smsAlerts: true,
    appPush: true,
  });

  // Password State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Delete Account State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  useEffect(() => {
    if (user?.id) {
      customerService.getNotificationPreferences(user.id).then(setPrefs);
    }
  }, [user?.id]);

  const handleTogglePref = (key: keyof NotificationPreferences) => {
    if (!user?.id) return;
    const updated = { ...prefs, [key]: !prefs[key] };
    setPrefs(updated);
    customerService.updateNotificationPreferences(user.id, updated);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);
    if (newPassword.length < 6) {
      setPasswordMsg({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setPasswordMsg({ type: 'success', text: 'Account password updated successfully!' });
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') return;
    alert('Your account deletion request has been submitted to compliance.');
    await logout();
  };

  return (
    <CustomerLayout activeSection="customer-settings" onNavigate={onNavigate}>
      <div className="space-y-6 pb-12 max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-slate-900">Account Settings</h1>
            <p className="text-xs text-slate-500 mt-1">Configure security credentials, notification channels, and privacy preferences.</p>
          </div>
        </div>

        {/* Password Security */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3">
            Password & Security
          </h2>

          {passwordMsg && (
            <div
              className={`p-3 rounded-xl text-xs font-bold border ${
                passwordMsg.type === 'success'
                  ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                  : 'bg-red-100 border-red-300 text-red-900'
              }`}
            >
              {passwordMsg.text}
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">New Password</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Confirm New Password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-all cursor-pointer"
            >
              Update Password
            </button>
          </form>
        </div>

        {/* Notifications Settings */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3">
            Notification Preferences
          </h2>

          <div className="space-y-3 max-w-xl">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <h4 className="font-bold text-slate-900 text-xs">Reservation Confirmations</h4>
                <p className="text-[11px] text-slate-500">Receive immediate emails when booking status updates.</p>
              </div>
              <input
                type="checkbox"
                checked={prefs.emailReservations}
                onChange={() => handleTogglePref('emailReservations')}
                className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <h4 className="font-bold text-slate-900 text-xs">SMS Text Alerts</h4>
                <p className="text-[11px] text-slate-500">Receive SMS notifications on pickup and vehicle arrival.</p>
              </div>
              <input
                type="checkbox"
                checked={prefs.smsAlerts}
                onChange={() => handleTogglePref('smsAlerts')}
                className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <h4 className="font-bold text-slate-900 text-xs">In-App Push Alerts</h4>
                <p className="text-[11px] text-slate-500">Show floating banners for loyalty points and driver license updates.</p>
              </div>
              <input
                type="checkbox"
                checked={prefs.appPush}
                onChange={() => handleTogglePref('appPush')}
                className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <h4 className="font-bold text-slate-900 text-xs">Promotional Fleet Drops</h4>
                <p className="text-[11px] text-slate-500">Exclusive early invites to new supercars and discount coupons.</p>
              </div>
              <input
                type="checkbox"
                checked={prefs.emailPromotional}
                onChange={() => handleTogglePref('emailPromotional')}
                className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="bg-red-50/50 p-6 rounded-2xl border border-red-200 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-red-900 uppercase tracking-wider border-b border-red-200 pb-3">
            Danger Zone
          </h2>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="font-bold text-red-950 text-xs">Delete Account & Permanent Data Removal</h4>
              <p className="text-[11px] text-red-800 mt-0.5">
                Permanently purge your account, saved preferences, and driver documents.
              </p>
            </div>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-all cursor-pointer self-start sm:self-auto shrink-0"
            >
              Delete Account
            </button>
          </div>
        </div>

        {/* Delete Modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 text-xl font-bold cursor-pointer"
              >
                ✕
              </button>

              <h2 className="text-xl font-black text-red-600 mb-1">Confirm Account Deletion</h2>
              <p className="text-xs text-slate-600 mb-4">
                This action is irreversible. Type <strong className="text-slate-900">DELETE</strong> to confirm.
              </p>

              <input
                type="text"
                placeholder="Type DELETE"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono font-bold mb-4 focus:ring-2 focus:ring-red-500"
              />

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleteConfirmText !== 'DELETE'}
                  onClick={handleDeleteAccount}
                  className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs cursor-pointer disabled:opacity-40"
                >
                  Permanently Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </CustomerLayout>
  );
};
