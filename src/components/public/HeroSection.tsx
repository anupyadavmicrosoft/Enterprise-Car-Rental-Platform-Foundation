import React from 'react';
import { Shield, Sparkles, Award, Star, Phone, ArrowRight } from 'lucide-react';
import { SearchWidget } from './SearchWidget';

export interface HeroSectionProps {
  onSearchSubmit?: (filters: any) => void;
  onExploreFleet?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onSearchSubmit, onExploreFleet }) => {
  return (
    <div className="relative bg-slate-950 text-white overflow-hidden py-12 md:py-20">
      {/* Background Hero Image with Gradients */}
      <div className="absolute inset-0 pointer-events-none">
        <img
          src="https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=2000&q=80"
          alt="Luxury Fleet Hero"
          className="w-full h-full object-cover object-center opacity-30 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-slate-950/40" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/70 to-transparent" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Heading & Value Prop */}
          <div className="lg:col-span-6 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-blue-500/10 border border-blue-400/30 rounded-full text-blue-400 text-xs font-black tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>THE ULTIMATE CAR RENTAL EXPERIENCE</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white leading-[1.1]">
              Unrivaled Luxury. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-amber-300">
                Peerless Performance.
              </span>
            </h1>

            <p className="text-xs sm:text-sm md:text-base text-slate-300 max-w-xl leading-relaxed font-normal">
              Experience the world’s most prestigious supercar, executive sedan, and VIP SUV fleet. Delivered doorstep or white-glove directly to private aviation hubs worldwide.
            </p>

            {/* Quick CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={onExploreFleet}
                className="px-6 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-xl shadow-blue-600/30 flex items-center gap-2 transition-all cursor-pointer"
              >
                <span>Browse Supercar Fleet</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="tel:+18005555899"
                className="px-5 py-3.5 bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-slate-700/80 font-bold text-xs rounded-xl flex items-center gap-2 transition-all"
              >
                <Phone className="w-3.5 h-3.5 text-blue-400" />
                <span>Concierge: 1-800-555-LUX</span>
              </a>
            </div>

            {/* Trust Badges */}
            <div className="pt-4 grid grid-cols-3 gap-3 border-t border-slate-800/80 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
                  <Shield className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="font-bold text-white block">100% Guaranteed</span>
                  <span className="text-[10px] text-slate-400">Model accuracy</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
                  <Award className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="font-bold text-white block">White-Glove</span>
                  <span className="text-[10px] text-slate-400">Airport delivery</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
                  <Star className="w-3.5 h-3.5 fill-blue-400" />
                </div>
                <div>
                  <span className="font-bold text-white block">4.98 / 5.0</span>
                  <span className="text-[10px] text-slate-400">Client satisfaction</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Search Widget */}
          <div className="lg:col-span-6">
            <SearchWidget onSearchSubmit={onSearchSubmit} />
          </div>
        </div>
      </div>
    </div>
  );
};
