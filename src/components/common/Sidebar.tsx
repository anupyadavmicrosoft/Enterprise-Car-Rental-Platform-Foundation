import React, { useState } from 'react';
import { useRBAC } from '../../hooks/useRBAC';
import { USER_ROLES } from '../../constants/roles';
import {
  LayoutDashboard,
  CalendarCheck2,
  Car,
  Tag,
  Sparkles,
  Users,
  CreditCard,
  FileText,
  ShieldCheck,
  Ticket,
  BarChart3,
  Bell,
  ShieldAlert,
  Settings,
  Home,
  Heart,
  FolderOpen,
  User,
  ChevronRight,
  ChevronLeft,
  Zap,
} from 'lucide-react';

export interface SidebarProps {
  activeSection?: string;
  onNavigate?: (section: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeSection = 'admin-dashboard', onNavigate }) => {
  const { role, isAdmin } = useRBAC();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const adminNavGroups: { groupName: string; items: { id: string; label: string; icon: any; badge?: string }[] }[] = [
    {
      groupName: 'Core Operations',
      items: [
        { id: 'admin-dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
        { id: 'admin-reservations', label: 'Reservations & Review', icon: CalendarCheck2, badge: 'Queue' },
      ],
    },
    {
      groupName: 'Fleet Management',
      items: [
        { id: 'admin-vehicles', label: 'Vehicle Fleet', icon: Car },
        { id: 'admin-categories', label: 'Categories', icon: Tag },
        { id: 'admin-features', label: 'Features & Addons', icon: Sparkles },
      ],
    },
    {
      groupName: 'Customers & Audit',
      items: [
        { id: 'admin-customers', label: 'Customer Directory', icon: Users },
        { id: 'admin-licenses', label: 'Driver Verification', icon: ShieldCheck },
        { id: 'admin-payments', label: 'Payments & Clearance', icon: CreditCard },
        { id: 'admin-agreements', label: 'Rental Agreements', icon: FileText },
        { id: 'admin-coupons', label: 'Coupons & Promos', icon: Ticket },
      ],
    },
    {
      groupName: 'Analytics & Security',
      items: [
        { id: 'admin-analytics', label: 'Reports & Analytics', icon: BarChart3 },
        { id: 'admin-notifications', label: 'Notifications', icon: Bell },
        { id: 'admin-audit', label: 'Security & Audit Logs', icon: ShieldAlert },
        { id: 'admin-settings', label: 'System Settings', icon: Settings },
      ],
    },
  ];

  const customerNavGroups: { groupName: string; items: { id: string; label: string; icon: any; badge?: string }[] }[] = [
    {
      groupName: 'Portal',
      items: [
        { id: 'customer-dashboard', label: 'Dashboard', icon: Home },
        { id: 'customer-catalog', label: 'Browse Fleet', icon: Car },
        { id: 'customer-reservations', label: 'My Reservations', icon: CalendarCheck2 },
        { id: 'customer-wishlist', label: 'Saved Vehicles', icon: Heart },
      ],
    },
    {
      groupName: 'Account & Documents',
      items: [
        { id: 'customer-profile', label: 'Driver Profile', icon: User },
        { id: 'customer-documents', label: 'My Documents', icon: FolderOpen },
        { id: 'customer-payments', label: 'Payment History', icon: CreditCard },
        { id: 'customer-agreements', label: 'Agreements', icon: FileText },
        { id: 'customer-notifications', label: 'Notifications', icon: Bell },
        { id: 'customer-settings', label: 'Settings', icon: Settings },
      ],
    },
  ];

  const guestNavGroups: { groupName: string; items: { id: string; label: string; icon: any; badge?: string }[] }[] = [
    {
      groupName: 'Guest Navigation',
      items: [
        { id: 'home', label: 'Platform Home', icon: Home },
        { id: 'cars', label: 'Fleet Catalog', icon: Car },
        { id: 'pricing', label: 'Pricing & Tiers', icon: CreditCard },
      ],
    },
  ];

  const groups = isAdmin() ? adminNavGroups : role === USER_ROLES.CUSTOMER ? customerNavGroups : guestNavGroups;

  return (
    <aside
      className={`bg-zinc-950 dark:bg-zinc-900 text-zinc-300 min-h-[calc(100vh-53px)] p-3 flex flex-col justify-between shrink-0 border-r border-zinc-800 dark:border-zinc-800 shadow-inner transition-all duration-300 relative ${
        isCollapsed ? 'w-16' : 'w-60'
      }`}
    >
      <div className="space-y-4">
        {/* Sidebar Header / Toggle Button */}
        <div className="flex items-center justify-between gap-2 px-1">
          {!isCollapsed && (
            <div className="px-2 py-1 bg-zinc-900/90 dark:bg-zinc-800 rounded-xl border border-zinc-800 flex items-center justify-between flex-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 ring-4 ring-emerald-500/20"></span>
                <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-zinc-200">
                  {role} CONSOLE
                </span>
              </div>
              <span className="text-[9px] font-mono px-1.5 py-0.5 bg-zinc-800 dark:bg-zinc-700 text-zinc-400 rounded">v2.4</span>
            </div>
          )}

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer shrink-0"
            title={isCollapsed ? 'Expand Navigation Sidebar' : 'Collapse Sidebar'}
            aria-label="Toggle Navigation Sidebar"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation List by Group */}
        <nav className="space-y-4">
          {groups.map((group, idx) => (
            <div key={idx} className="space-y-1">
              {!isCollapsed && (
                <div className="px-2 text-[10px] uppercase font-mono font-bold tracking-wider text-zinc-500">
                  {group.groupName}
                </div>
              )}
              {group.items.map((item) => {
                const IconComponent = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onNavigate && onNavigate(item.id)}
                    title={isCollapsed ? item.label : undefined}
                    className={`w-full group flex items-center ${
                      isCollapsed ? 'justify-center px-2' : 'justify-between px-2.5'
                    } py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-zinc-800 text-white shadow-xs border border-zinc-700/80 font-bold'
                        : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/80'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <IconComponent
                        className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-105 ${
                          isActive ? 'text-emerald-400' : 'text-zinc-500 group-hover:text-zinc-300'
                        }`}
                      />
                      {!isCollapsed && <span className="truncate">{item.label}</span>}
                    </div>

                    {!isCollapsed && (
                      item.badge ? (
                        <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
                          {item.badge}
                        </span>
                      ) : isActive ? (
                        <ChevronRight className="w-3.5 h-3.5 text-zinc-500" />
                      ) : null
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Footer Status Guard */}
      {!isCollapsed && (
        <div className="bg-zinc-900/60 rounded-xl p-3 border border-zinc-800/80 mt-6">
          <div className="flex items-center gap-1.5 mb-1">
            <Zap className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[10px] font-bold text-zinc-200 uppercase tracking-wider">
              Enterprise Security
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 leading-tight">
            Role-based isolation active. Real-time synchronization online.
          </p>
        </div>
      )}
    </aside>
  );
};
