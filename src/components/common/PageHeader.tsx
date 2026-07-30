import React from 'react';

export interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, description, action }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border transition-colors duration-150">
    <div>
      <h2 className="text-2xl font-black text-foreground tracking-tight">{title}</h2>
      {description && <p className="text-xs font-medium text-muted-foreground mt-1">{description}</p>}
    </div>
    {action && <div className="flex items-center gap-2 shrink-0">{action}</div>}
  </div>
);
