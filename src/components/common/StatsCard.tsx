import React from 'react';

export interface StatsCardProps {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  icon?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({ title, value, change, isPositive = true, icon }) => (
  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
    <div className="flex items-center justify-between mb-2">
      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{title}</span>
      {icon && <span className="text-lg">{icon}</span>}
    </div>
    <div className="text-2xl font-black text-slate-900 tracking-tight">{value}</div>
    {change && (
      <div className={`text-xs font-semibold mt-2 ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
        {isPositive ? '↑' : '↓'} {change}
      </div>
    )}
  </div>
);
