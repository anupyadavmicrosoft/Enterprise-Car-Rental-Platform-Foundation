import React from 'react';
import { SEOMetadata } from '../components/public/SEOMetadata';
import { AlertTriangle, RefreshCw, Home, Phone } from 'lucide-react';

export interface ServerErrorPageProps {
  onNavigate?: (page: string, params?: any) => void;
}

export const ServerErrorPage: React.FC<ServerErrorPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-6">
      <SEOMetadata title="500 - Service Interruption" description="Internal server error encountered while connecting to enterprise fleet services." />

      <div className="w-20 h-20 rounded-3xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto shadow-xl font-black">
        <AlertTriangle className="w-10 h-10" />
      </div>

      <div className="space-y-2">
        <span className="text-xs font-bold text-rose-600 uppercase tracking-widest block">
          500 INTERNAL SERVER ERROR
        </span>
        <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight">
          Temporary Fleet Registry Interruption
        </h1>
        <p className="text-xs md:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
          Our automated telemetry system experienced a brief synchronization delay. Our DevOps team has been dispatched.
        </p>
      </div>

      <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-2 cursor-pointer transition-all"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Retry Connection</span>
        </button>

        <button
          onClick={() => onNavigate && onNavigate('contact')}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-2 cursor-pointer transition-all"
        >
          <Phone className="w-4 h-4" />
          <span>Contact 24/7 Concierge Hotline</span>
        </button>
      </div>
    </div>
  );
};
