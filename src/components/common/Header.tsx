import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useRBAC } from '../../hooks/useRBAC';
import { useTheme } from '../../context/ThemeContext';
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
  Sun,
  Moon,
  Laptop,
} from 'lucide-react';

export const Header: React.FC = () => {
  const { user, role, logout, login } = useAuth();
  const { isAdmin } = useRBAC();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [showOrgDropdown, setShowOrgDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showThemeDropdown, setShowThemeDropdown] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800 px-4 sm:px-6 py-2.5 flex items-center justify-between transition-all">
      {/* Left Branding & Org Switcher */}
      <div className="flex items-center gap-4">
        {/* Logo Mark */}
        <div className="flex items-center gap-2.5 cursor-pointer">
          <div className="w-8 h-8 rounded-lg bg-zinc-950 dark:bg-emerald-500 text-white dark:text-zinc-950 flex items-center justify-center font-black text-sm shadow-xs ring-1 ring-zinc-800">
            <Car className="w-4 h-4 text-emerald-400 dark:text-zinc-950" />
          </div>
          <div className="hidden sm:block">
            <h1 className="font-extrabold text-zinc-900 dark:text-white text-sm tracking-tight leading-none flex items-center gap-1.5">
              DriveX <span className="text-[10px] font-bold px-1.5 py-0.2 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 rounded border border-zinc-200 dark:border-zinc-700 uppercase tracking-wider">ENT</span>
            </h1>
            <span className="text-[10px] font-semibold text-zinc-400 block tracking-wide">Enterprise Fleet Platform</span>
          </div>
        </div>

        <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800 hidden md:block" />

        {/* Organization Switcher */}
        <div className="relative hidden md:block">
          <button
            onClick={() => setShowOrgDropdown(!showOrgDropdown)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-300 transition-colors border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700 cursor-pointer"
          >
            <Building2 className="w-3.5 h-3.5 text-zinc-400" />
            <span>North America Fleet Hub</span>
            <ChevronDown className="w-3 h-3 text-zinc-400 ml-0.5" />
          </button>

          {showOrgDropdown && (
            <div className="absolute top-full left-0 mt-1.5 w-56 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-xl p-1.5 z-50 text-xs animate-fadeIn">
              <div className="px-2.5 py-1.5 text-[10px] uppercase font-bold text-zinc-400 dark:text-zinc-500 tracking-wider">
                Select Region / Fleet Hub
              </div>
              <button
                onClick={() => setShowOrgDropdown(false)}
                className="w-full text-left px-2.5 py-2 rounded-lg font-bold text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-800/80 flex items-center justify-between cursor-pointer"
              >
                <span>North America Fleet Hub</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              </button>
              <button
                onClick={() => setShowOrgDropdown(false)}
                className="w-full text-left px-2.5 py-2 rounded-lg font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                European Executive Fleet
              </button>
              <button
                onClick={() => setShowOrgDropdown(false)}
                className="w-full text-left px-2.5 py-2 rounded-lg font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Asia Pacific Luxury Logistics
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Middle Search Shortcut Bar */}
      <div className="hidden lg:flex items-center gap-2 bg-zinc-100/80 dark:bg-zinc-800/60 border border-zinc-200/90 dark:border-zinc-700/80 rounded-xl px-3 py-1.5 w-72 text-zinc-400 text-xs hover:border-zinc-300 dark:hover:border-zinc-600 transition-all cursor-pointer">
        <Search className="w-3.5 h-3.5 text-zinc-400" />
        <span className="font-medium text-zinc-500 dark:text-zinc-400 flex-1">Quick search reservations, cars...</span>
        <kbd className="hidden sm:inline-flex items-center gap-0.5 text-[10px] font-mono font-bold bg-white dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 px-1.5 py-0.5 rounded border border-zinc-200 dark:border-zinc-700 shadow-2xs">
          <Command className="w-2.5 h-2.5" /> K
        </kbd>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Theme Switcher Button */}
        <div className="relative">
          <button
            onClick={() => setShowThemeDropdown(!showThemeDropdown)}
            className="p-2 rounded-xl text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700 transition-all cursor-pointer flex items-center gap-1"
            title="Switch System Theme (Light, Dark, System)"
          >
            {theme === 'light' ? (
              <Sun className="w-4 h-4 text-amber-500" />
            ) : theme === 'dark' ? (
              <Moon className="w-4 h-4 text-emerald-400" />
            ) : (
              <Laptop className="w-4 h-4 text-zinc-400" />
            )}
            <span className="text-[11px] font-bold capitalize hidden sm:inline text-zinc-700 dark:text-zinc-300">
              {theme}
            </span>
          </button>

          {showThemeDropdown && (
            <div className="absolute top-full right-0 mt-1.5 w-36 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-xl p-1 z-50 text-xs animate-fadeIn space-y-0.5">
              <button
                onClick={() => {
                  setTheme('light');
                  setShowThemeDropdown(false);
                }}
                className={`w-full text-left px-2.5 py-1.5 rounded-lg font-bold flex items-center justify-between transition-colors cursor-pointer ${
                  theme === 'light'
                    ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Sun className="w-3.5 h-3.5 text-amber-500" /> Light
                </span>
                {theme === 'light' && <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>}
              </button>

              <button
                onClick={() => {
                  setTheme('dark');
                  setShowThemeDropdown(false);
                }}
                className={`w-full text-left px-2.5 py-1.5 rounded-lg font-bold flex items-center justify-between transition-colors cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Moon className="w-3.5 h-3.5 text-emerald-400" /> Dark
                </span>
                {theme === 'dark' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>}
              </button>

              <button
                onClick={() => {
                  setTheme('system');
                  setShowThemeDropdown(false);
                }}
                className={`w-full text-left px-2.5 py-1.5 rounded-lg font-bold flex items-center justify-between transition-colors cursor-pointer ${
                  theme === 'system'
                    ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Laptop className="w-3.5 h-3.5 text-zinc-400" /> System
                </span>
                {theme === 'system' && <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>}
              </button>
            </div>
          )}
        </div>

        {/* Role Switcher Pills */}
        <div className="flex items-center bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl border border-zinc-200/80 dark:border-zinc-700/80">
          <button
            onClick={() => login(USER_ROLES.ADMIN)}
            className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
              role === USER_ROLES.ADMIN
                ? 'bg-zinc-900 dark:bg-emerald-500 text-white dark:text-zinc-950 shadow-2xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <Shield className="w-3 h-3" /> Admin
          </button>
          <button
            onClick={() => login(USER_ROLES.CUSTOMER)}
            className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
              role === USER_ROLES.CUSTOMER
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <UserCheck className="w-3 h-3" /> Customer
          </button>
        </div>

        {/* Notification Bell */}
        <button
          className="relative p-2 rounded-xl text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700 transition-all cursor-pointer"
          title="System Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-600 ring-2 ring-white dark:ring-zinc-900"></span>
        </button>

        <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800" />

        {/* User Profile */}
        {user ? (
          <div className="relative">
            <button
              onClick={() => setShowUserDropdown(!showUserDropdown)}
              className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all cursor-pointer"
            >
              <div className="w-7 h-7 rounded-lg bg-zinc-900 dark:bg-zinc-800 text-white font-black text-xs flex items-center justify-center ring-2 ring-zinc-200 dark:ring-zinc-700">
                {user.email.substring(0, 2).toUpperCase()}
              </div>
              <div className="hidden md:block text-left">
                <span className="text-xs font-bold text-zinc-900 dark:text-white block leading-tight max-w-[120px] truncate">
                  {user.email.split('@')[0]}
                </span>
                <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 block leading-none uppercase">
                  ● Authorized
                </span>
              </div>
              <ChevronDown className="w-3 h-3 text-zinc-400 hidden md:block" />
            </button>

            {showUserDropdown && (
              <div className="absolute top-full right-0 mt-1.5 w-60 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-xl p-1.5 z-50 text-xs animate-fadeIn">
                <div className="px-3 py-2 border-b border-zinc-100 dark:border-zinc-800 mb-1">
                  <div className="font-bold text-zinc-900 dark:text-white truncate">{user.email}</div>
                  <div className="text-[10px] text-zinc-400 font-medium">Session Role: {role}</div>
                </div>
                <button
                  onClick={() => {
                    setShowUserDropdown(false);
                    logout();
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign Out Session
                </button>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </header>
  );
};
