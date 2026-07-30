import React, { useState } from 'react';
import { useRBAC } from '../../hooks/useRBAC';
import { useAuth } from '../../hooks/useAuth';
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
  Command,
  Building2,
  LogOut,
} from 'lucide-react';

export interface SidebarProps {
  activeSection?: string;
  onNavigate?: (section: string) => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

interface NavGroup {
  groupName: string;
  items: NavItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({ activeSection = 'admin-dashboard', onNavigate }) => {
  const { role, isAdmin } = useRBAC();
  const { user, logout } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const adminNavGroups: NavGroup[] = [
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
        { id: 'admin-notifications', label: 'Notifications', icon: Bell, badge: '3' },
        { id: 'admin-audit', label: 'Security & Audit Logs', icon: ShieldAlert },
        { id: 'admin-settings', label: 'System Settings', icon: Settings },
      ],
    },
  ];

  const customerNavGroups: NavGroup[] = [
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

  const guestNavGroups: NavGroup[] = [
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
      className={`bg-card text-card-foreground border-r border-border min-h-[calc(100vh-61px)] flex flex-col justify-between shrink-0 transition-all duration-300 ease-in-out relative z-20 shadow-xs ${
        isCollapsed ? 'w-[80px]' : 'w-[280px]'
      }`}
    >
      {/* Top Workspace Header & Nav List */}
      <div className="p-3 space-y-4">
        {/* Workspace Brand / Toggle */}
        <div className="flex items-center justify-between gap-2 px-1 py-1">
          {!isCollapsed ? (
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-9 h-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-black shadow-xs ring-1 ring-border shrink-0">
                <Car className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-foreground text-sm tracking-tight truncate">
                    DriveX Hub
                  </span>
                  <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 rounded border border-emerald-500/30">
                    PRO
                  </span>
                </div>
                <span className="text-[10px] text-muted-foreground font-mono block truncate">
                  {isAdmin() ? 'Enterprise Admin' : 'Customer Console'}
                </span>
              </div>
            </div>
          ) : (
            <div className="w-10 h-10 mx-auto rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-black shadow-xs ring-1 ring-border">
              <Car className="w-5 h-5 text-emerald-400" />
            </div>
          )}

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 rounded-xl hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer shrink-0 border border-transparent hover:border-border"
            title={isCollapsed ? 'Expand Sidebar (⌘B)' : 'Collapse Sidebar (⌘B)'}
            aria-label="Toggle Navigation Sidebar"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Search / Shortcut Hint (When Expanded) */}
        {!isCollapsed && (
          <div className="px-2 py-1.5 bg-secondary/60 rounded-xl border border-border/80 flex items-center justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="font-medium">North America Hub</span>
            </span>
            <kbd className="text-[9px] font-mono bg-card text-foreground px-1 py-0.5 rounded border border-border">
              ⌘K
            </kbd>
          </div>
        )}

        {/* Navigation Groups */}
        <nav className="space-y-4 pt-1">
          {groups.map((group, idx) => (
            <div key={idx} className="space-y-1">
              {!isCollapsed ? (
                <div className="px-3 text-[10px] uppercase font-mono font-bold tracking-wider text-muted-foreground/80 mb-1">
                  {group.groupName}
                </div>
              ) : (
                <div className="h-px bg-border/60 my-2" />
              )}

              {group.items.map((item) => {
                const IconComponent = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onNavigate && onNavigate(item.id)}
                    title={isCollapsed ? item.label : undefined}
                    className={`w-full group relative flex items-center ${
                      isCollapsed ? 'justify-center px-2' : 'justify-between px-3'
                    } py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-primary text-primary-foreground font-bold shadow-xs'
                        : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                    }`}
                  >
                    {/* Active Left Indicator Pill */}
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-emerald-400" />
                    )}

                    <div className="flex items-center gap-3 min-w-0">
                      <IconComponent
                        className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                          isActive ? 'text-emerald-400' : 'text-muted-foreground group-hover:text-foreground'
                        }`}
                      />
                      {!isCollapsed && <span className="truncate">{item.label}</span>}
                    </div>

                    {!isCollapsed && (
                      item.badge ? (
                        <span className={`text-[9px] font-mono font-extrabold px-1.5 py-0.5 rounded-full ${
                          isActive
                            ? 'bg-emerald-400 text-zinc-950'
                            : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                        }`}>
                          {item.badge}
                        </span>
                      ) : isActive ? (
                        <ChevronRight className="w-3.5 h-3.5 text-emerald-400" />
                      ) : null
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Footer Profile & Status Widget */}
      <div className="p-3 border-t border-border space-y-3">
        {!isCollapsed && (
          <div className="bg-secondary/40 rounded-xl p-2.5 border border-border/80 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[10px] font-bold text-foreground uppercase tracking-wider">
                <Zap className="w-3 h-3 text-emerald-500" /> Security Shield
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-500/20" />
            </div>
            <p className="text-[11px] text-muted-foreground leading-tight">
              Role-based isolation active. Encryption key synced.
            </p>
          </div>
        )}

        {/* Bottom User Bar */}
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} gap-2 px-1`}>
          {user ? (
            !isCollapsed ? (
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground font-black text-xs flex items-center justify-center shrink-0">
                  {(user.email || 'A')[0].toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-foreground truncate">{user.email.split('@')[0]}</p>
                  <p className="text-[10px] text-muted-foreground font-mono truncate">{role}</p>
                </div>
                <button
                  onClick={logout}
                  className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors cursor-pointer shrink-0"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div
                className="w-8 h-8 rounded-lg bg-primary text-primary-foreground font-black text-xs flex items-center justify-center cursor-pointer"
                title={user.email}
              >
                {(user.email || 'A')[0].toUpperCase()}
              </div>
            )
          ) : null}
        </div>
      </div>
    </aside>
  );
};
