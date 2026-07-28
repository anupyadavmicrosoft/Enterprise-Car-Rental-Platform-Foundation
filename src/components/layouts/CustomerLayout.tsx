import React from 'react';
import { Header } from '../common/Header';
import { Sidebar } from '../common/Sidebar';
import { Footer } from '../common/Footer';
import { ProtectedRoute } from '../auth/ProtectedRoute';
import { USER_ROLES } from '../../constants/roles';

export const CustomerLayout: React.FC<{
  children: React.ReactNode;
  activeSection?: string;
  onNavigate?: (s: string) => void;
}> = ({ children, activeSection, onNavigate }) => (
  <ProtectedRoute requiredRole={USER_ROLES.CUSTOMER}>
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header />
      <div className="flex-1 flex">
        <Sidebar activeSection={activeSection} onNavigate={onNavigate} />
        <main className="flex-1 p-8 max-w-7xl mx-auto">{children}</main>
      </div>
      <Footer />
    </div>
  </ProtectedRoute>
);
