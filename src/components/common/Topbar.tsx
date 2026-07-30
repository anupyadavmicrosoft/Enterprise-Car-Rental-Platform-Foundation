import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { USER_ROLES } from '../../constants/roles';
import {
  Car,
  ChevronDown,
  Bell,
  Search,
  Building2,
  UserCheck,
  LogOut,
  Shield,
  Command,
} from 'lucide-react';

export const Topbar: React.FC = () => {
  const { user, role, logout, login } = useAuth();
  const [showOrgDropdown, setShowOrgDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-card/90 backdrop-blur-md border-b border-border px-4 sm:px-6 py-2.5 flex items-center justify-between transition-all">
      {/* Left Branding & Org Switcher */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2.5 cursor-pointer">
          <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-black text-sm shadow-xs">
            <Car className="w-4 h-4 text-primary-foreground" />
          </div>
          <div className="hidden sm:block">
            <h1 className="font-extrabold text-foreground text-sm tracking-tight leading-none flex items-center gap-1.5">
              DriveX <span className="text-[10px] font-bold px-1.5 py-0.2 bg-muted text-muted-foreground rounded border border-border uppercase">ENT</span>
            </h1>
            <span className="text-[10px] font-semibold text-muted-foreground block tracking-wide">Enterprise Fleet Platform</span>
          </div>
        </div>

        <div className="h-4 w-px bg-border hidden md:block" />

        {/* Organization Switcher */}
        <div className="relative hidden md:block">
          <button
            onClick={() => setShowOrgDropdown(!showOrgDropdown)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-accent hover:text-accent-foreground text-xs font-semibold text-foreground transition-colors border border-transparent hover:border-border cursor-pointer"
          >
            <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
            <span>North America Fleet Hub</span>
            <ChevronDown className="w-3 h-3 text-muted-foreground ml-0.5" />
          </button>

          {showOrgDropdown && (
            <div className="absolute top-full left-0 mt-1.5 w-56 bg-card text-card-foreground rounded-xl border border-border shadow-xl p-1.5 z-50 text-xs animate-fadeIn">
              <div className="px-2.5 py-1.5 text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
                Select Region / Fleet Hub
              </div>
              <button
                onClick={() => setShowOrgDropdown(false)}
                className="w-full text-left px-2.5 py-2 rounded-lg font-bold text-foreground bg-muted flex items-center justify-between cursor-pointer"
              >
                <span>North America Fleet Hub</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Quick Search Bar */}
      <div className="hidden lg:flex items-center gap-2 bg-muted/60 border border-border rounded-xl px-3 py-1.5 w-72 text-muted-foreground text-xs cursor-pointer">
        <Search className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="font-medium text-muted-foreground flex-1">Quick search reservations, cars...</span>
        <kbd className="hidden sm:inline-flex items-center gap-0.5 text-[10px] font-mono font-bold bg-card text-muted-foreground px-1.5 py-0.5 rounded border border-border">
          <Command className="w-2.5 h-2.5" /> K
        </kbd>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Role Switcher */}
        <div className="flex items-center bg-muted p-1 rounded-xl border border-border">
          <button
            onClick={() => login(USER_ROLES.ADMIN)}
            className={`px-2.5 py-1 text-[11px] font-bold rounded-lg cursor-pointer flex items-center gap-1 ${
              role === USER_ROLES.ADMIN ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
            }`}
          >
            <Shield className="w-3 h-3" /> Admin
          </button>
          <button
            onClick={() => login(USER_ROLES.CUSTOMER)}
            className={`px-2.5 py-1 text-[11px] font-bold rounded-lg cursor-pointer flex items-center gap-1 ${
              role === USER_ROLES.CUSTOMER ? 'bg-blue-600 text-white' : 'text-muted-foreground'
            }`}
          >
            <UserCheck className="w-3 h-3" /> Customer
          </button>
        </div>

        {/* Bell Notifications */}
        <button className="relative p-2 rounded-xl text-muted-foreground hover:text-foreground cursor-pointer">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-600 ring-2 ring-background"></span>
        </button>

        {user && (
          <div className="relative">
            <button
              onClick={() => setShowUserDropdown(!showUserDropdown)}
              className="flex items-center gap-2 p-1 rounded-xl hover:bg-accent cursor-pointer"
            >
              <div className="w-7 h-7 rounded-lg bg-primary text-primary-foreground font-black text-xs flex items-center justify-center">
                {user.email.substring(0, 2).toUpperCase()}
              </div>
            </button>

            {showUserDropdown && (
              <div className="absolute top-full right-0 mt-1.5 w-52 bg-card text-card-foreground rounded-xl border border-border shadow-xl p-1.5 z-50 text-xs animate-fadeIn">
                <button
                  onClick={() => {
                    setShowUserDropdown(false);
                    logout();
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg font-bold text-destructive hover:bg-destructive/10 flex items-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
