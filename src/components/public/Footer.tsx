import React from 'react';
import { Car, MapPin, Phone, Mail, ShieldCheck, ArrowRight, Smartphone } from 'lucide-react';

export interface FooterProps {
  onNavigate?: (page: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const handleNav = (page: string) => {
    if (onNavigate) {
      onNavigate(page);
    }
  };

  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800 text-xs pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Col 1: Brand & Narrative */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-black shadow-lg shadow-blue-500/20">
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
            </div>

            <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
              The international benchmark in high-performance exotic rentals, chauffeured sedans, and white-glove airport delivery across major global aviation hubs.
            </p>

            <div className="pt-2 flex items-center gap-3">
              <div className="p-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-300 hover:text-white cursor-pointer transition-colors">
                🌐 Global Airport Hubs
              </div>
              <div className="p-2 bg-slate-900 border border-slate-800 rounded-xl text-emerald-400 cursor-pointer font-bold">
                ✓ Verified Fleet
              </div>
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Platform Navigation</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => handleNav('home')} className="hover:text-white transition-colors cursor-pointer">
                  Home Page
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('cars')} className="hover:text-white transition-colors cursor-pointer">
                  Fleet & Car Models
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('pricing')} className="hover:text-white transition-colors cursor-pointer">
                  Pricing & Membership
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('about')} className="hover:text-white transition-colors cursor-pointer">
                  About Enterprise
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('contact')} className="hover:text-white transition-colors cursor-pointer">
                  Contact & Locations
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('faq')} className="hover:text-white transition-colors cursor-pointer">
                  Help & FAQ
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Vehicle Classes */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Fleet Categories</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => handleNav('cars')} className="hover:text-white transition-colors cursor-pointer">
                  Supercars & Exotics
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('cars')} className="hover:text-white transition-colors cursor-pointer">
                  Executive & VIP SUVs
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('cars')} className="hover:text-white transition-colors cursor-pointer">
                  Luxury Sedans
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('cars')} className="hover:text-white transition-colors cursor-pointer">
                  EV Performance Fleet
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('cars')} className="hover:text-white transition-colors cursor-pointer">
                  Open-Top Convertibles
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact & Apps */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Concierge & Contact</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span>500 Fifth Avenue, Suite 4200, New York, NY 10110</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <a href="tel:+18005555899" className="hover:text-white font-semibold">
                  +1 (800) 555-LUXURY
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <a href="mailto:concierge@enterprise-luxury.com" className="hover:text-white">
                  concierge@enterprise-luxury.com
                </a>
              </li>
            </ul>

            <div className="pt-2 space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Download VIP Concierge App</span>
              <div className="flex gap-2">
                <button className="flex-1 py-2 px-3 bg-slate-900 border border-slate-800 rounded-xl text-[11px] font-bold text-slate-200 hover:bg-slate-800 flex items-center justify-center gap-1.5 cursor-pointer">
                  <Smartphone className="w-3.5 h-3.5 text-blue-400" />
                  <span>iOS App</span>
                </button>
                <button className="flex-1 py-2 px-3 bg-slate-900 border border-slate-800 rounded-xl text-[11px] font-bold text-slate-200 hover:bg-slate-800 flex items-center justify-center gap-1.5 cursor-pointer">
                  <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Android</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-900 flex flex-col md:flex-row items-center justify-between gap-4 text-slate-500 text-[11px]">
          <div className="flex items-center gap-2">
            <span>© {new Date().getFullYear()} Enterprise Luxury Car Rental Inc. All rights reserved.</span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <button onClick={() => handleNav('privacy')} className="hover:text-slate-300 transition-colors cursor-pointer">
              Privacy Policy
            </button>
            <button onClick={() => handleNav('terms')} className="hover:text-slate-300 transition-colors cursor-pointer">
              Terms & Rental Conditions
            </button>
            <button onClick={() => handleNav('faq')} className="hover:text-slate-300 transition-colors cursor-pointer">
              Cookie Preferences
            </button>
            <button onClick={() => handleNav('contact')} className="hover:text-slate-300 transition-colors cursor-pointer">
              Security & Compliance
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
