import React from 'react';
import { ChevronRight, Home, Shield, LayoutDashboard, Car, Users, CalendarCheck2, Settings } from 'lucide-react';

interface BreadcrumbProps {
  activeSection?: string;
  onNavigate?: (section: string) => void;
}

const SECTION_MAP: Record<string, { group: string; label: string }> = {
  'admin-dashboard': { group: 'Core Operations', label: 'Executive Dashboard' },
  'admin-reservations': { group: 'Core Operations', label: 'Reservations & Review' },
  'admin-vehicles': { group: 'Fleet Management', label: 'Vehicle Fleet' },
  'admin-categories': { group: 'Fleet Management', label: 'Categories' },
  'admin-features': { group: 'Fleet Management', label: 'Features & Addons' },
  'admin-customers': { group: 'Directory & Audit', label: 'Customer Directory' },
  'admin-licenses': { group: 'Directory & Audit', label: 'Driver Verification' },
  'admin-payments': { group: 'Directory & Audit', label: 'Payments & Clearance' },
  'admin-agreements': { group: 'Directory & Audit', label: 'Rental Agreements' },
  'admin-coupons': { group: 'Directory & Audit', label: 'Coupons & Promos' },
  'admin-analytics': { group: 'Analytics & Security', label: 'Reports & Analytics' },
  'admin-notifications': { group: 'Analytics & Security', label: 'Notifications' },
  'admin-audit': { group: 'Analytics & Security', label: 'Security & Audit Logs' },
  'admin-settings': { group: 'Analytics & Security', label: 'System Settings' },
  'customer-dashboard': { group: 'Customer Portal', label: 'Dashboard' },
  'customer-catalog': { group: 'Customer Portal', label: 'Browse Fleet' },
  'customer-reservations': { group: 'Customer Portal', label: 'My Reservations' },
  'customer-wishlist': { group: 'Customer Portal', label: 'Saved Vehicles' },
  'customer-profile': { group: 'Account', label: 'Driver Profile' },
  'customer-documents': { group: 'Account', label: 'My Documents' },
  'customer-payments': { group: 'Account', label: 'Payment History' },
  'customer-agreements': { group: 'Account', label: 'Agreements' },
  'customer-notifications': { group: 'Account', label: 'Notifications' },
  'customer-settings': { group: 'Account', label: 'Settings' },
};

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ activeSection = 'admin-dashboard', onNavigate }) => {
  const current = SECTION_MAP[activeSection] || {
    group: activeSection.startsWith('admin') ? 'Admin Portal' : 'Workspace',
    label: activeSection.replace(/^(admin|customer)-/, '').replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
  };

  const isAdmin = activeSection.startsWith('admin');

  return (
    <nav className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium overflow-x-auto py-1 no-scrollbar">
      <button
        onClick={() => onNavigate && onNavigate(isAdmin ? 'admin-dashboard' : 'home')}
        className="flex items-center gap-1 hover:text-foreground transition-colors cursor-pointer shrink-0"
      >
        <Home className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Home</span>
      </button>

      <ChevronRight className="w-3.5 h-3.5 text-border shrink-0" />

      <span className="text-muted-foreground shrink-0">{current.group}</span>

      <ChevronRight className="w-3.5 h-3.5 text-border shrink-0" />

      <span className="font-semibold text-foreground truncate max-w-[180px] sm:max-w-none">
        {current.label}
      </span>
    </nav>
  );
};
