import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export interface StatsCardProps {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  icon?: React.ReactNode;
  subtitle?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  change,
  isPositive = true,
  icon,
  subtitle,
}) => (
  <div className="bg-card text-card-foreground border border-border rounded-2xl p-5 shadow-xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 relative overflow-hidden group">
    {/* Decorative background glow on hover */}
    <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-primary/5 rounded-full blur-xl group-hover:bg-primary/10 transition-colors pointer-events-none" />

    <div className="flex items-center justify-between mb-3">
      <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{title}</span>
      {icon && (
        <div className="w-9 h-9 rounded-xl bg-secondary text-foreground flex items-center justify-center font-bold shadow-2xs border border-border shrink-0">
          {icon}
        </div>
      )}
    </div>

    <div className="flex items-baseline justify-between gap-2">
      <div className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">{value}</div>

      {/* Mini sparkline chart SVG placeholder */}
      <svg className="w-16 h-8 text-primary/30 shrink-0" viewBox="0 0 60 20" fill="none">
        <path
          d={isPositive ? "M2 18 L15 12 L30 14 L45 5 L58 2" : "M2 2 L15 8 L30 6 L45 15 L58 18"}
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>

    <div className="flex items-center justify-between mt-3 pt-2 border-t border-border/60 text-xs">
      {change && (
        <span
          className={`font-extrabold flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] ${
            isPositive
              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
              : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30'
          }`}
        >
          {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {change}
        </span>
      )}
      {subtitle && <span className="text-muted-foreground text-[11px] font-mono">{subtitle}</span>}
    </div>
  </div>
);
