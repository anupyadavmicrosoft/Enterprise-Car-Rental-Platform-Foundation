import React from 'react';
import { Header } from '../common/Header';
import { Footer } from '../common/Footer';

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
    <Header />
    <main className="flex-1 max-w-7xl w-full mx-auto p-6">{children}</main>
    <Footer />
  </div>
);
