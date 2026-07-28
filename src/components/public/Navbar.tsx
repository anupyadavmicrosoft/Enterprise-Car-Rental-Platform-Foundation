import React, { useState } from 'react';
import { Car, Phone, User, Globe, Moon, Sun, Menu, X, Shield, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { USER_ROLES } from '../../constants/roles';

export interface NavbarProps {
  activePage?: string;
  onNavigate?: (page: string) => void;
  userRole?: string;
}

export const Navbar: React.FC<NavbarProps> = ({ activePage = 'home', onNavigate }) => {
  const { user, role, logout, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currency, setCurrency] = useState('USD ($)');
  const [isDarkMode, setIsDarkMode] = useState(false);

  let navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'cars', label: 'Fleet & Cars' },
    { id: 'pricing', label: 'Pricing & Tiers' },
    { id: 'about', label: 'About Us' },
    { id: 'contact', label: 'Contact' },
    { id: 'faq', label: 'FAQ' },
  ];

  if (role === USER_ROLES.CUSTOMER) {
    navLinks = [
      { id: 'home', label: 'Home' },
      { id: 'cars', label: 'Fleet & Cars' },
      { id: 'customer-dashboard', label: 'Customer Portal' },
      { id: 'pricing', label: 'Pricing & Tiers' },
      { id: 'contact', label: 'Contact' },
    ];
  } else if (role === USER_ROLES.ADMIN) {
    navLinks = [
      { id: 'home', label: 'Home' },
      { id: 'admin-vehicles', label: 'Fleet Management' },
      { id: 'admin-categories', label: 'Categories' },
      { id: 'admin-features', label: 'Features' },
      { id: 'admin-layout', label: 'Admin Portal' },
    ];
  }

  const handleLinkClick = (id: string) => {
    if (onNavigate) {
      onNavigate(id);
    }
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    if (onNavigate) {
      onNavigate('home');
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur-md border-b border-slate-800 text-white">
      {/* Top Utility Bar */}
      <div className="hidden md:block bg-slate-900 border-b border-slate-800/80 text-[11px] py-1.5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-slate-400">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-emerald-400 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              24/7 White-Glove Concierge Active
            </span>
            <a href="tel:+18005555899" className="hover:text-white flex items-center gap-1 transition-colors">
              <Phone className="w-3 h-3 text-blue-400" /> +1 (800) 555-LUXURY
            </a>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 cursor-pointer hover:text-white">
              <Globe className="w-3 h-3 text-slate-400" />
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="bg-transparent text-slate-300 focus:outline-none text-[11px] font-semibold cursor-pointer"
              >
                <option value="USD ($)" className="bg-slate-900 text-white">USD ($)</option>
                <option value="EUR (€)" className="bg-slate-900 text-white">EUR (€)</option>
                <option value="GBP (£)" className="bg-slate-900 text-white">GBP (£)</option>
                <option value="AED (د.إ)" className="bg-slate-900 text-white">AED (د.إ)</option>
              </select>
            </div>

            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
              title="Toggle theme mode"
            >
              {isDarkMode ? <Sun className="w-3 h-3 text-amber-400" /> : <Moon className="w-3 h-3 text-slate-400" />}
              <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
            </button>

            <span className="text-slate-700">|</span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleLinkClick('terms')}
                className="hover:text-white transition-colors"
              >
                Terms
              </button>
              <button
                onClick={() => handleLinkClick('privacy')}
                className="hover:text-white transition-colors"
              >
                Privacy Policy
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navbar Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <button
          onClick={() => handleLinkClick('home')}
          className="flex items-center gap-2.5 text-left group cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-black shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <Car className="w-5 h-5" />
          </div>
          <div>
            <span className="text-base font-black tracking-tight text-white block leading-none">
              ENTERPRISE <span className="text-blue-400">LUXURY</span>
            </span>
            <span className="text-[9px] font-bold tracking-widest uppercase text-slate-400 block mt-0.5">
              CAR RENTAL & VIP FLEET
            </span>
          </div>
        </button>

        {/* Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive = activePage === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleLinkClick(link.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Action Buttons */}
        <div className="hidden sm:flex items-center gap-2.5">
          {!isAuthenticated ? (
            <>
              <button
                onClick={() => handleLinkClick('login')}
                className="px-4 py-2 text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-900 rounded-xl border border-slate-800 transition-all cursor-pointer"
              >
                Sign In
              </button>

              <button
                onClick={() => handleLinkClick('register')}
                className="px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg shadow-blue-600/20 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <User className="w-3.5 h-3.5" />
                <span>Create Account</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs">
                <span className={`w-2 h-2 rounded-full ${role === USER_ROLES.ADMIN ? 'bg-purple-400' : 'bg-blue-400'}`}></span>
                <span className="font-semibold text-slate-300 max-w-[140px] truncate">{user?.email}</span>
                <span className={`text-[10px] font-black uppercase px-1.5 py-0.5 rounded ${
                  role === USER_ROLES.ADMIN ? 'bg-purple-950 text-purple-300 border border-purple-800' : 'bg-blue-950 text-blue-300 border border-blue-800'
                }`}>
                  {role}
                </span>
              </div>

              {role === USER_ROLES.ADMIN ? (
                <button
                  onClick={() => handleLinkClick('admin-vehicles')}
                  className="px-3.5 py-2 text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Admin Console</span>
                </button>
              ) : (
                <button
                  onClick={() => handleLinkClick('customer-dashboard')}
                  className="px-3.5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Customer Portal</span>
                </button>
              )}

              <button
                onClick={handleLogout}
                className="px-3 py-2 text-xs font-bold text-rose-400 hover:text-white bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/60 rounded-xl transition-all cursor-pointer flex items-center gap-1"
                title="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="lg:hidden flex items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl bg-slate-900 text-slate-300 hover:text-white border border-slate-800"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-950 border-t border-slate-800 p-4 space-y-3">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleLinkClick(link.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold text-left transition-all ${
                  activePage === link.id ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-900'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className="pt-3 border-t border-slate-800 flex flex-col gap-2">
            {!isAuthenticated ? (
              <>
                <button
                  onClick={() => handleLinkClick('login')}
                  className="w-full py-2.5 text-xs font-bold text-slate-200 bg-slate-900 border border-slate-800 rounded-xl"
                >
                  Sign In
                </button>
                <button
                  onClick={() => handleLinkClick('register')}
                  className="w-full py-2.5 text-xs font-bold text-white bg-blue-600 rounded-xl"
                >
                  Create Account
                </button>
              </>
            ) : (
              <>
                <div className="p-2.5 bg-slate-900 rounded-xl text-xs text-slate-300 font-semibold flex items-center justify-between">
                  <span className="truncate">{user?.email}</span>
                  <span className="text-[10px] uppercase font-bold text-blue-400 bg-blue-950 px-2 py-0.5 rounded">
                    {role}
                  </span>
                </div>
                {role === USER_ROLES.ADMIN ? (
                  <button
                    onClick={() => handleLinkClick('admin-vehicles')}
                    className="w-full py-2.5 text-xs font-bold text-white bg-purple-600 rounded-xl"
                  >
                    Admin Console
                  </button>
                ) : (
                  <button
                    onClick={() => handleLinkClick('customer-dashboard')}
                    className="w-full py-2.5 text-xs font-bold text-white bg-blue-600 rounded-xl"
                  >
                    Customer Portal
                  </button>
                )}
                <button
                  onClick={handleLogout}
                  className="w-full py-2.5 text-xs font-bold text-rose-400 bg-rose-950/40 border border-rose-800 rounded-xl"
                >
                  Sign Out
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
