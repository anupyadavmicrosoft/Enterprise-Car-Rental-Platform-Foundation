import React from 'react';
import { Breadcrumb } from '../components/public/Breadcrumb';
import { PricingCard } from '../components/public/PricingCard';
import { FAQAccordion } from '../components/public/FAQAccordion';
import { SEOMetadata } from '../components/public/SEOMetadata';
import { MOCK_PRICING_TIERS } from '../data/mockVehicles';
import { Check, ShieldCheck, Sparkles, Percent, Award } from 'lucide-react';

export interface PricingPageProps {
  onNavigate?: (page: string, params?: any) => void;
}

export const PricingPage: React.FC<PricingPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-12">
      <SEOMetadata
        title="Pricing & VIP Membership Tiers"
        description="Transparent daily, weekly, and monthly rates for supercars, Maybachs, and executive SUVs. Enjoy up to 30% duration discounts."
      />

      <Breadcrumb items={[{ label: 'Pricing & Membership', active: true }]} onNavigate={onNavigate} />

      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block">
          TRANSPARENT LUXURY PRICING
        </span>
        <h1 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight">
          Flexible Rental & Membership Tiers
        </h1>
        <p className="text-xs md:text-sm text-slate-500 leading-relaxed">
          Zero hidden fees. All tiers include generous daily mileage allowances, 24/7 dedicated VIP roadside concierge, and airport delivery.
        </p>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
        {MOCK_PRICING_TIERS.map((tier) => (
          <PricingCard
            key={tier.id}
            tier={tier}
            onSelect={() => onNavigate && onNavigate('cars')}
          />
        ))}
      </div>

      {/* Comparison Matrix Table */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 space-y-6 shadow-sm">
        <h2 className="text-xl font-black text-slate-900 tracking-tight text-center">
          Inclusions & Coverage Comparison Matrix
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-700">
            <thead className="bg-slate-50 text-slate-900 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3">Feature & Perk</th>
                <th className="p-3 text-center">Executive Daily</th>
                <th className="p-3 text-center">Platinum Weekly</th>
                <th className="p-3 text-center">Corporate Club</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="p-3 font-semibold">Complimentary Daily Mileage</td>
                <td className="p-3 text-center">175 Miles / Day</td>
                <td className="p-3 text-center font-bold text-blue-600">200 Miles / Day</td>
                <td className="p-3 text-center font-bold text-emerald-600">Unlimited</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold">White-Glove Airport Delivery</td>
                <td className="p-3 text-center">Standard Hubs</td>
                <td className="p-3 text-center">Priority All Hubs</td>
                <td className="p-3 text-center">Private Jet Tarmac</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold">Security Deposit Requirement</td>
                <td className="p-3 text-center">Standard ($1.5k–$3k)</td>
                <td className="p-3 text-center">Reduced ($1k)</td>
                <td className="p-3 text-center font-bold text-emerald-600">Waived for Vetted</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold">Dedicated Concierge Manager</td>
                <td className="p-3 text-center">Shared Support</td>
                <td className="p-3 text-center font-bold text-blue-600">Dedicated VIP</td>
                <td className="p-3 text-center font-bold text-indigo-600">24/7 Personal Liaison</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Pricing FAQs */}
      <section className="space-y-6">
        <div className="text-center">
          <h2 className="text-xl font-black text-slate-900">Frequently Asked Questions About Pricing</h2>
        </div>
        <FAQAccordion />
      </section>
    </div>
  );
};
