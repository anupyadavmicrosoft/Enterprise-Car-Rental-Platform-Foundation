import React from 'react';
import { Breadcrumb } from '../components/public/Breadcrumb';
import { FAQAccordion } from '../components/public/FAQAccordion';
import { SEOMetadata } from '../components/public/SEOMetadata';
import { Phone, MessageSquare } from 'lucide-react';

export interface FAQPageProps {
  onNavigate?: (page: string, params?: any) => void;
}

export const FAQPage: React.FC<FAQPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      <SEOMetadata
        title="Help & Frequently Asked Questions"
        description="Find answers about driver age requirements, security deposits, international licenses, and white-glove airport delivery."
      />

      <Breadcrumb items={[{ label: 'Help & FAQ', active: true }]} onNavigate={onNavigate} />

      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block">
          HELP CENTER & POLICIES
        </span>
        <h1 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight">
          Frequently Asked Questions
        </h1>
        <p className="text-xs md:text-sm text-slate-500">
          Everything you need to know about reserving supercars, security deposit holds, and white-glove delivery.
        </p>
      </div>

      <FAQAccordion />

      {/* Need More Assistance Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-8 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
        <div className="space-y-1">
          <h3 className="text-lg font-black text-white">Have a Unique Itinerary Request?</h3>
          <p className="text-xs text-slate-300">
            Our VIP Concierge team is available 24/7 to handle custom fleet logistics and private aviation tarmac handoffs.
          </p>
        </div>

        <button
          onClick={() => onNavigate && onNavigate('contact')}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/30 flex items-center gap-2 cursor-pointer shrink-0"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Speak With Concierge Manager</span>
        </button>
      </div>
    </div>
  );
};
