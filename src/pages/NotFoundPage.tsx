import React from 'react';
import { SEOMetadata } from '../components/public/SEOMetadata';
import { Car, Home, ArrowRight, Search, AlertCircle } from 'lucide-react';

export interface NotFoundPageProps {
  onNavigate?: (page: string, params?: any) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-6">
      <SEOMetadata title="404 - Vehicle Page Not Found" description="The requested luxury vehicle page or URL could not be located." />

      <div className="w-20 h-20 rounded-3xl bg-slate-900 border border-slate-800 text-blue-400 flex items-center justify-center mx-auto shadow-2xl font-black">
        <Car className="w-10 h-10" />
      </div>

      <div className="space-y-2">
        <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block">
          404 ERROR • UNMAPPED ROUTE
        </span>
        <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight">
          Vehicle Location Off-Course
        </h1>
        <p className="text-xs md:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
          The fleet page or vehicle reservation link you are seeking has been moved or updated in our private registry.
        </p>
      </div>

      <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={() => onNavigate && onNavigate('home')}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/30 flex items-center gap-2 cursor-pointer transition-all"
        >
          <Home className="w-4 h-4" />
          <span>Return to Home</span>
        </button>

        <button
          onClick={() => onNavigate && onNavigate('cars')}
          className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-2 cursor-pointer transition-all"
        >
          <Search className="w-4 h-4" />
          <span>Browse Active Fleet</span>
        </button>
      </div>
    </div>
  );
};
