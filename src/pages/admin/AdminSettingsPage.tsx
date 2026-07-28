import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/admin.service';
import { PlatformSettings } from '../../types/admin';

export const AdminSettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<PlatformSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const s = await adminService.getSettings();
        setSettings(s);
      } catch (err) {
        console.error('Failed to load settings:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    setSuccessMsg('');
    try {
      await adminService.updateSettings(settings, 'usr_admin');
      setSuccessMsg('Platform settings updated successfully and audit log recorded.');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return <div className="p-12 text-center text-slate-500 text-xs font-bold">Loading platform settings...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <span className="text-xs font-black uppercase tracking-widest text-blue-600">Platform Governance</span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-0.5">System Operational Settings</h1>
          <p className="text-xs text-slate-500 mt-1">
            Global tax parameters, security deposits, driver verification policies, and live maintenance switches.
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Configuration'}
        </button>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-2xl shadow-xs">
          ✓ {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Company & Support Information */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="text-sm font-black uppercase text-slate-900 tracking-wider">Company Identity & Support</h3>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Company / Brand Title</label>
            <input
              type="text"
              value={settings.companyName}
              onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 font-bold"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Support Email Address</label>
            <input
              type="email"
              value={settings.supportEmail}
              onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">VIP Concierge Support Phone</label>
            <input
              type="text"
              value={settings.supportPhone}
              onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800"
            />
          </div>
        </div>

        {/* Financial & Deposit Rules */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="text-sm font-black uppercase text-slate-900 tracking-wider">Financial & Deposit Governance</h3>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Sales Tax Rate (%)</label>
            <input
              type="number"
              value={settings.taxRatePercentage}
              onChange={(e) => setSettings({ ...settings, taxRatePercentage: Number(e.target.value) })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 font-bold"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Default Security Deposit Hold ($)</label>
            <input
              type="number"
              value={settings.securityDepositDefault}
              onChange={(e) => setSettings({ ...settings, securityDepositDefault: Number(e.target.value) })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 font-bold"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Operating Currency</label>
            <input
              type="text"
              value={settings.currency}
              onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 font-bold"
            />
          </div>
        </div>
      </div>

      {/* Security Switches & Operational Mode */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-5">
        <h3 className="text-sm font-black uppercase text-slate-900 tracking-wider">Automated Workflows & Mode Switches</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div>
              <span className="text-xs font-bold text-slate-900 block">Require Driver License Verification</span>
              <span className="text-[10px] text-slate-500">Block reservations until driver license is approved by admin.</span>
            </div>
            <input
              type="checkbox"
              checked={settings.requireLicenseVerification}
              onChange={(e) => setSettings({ ...settings, requireLicenseVerification: e.target.checked })}
              className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div>
              <span className="text-xs font-bold text-slate-900 block">Auto-Approve Instant Bookings</span>
              <span className="text-[10px] text-slate-500">Automatically set reservation status to CONFIRMED without manual review.</span>
            </div>
            <input
              type="checkbox"
              checked={settings.autoApproveBookings}
              onChange={(e) => setSettings({ ...settings, autoApproveBookings: e.target.checked })}
              className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">System Operational Mode</label>
          <select
            value={settings.systemMode}
            onChange={(e) => setSettings({ ...settings, systemMode: e.target.value as any })}
            className="w-full max-w-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-black text-slate-900"
          >
            <option value="LIVE">LIVE (Full System Operational)</option>
            <option value="MAINTENANCE">MAINTENANCE (Customer Portal Suspended)</option>
            <option value="READ_ONLY">READ_ONLY (Reservations Locked)</option>
          </select>
        </div>
      </div>
    </div>
  );
};
