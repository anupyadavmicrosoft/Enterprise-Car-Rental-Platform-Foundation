import React from 'react';

export const LoadingSpinner: React.FC<{ label?: string }> = ({ label = 'Loading application architecture...' }) => (
  <div className="flex flex-col items-center justify-center p-12 text-center">
    <div className="w-10 h-10 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin mb-4" />
    <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">{label}</span>
  </div>
);
