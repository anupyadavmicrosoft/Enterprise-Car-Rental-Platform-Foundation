import React from 'react';
import { Breadcrumb } from '../components/public/Breadcrumb';
import { SEOMetadata } from '../components/public/SEOMetadata';
import { ShieldCheck, Award, Globe, Users, Car, CheckCircle, Sparkles } from 'lucide-react';

export interface AboutPageProps {
  onNavigate?: (page: string, params?: any) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-12">
      <SEOMetadata
        title="About Us - Enterprise Luxury Fleet & Heritage"
        description="Learn about Enterprise Luxury's global presence, zero-defect vehicle maintenance standards, and white-glove executive concierge team."
      />

      <Breadcrumb items={[{ label: 'About Us', active: true }]} onNavigate={onNavigate} />

      {/* Hero Narrative */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block">
            OUR HERITAGE & VISION
          </span>
          <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Redefining High-Performance Rental Excellence
          </h1>
          <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
            Founded with a vision to eliminate the friction and uncertainty of traditional car rentals, Enterprise Luxury provides an uncompromising fleet of rare supercars, luxury sedans, and VIP SUVs.
          </p>
          <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
            Every vehicle in our collection is hand-selected, meticulously maintained by certified master technicians, and backed by our absolute model accuracy guarantee.
          </p>
        </div>

        <div className="lg:col-span-5">
          <div className="relative aspect-4/3 rounded-3xl overflow-hidden shadow-2xl border border-slate-200">
            <img
              src="https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1000&q=80"
              alt="Enterprise Luxury Showroom"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Core Values */}
      <div className="space-y-6">
        <h2 className="text-2xl font-black text-slate-900 text-center">Our Four Pillars of Perfection</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-black text-slate-900">Zero-Defect Safety</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              150-point technical inspection prior to every client handoff, including tire tread, brake dynamics, and fluid analysis.
            </p>
          </div>

          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center font-bold">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="text-base font-black text-slate-900">Model Guarantee</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              No generic substitutions or 'similar' class bait-and-switches. The exact spec you reserve is the exact key handed to you.
            </p>
          </div>

          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
              <Globe className="w-5 h-5" />
            </div>
            <h3 className="text-base font-black text-slate-900">Global Aviation Hubs</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Seamless terminal handoffs across New York, London, Dubai, Tokyo, Los Angeles, and Paris aviation centers.
            </p>
          </div>

          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="text-base font-black text-slate-900">Dedicated Concierge</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              24/7 direct access to a dedicated human liaison for flight tracking, route suggestions, and itinerary tweaks.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
