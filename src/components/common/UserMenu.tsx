import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { USER_ROLES } from '../../constants/roles';
import {
  User,
  Shield,
  UserCheck,
  LogOut,
  ChevronDown,
  ExternalLink,
} from 'lucide-react';

interface UserMenuProps {
  onNavigate?: (section: string) => void;
}

export const UserMenu: React.FC<UserMenuProps> = ({ onNavigate }) => {
  const { user, role, logout, login } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) {
    return (
      <button
        onClick={() => login(USER_ROLES.ADMIN)}
        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 transition-all cursor-pointer"
      >
        Sign In
      </button>
    );
  }

  const userInitial = (user.email || 'A')[0].toUpperCase();
  const displayName = user.email.split('@')[0];

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-secondary/70 transition-all cursor-pointer border border-transparent hover:border-border"
        aria-expanded={isOpen}
      >
        <div className="relative">
          <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground font-black text-xs flex items-center justify-center shadow-xs ring-1 ring-border">
            {userInitial}
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-card" />
        </div>

        <div className="hidden md:block text-left">
          <span className="text-xs font-bold text-foreground block leading-tight max-w-[120px] truncate">
            {displayName}
          </span>
          <span className="text-[10px] font-mono text-muted-foreground block leading-none capitalize">
            {role.toLowerCase()}
          </span>
        </div>

        <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform duration-200 hidden md:block ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-64 bg-card text-card-foreground rounded-2xl border border-border shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          {/* User Profile Header */}
          <div className="px-3 py-2.5 border-b border-border mb-1.5 bg-secondary/30 rounded-xl">
            <div className="flex items-center gap-2.5 mb-1">
              <div className="w-9 h-9 rounded-lg bg-primary text-primary-foreground font-extrabold text-sm flex items-center justify-center">
                {userInitial}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-foreground truncate">{displayName}</p>
                <p className="text-[11px] text-muted-foreground truncate">{user.email}</p>
              </div>
            </div>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/50 text-[10px]">
              <span className="font-mono text-muted-foreground">Session ID: active</span>
              <span className="px-1.5 py-0.5 rounded font-bold uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                ● Verified
              </span>
            </div>
          </div>

          {/* Quick Role Switcher */}
          <div className="p-1 mb-1 bg-secondary/50 rounded-xl space-y-0.5">
            <div className="px-2 py-1 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
              Switch Role
            </div>
            <div className="grid grid-cols-2 gap-1">
              <button
                onClick={() => {
                  login(USER_ROLES.ADMIN);
                  if (onNavigate) onNavigate('admin-dashboard');
                }}
                className={`px-2 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  role === USER_ROLES.ADMIN
                    ? 'bg-card text-foreground shadow-xs font-bold border border-border'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Shield className="w-3 h-3 text-emerald-500" />
                <span>Admin</span>
              </button>
              <button
                onClick={() => {
                  login(USER_ROLES.CUSTOMER);
                  if (onNavigate) onNavigate('customer-dashboard');
                }}
                className={`px-2 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  role === USER_ROLES.CUSTOMER
                    ? 'bg-card text-foreground shadow-xs font-bold border border-border'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <UserCheck className="w-3 h-3 text-blue-500" />
                <span>Customer</span>
              </button>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-0.5 py-1 border-b border-border mb-1">
            <button
              onClick={() => {
                setIsOpen(false);
                if (onNavigate) onNavigate(role === USER_ROLES.ADMIN ? 'admin-settings' : 'customer-profile');
              }}
              className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-foreground hover:bg-secondary flex items-center justify-between transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-muted-foreground" /> Account Settings
              </span>
              <ExternalLink className="w-3 h-3 text-muted-foreground" />
            </button>
          </div>

          {/* Sign Out */}
          <div className="pt-1">
            <button
              onClick={() => {
                setIsOpen(false);
                logout();
              }}
              className="w-full text-left px-2.5 py-2 rounded-xl text-xs font-bold text-destructive hover:bg-destructive/10 flex items-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out Session
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
