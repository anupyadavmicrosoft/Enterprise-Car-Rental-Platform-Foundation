import React from 'react';
import { Breadcrumb } from '../components/public/Breadcrumb';
import { SEOMetadata } from '../components/public/SEOMetadata';
import { FileText, ShieldAlert, CheckCircle2 } from 'lucide-react';

export interface TermsPageProps {
  onNavigate?: (page: string, params?: any) => void;
}

export const TermsPage: React.FC<TermsPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      <SEOMetadata
        title="Terms & Rental Agreement Conditions"
        description="Official vehicle rental terms, security deposit authorization, driver age limits, and cancellation policies for Enterprise Luxury."
      />

      <Breadcrumb items={[{ label: 'Terms & Conditions', active: true }]} onNavigate={onNavigate} />

      <div className="space-y-4 pb-6 border-b border-slate-200">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200 rounded-full text-amber-800 text-[11px] font-bold">
          <FileText className="w-3.5 h-3.5" />
          <span>OFFICIAL RENTAL AGREEMENT TERMS</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">Rental Terms & Conditions</h1>
        <p className="text-xs text-slate-500">Effective Date: January 1, 2026 • Version 4.2</p>
      </div>

      <div className="space-y-6 text-xs text-slate-700 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-sm font-black text-slate-900">1. Driver Eligibility & Age Restrictions</h2>
          <p>
            Primary driver must be at least 21 years of age for luxury sedans and executive crossovers. For supercar categories (Porsche 911 GT3 RS, Lamborghini, Rolls-Royce, Maybach), driver must be at least 25 years of age with a minimum 3 years of driving history free of major moving violations.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-black text-slate-900">2. Security Deposit Pre-Authorization</h2>
          <p>
            A refundable credit card pre-authorization hold ($1,500 to $5,000 depending on vehicle class) is placed at vehicle delivery. The hold is fully released upon return of the vehicle in inspectable condition with no un-cleared damage or toll infractions.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-black text-slate-900">3. Mileage Allowances & Fuel Obligations</h2>
          <p>
            Rentals include 150–200 complimentary daily miles. Excess miles are billed at $2.50–$5.00/mile. Vehicles must be returned with equal fuel/charge level as delivered, or fuel reconciliation charges will apply.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-black text-slate-900">4. Cancellation & Flight Delays</h2>
          <p>
            Cancellations made 24+ hours prior to scheduled terminal delivery receive 100% refund or reservation credit. Flight delays synchronized with your flight number are accommodated free of charge.
          </p>
        </section>
      </div>
    </div>
  );
};
