import React from 'react';
import { Check, Zap, Sparkles } from 'lucide-react';

export interface PricingCardProps {
  tier: {
    id: string;
    name: string;
    subtitle: string;
    price: string;
    period: string;
    description: string;
    features: string[];
    badge?: string;
    isPopular?: boolean;
    buttonText: string;
  };
  onSelect?: (tierId: string) => void;
  className?: string;
}

export const PricingCard: React.FC<PricingCardProps> = ({ tier, onSelect, className = '' }) => {
  return (
    <div
      className={`rounded-3xl p-6 md:p-8 flex flex-col justify-between transition-all duration-300 relative ${
        tier.isPopular
          ? 'bg-slate-900 text-white border-2 border-blue-500 shadow-2xl scale-102'
          : 'bg-white text-slate-900 border border-slate-200/80 shadow-lg hover:shadow-xl'
      } ${className}`}
    >
      {/* Floating Popular Badge */}
      {tier.badge && (
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
          <span
            className={`px-3.5 py-1 rounded-full text-[10px] font-black tracking-wider uppercase shadow-md flex items-center gap-1 ${
              tier.isPopular
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-800 border border-slate-200'
            }`}
          >
            <Sparkles className="w-3 h-3 text-amber-400 fill-amber-400" />
            {tier.badge}
          </span>
        </div>
      )}

      <div>
        <div className="mb-6">
          <h3 className="text-xl font-black tracking-tight">{tier.name}</h3>
          <p
            className={`text-xs mt-1 leading-relaxed ${
              tier.isPopular ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            {tier.subtitle}
          </p>
        </div>

        <div className="mb-6 pb-6 border-b border-slate-200/20">
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-black tracking-tight">{tier.price}</span>
            <span
              className={`text-xs font-semibold ${
                tier.isPopular ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              {tier.period}
            </span>
          </div>
          <p
            className={`text-xs mt-2 ${
              tier.isPopular ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            {tier.description}
          </p>
        </div>

        {/* Feature List */}
        <ul className="space-y-3 mb-8 text-xs">
          {tier.features.map((feature, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <div
                className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                  tier.isPopular ? 'bg-blue-500/20 text-blue-400' : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                <Check className="w-3 h-3 stroke-[3]" />
              </div>
              <span
                className={`font-medium ${
                  tier.isPopular ? 'text-slate-200' : 'text-slate-700'
                }`}
              >
                {feature}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <button
        onClick={() => onSelect && onSelect(tier.id)}
        className={`w-full py-3.5 rounded-xl font-bold text-xs transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 ${
          tier.isPopular
            ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/20'
            : 'bg-slate-900 hover:bg-slate-800 text-white'
        }`}
      >
        <Zap className="w-4 h-4" />
        <span>{tier.buttonText}</span>
      </button>
    </div>
  );
};
