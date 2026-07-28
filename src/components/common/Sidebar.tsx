import React from 'react';
import { useRBAC } from '../../hooks/useRBAC';
import { USER_ROLES } from '../../constants/roles';

export interface SidebarProps {
  activeSection?: string;
  onNavigate?: (section: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeSection = 'admin-dashboard', onNavigate }) => {
  const { role, isAdmin } = useRBAC();

  const adminNav = [
    { id: 'admin-dashboard', label: 'Executive Dashboard', icon: '📊' },
    { id: 'admin-reservations', label: 'Reservations & Bookings', icon: '📅' },
    { id: 'admin-vehicles', label: 'Vehicle Management', icon: '🚗' },
    { id: 'admin-categories', label: 'Categories', icon: '🏷️' },
    { id: 'admin-features', label: 'Vehicle Features', icon: '⭐' },
    { id: 'admin-customers', label: 'Customer Directory', icon: '👥' },
    { id: 'admin-payments', label: 'Payments', icon: '💳' },
    { id: 'admin-agreements', label: 'Rental Agreements', icon: '📄' },
    { id: 'admin-licenses', label: 'Driver License Verification', icon: '🪪' },
    { id: 'admin-coupons', label: 'Coupons & Discounts', icon: '🎟️' },
    { id: 'admin-analytics', label: 'Reports & Analytics', icon: '📈' },
    { id: 'admin-notifications', label: 'Notifications', icon: '🔔' },
    { id: 'admin-audit', label: 'Security & Audit Logs', icon: '🛡️' },
    { id: 'admin-settings', label: 'Settings', icon: '⚙️' },
  ];

  const customerNav = [
    { id: 'customer-dashboard', label: 'Dashboard', icon: '🏠' },
    { id: 'customer-catalog', label: 'Vehicle Catalog', icon: '🚗' },
    { id: 'customer-reservations', label: 'My Reservations', icon: '📑' },
    { id: 'customer-payments', label: 'Payment History', icon: '💳' },
    { id: 'customer-profile', label: 'Driver Profile', icon: '👤' },
    { id: 'customer-wishlist', label: 'Wishlist', icon: '❤️' },
    { id: 'customer-notifications', label: 'Notifications', icon: '🔔' },
    { id: 'customer-agreements', label: 'Rental Agreements', icon: '📄' },
    { id: 'customer-documents', label: 'Documents', icon: '📂' },
    { id: 'customer-settings', label: 'Account Settings', icon: '⚙️' },
  ];

  const guestNav = [
    { id: 'home', label: 'Platform Home', icon: '🏠' },
    { id: 'cars', label: 'Fleet Catalog', icon: '🚘' },
    { id: 'pricing', label: 'Pricing & Tiers', icon: '💳' },
  ];

  const items = isAdmin() ? adminNav : role === USER_ROLES.CUSTOMER ? customerNav : guestNav;

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 min-h-[calc(100vh-57px)] p-4 flex flex-col justify-between shrink-0">
      <div>
        <div className="px-3 py-2 mb-3 border-b border-slate-800 pb-3">
          <span className="text-[10px] uppercase font-black tracking-wider text-blue-400 block">
            {role} PORTAL NAVIGATION
          </span>
        </div>
        <nav className="space-y-1">
          {items.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate && onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                    : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="text-base">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-800 mt-6">
        <div className="flex items-center gap-1.5 mb-1">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-[10px] font-black text-slate-300 uppercase tracking-wider">
            RBAC Isolation Guard
          </span>
        </div>
        <p className="text-[11px] text-slate-400 leading-tight">
          Authenticated with full server-side authorization.
        </p>
      </div>
    </aside>
  );
};
