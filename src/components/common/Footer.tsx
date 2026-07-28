import React from 'react';

export const Footer: React.FC = () => (
  <footer className="bg-slate-900 text-slate-400 text-xs py-8 px-6 border-t border-slate-800">
    <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
      <div>
        <p className="font-semibold text-slate-200">DriveX Enterprise Fleet Architecture Platform</p>
        <p className="text-[11px] text-slate-500 mt-0.5">Production Architecture & Security Specifications</p>
      </div>
      <div className="flex gap-6 text-[11px]">
        <span>Strict RBAC</span>
        <span>Repository Pattern</span>
        <span>Supabase Storage</span>
        <span>Prisma ORM</span>
      </div>
    </div>
  </footer>
);
