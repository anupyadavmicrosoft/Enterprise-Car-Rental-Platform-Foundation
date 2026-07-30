import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useRBAC } from '../../hooks/useRBAC';
import { Breadcrumb } from './Breadcrumb';
import { UserMenu } from './UserMenu';
import {
  Car,
  ChevronDown,
  Bell,
  Search,
  Building2,
  Command,
  Plus,
  MessageSquare,
  Sparkles,
  X,
} from 'lucide-react';

interface HeaderProps {
  activeSection?: string;
  onNavigate?: (section: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ activeSection = 'admin-dashboard', onNavigate }) => {
  const { role } = useRBAC();
  const [showOrgDropdown, setShowOrgDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showQuickCreateModal, setShowQuickCreateModal] = useState(false);
  const [showMessages, setShowMessages] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const sampleNotifications = [
    { id: '1', title: 'New Reservation #RES-9042', time: '5m ago', type: 'booking', read: false },
    { id: '2', title: 'Driver Verification Required', time: '22m ago', type: 'doc', read: false },
    { id: '3', title: 'Payment $1,250 Cleared', time: '1h ago', type: 'payment', read: true },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-md border-b border-border px-4 sm:px-6 py-2.5 flex items-center justify-between transition-colors duration-200">
        {/* Left Section: Breadcrumb & Workspace Switcher */}
        <div className="flex items-center gap-4 min-w-0">
          <div className="hidden lg:block min-w-0">
            <Breadcrumb activeSection={activeSection} onNavigate={onNavigate} />
          </div>

          <div className="h-4 w-px bg-border hidden lg:block" />

          {/* Hub Switcher */}
          <div className="relative hidden md:block">
            <button
              onClick={() => setShowOrgDropdown(!showOrgDropdown)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-secondary text-xs font-semibold text-foreground transition-colors border border-transparent hover:border-border cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="truncate max-w-[140px] sm:max-w-[200px]">North America Fleet Hub</span>
              <ChevronDown className="w-3 h-3 text-muted-foreground" />
            </button>

            {showOrgDropdown && (
              <div className="absolute top-full left-0 mt-1.5 w-60 bg-card text-card-foreground rounded-2xl border border-border shadow-2xl p-1.5 z-50 text-xs animate-in fade-in duration-150">
                <div className="px-2.5 py-1.5 text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
                  Select Regional Workspace
                </div>
                <button
                  onClick={() => setShowOrgDropdown(false)}
                  className="w-full text-left px-2.5 py-2 rounded-xl font-bold text-foreground bg-secondary flex items-center justify-between cursor-pointer"
                >
                  <span>North America Fleet Hub</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                </button>
                <button
                  onClick={() => setShowOrgDropdown(false)}
                  className="w-full text-left px-2.5 py-2 rounded-xl font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
                >
                  European Executive Fleet
                </button>
                <button
                  onClick={() => setShowOrgDropdown(false)}
                  className="w-full text-left px-2.5 py-2 rounded-xl font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
                >
                  Asia Pacific Luxury Logistics
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Search Bar */}
        <div className="hidden md:flex items-center gap-2 bg-secondary/60 border border-border/80 rounded-xl px-3 py-1.5 w-64 lg:w-80 text-muted-foreground text-xs hover:border-border transition-all">
          <Search className="w-3.5 h-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search reservations, vehicles, drivers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none outline-none w-full text-foreground placeholder:text-muted-foreground text-xs"
          />
          <kbd className="hidden lg:inline-flex items-center gap-0.5 text-[10px] font-mono font-bold bg-card text-muted-foreground px-1.5 py-0.5 rounded border border-border shadow-2xs shrink-0">
            <Command className="w-2.5 h-2.5" /> K
          </kbd>
        </div>

        {/* Right Action Toolbar */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Create Action Button */}
          <button
            onClick={() => setShowQuickCreateModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-bold transition-all shadow-2xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Quick Create</span>
          </button>

          {/* Messages Trigger */}
          <div className="relative">
            <button
              onClick={() => {
                setShowMessages(!showMessages);
                setShowNotifications(false);
              }}
              className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary border border-transparent hover:border-border transition-all cursor-pointer relative"
              title="Operational Messages"
            >
              <MessageSquare className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-card" />
            </button>

            {showMessages && (
              <div className="absolute top-full right-0 mt-2 w-80 bg-card text-card-foreground rounded-2xl border border-border shadow-2xl p-3 z-50 animate-in fade-in duration-150">
                <div className="flex items-center justify-between pb-2 border-b border-border mb-2">
                  <h4 className="font-bold text-xs text-foreground">Fleet Dispatch Messages</h4>
                  <span className="text-[10px] text-emerald-500 font-mono font-bold">2 Unread</span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="p-2 bg-secondary/50 rounded-xl border border-border/50">
                    <p className="font-bold text-foreground">Dispatch Team #1</p>
                    <p className="text-muted-foreground text-[11px]">Vehicle #V-102 pre-rental detail inspection completed.</p>
                    <span className="text-[9px] text-muted-foreground mt-1 block font-mono">10 mins ago</span>
                  </div>
                  <div className="p-2 bg-secondary/50 rounded-xl border border-border/50">
                    <p className="font-bold text-foreground">Legal & Agreements</p>
                    <p className="text-muted-foreground text-[11px]">Customer #USR-882 signed insurance waiver digital copy.</p>
                    <span className="text-[9px] text-muted-foreground mt-1 block font-mono">45 mins ago</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Notifications Trigger */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowMessages(false);
              }}
              className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary border border-transparent hover:border-border transition-all cursor-pointer relative"
              title="System Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-500 ring-2 ring-card" />
            </button>

            {showNotifications && (
              <div className="absolute top-full right-0 mt-2 w-80 bg-card text-card-foreground rounded-2xl border border-border shadow-2xl p-3 z-50 animate-in fade-in duration-150">
                <div className="flex items-center justify-between pb-2 border-b border-border mb-2">
                  <h4 className="font-bold text-xs text-foreground">Notifications Queue</h4>
                  <button
                    onClick={() => onNavigate && onNavigate('admin-notifications')}
                    className="text-[10px] text-primary hover:underline font-bold cursor-pointer"
                  >
                    View All
                  </button>
                </div>
                <div className="space-y-2 text-xs">
                  {sampleNotifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-2.5 rounded-xl border transition-colors ${
                        n.read ? 'bg-card border-border' : 'bg-secondary/70 border-border font-semibold'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-foreground">{n.title}</span>
                        <span className="text-[10px] text-muted-foreground font-mono">{n.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="h-4 w-px bg-border" />

          {/* User Profile Menu */}
          <UserMenu onNavigate={onNavigate} />
        </div>
      </header>

      {/* Quick Create Modal */}
      {showQuickCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-card text-card-foreground rounded-2xl max-w-md w-full border border-border shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="font-extrabold text-base text-foreground flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-500" />
                Quick Operations Menu
              </h3>
              <button
                onClick={() => setShowQuickCreateModal(false)}
                className="p-1 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <button
                onClick={() => {
                  setShowQuickCreateModal(false);
                  if (onNavigate) onNavigate('admin-reservations');
                }}
                className="p-3 bg-secondary/50 hover:bg-secondary rounded-xl border border-border text-left transition-all cursor-pointer flex items-center justify-between group"
              >
                <div>
                  <p className="font-bold text-xs text-foreground group-hover:text-emerald-500">New Reservation Review</p>
                  <p className="text-[11px] text-muted-foreground">Process pending driver bookings & approvals</p>
                </div>
                <ChevronDown className="w-4 h-4 -rotate-90 text-muted-foreground" />
              </button>

              <button
                onClick={() => {
                  setShowQuickCreateModal(false);
                  if (onNavigate) onNavigate('admin-vehicles');
                }}
                className="p-3 bg-secondary/50 hover:bg-secondary rounded-xl border border-border text-left transition-all cursor-pointer flex items-center justify-between group"
              >
                <div>
                  <p className="font-bold text-xs text-foreground group-hover:text-emerald-500">Add Vehicle to Fleet</p>
                  <p className="text-[11px] text-muted-foreground">Register new supercar or luxury sedan</p>
                </div>
                <ChevronDown className="w-4 h-4 -rotate-90 text-muted-foreground" />
              </button>

              <button
                onClick={() => {
                  setShowQuickCreateModal(false);
                  if (onNavigate) onNavigate('admin-customers');
                }}
                className="p-3 bg-secondary/50 hover:bg-secondary rounded-xl border border-border text-left transition-all cursor-pointer flex items-center justify-between group"
              >
                <div>
                  <p className="font-bold text-xs text-foreground group-hover:text-emerald-500">Register Customer / Driver</p>
                  <p className="text-[11px] text-muted-foreground">Create VIP profile or driver verification entry</p>
                </div>
                <ChevronDown className="w-4 h-4 -rotate-90 text-muted-foreground" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
