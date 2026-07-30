import React from 'react';

export const Footer: React.FC = () => (
  <footer className="bg-card text-muted-foreground text-xs py-8 px-6 border-t border-border transition-colors duration-200">
    <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
      <div>
        <p className="font-semibold text-foreground">DriveX Enterprise Fleet Architecture Platform</p>
        <p className="text-[11px] text-muted-foreground mt-0.5">Production Architecture & Security Specifications</p>
      </div>
      <div className="flex gap-6 text-[11px] text-muted-foreground font-medium">
        <span>Strict RBAC</span>
        <span>Repository Pattern</span>
        <span>Supabase Storage</span>
        <span>Prisma ORM</span>
      </div>
    </div>
  </footer>
);
