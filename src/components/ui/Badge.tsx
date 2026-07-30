import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'green' | 'blue' | 'yellow' | 'red' | 'gray' | 'purple' | 'outline';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'gray', className }) => {
  const badgeVariants = {
    green: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    blue: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30',
    yellow: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
    red: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
    gray: 'bg-secondary text-secondary-foreground border-border',
    purple: 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30',
    outline: 'bg-transparent text-foreground border-border',
  };

  return (
    <span
      className={twMerge(
        clsx(
          'inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border tracking-wide whitespace-nowrap',
          badgeVariants[variant],
          className
        )
      )}
    >
      {children}
    </span>
  );
};
