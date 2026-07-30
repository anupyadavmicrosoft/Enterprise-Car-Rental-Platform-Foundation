import React from 'react';
import { Header } from '../common/Header';
import { Sidebar } from '../common/Sidebar';
import { Footer } from '../common/Footer';
import { ProtectedRoute } from '../auth/ProtectedRoute';
import { USER_ROLES } from '../../constants/roles';

export const AdminLayout: React.FC<{
  children: React.ReactNode;
  activeSection?: string;
  onNavigate?: (s: string) => void;
}> = ({ children, activeSection, onNavigate }) => (
  <ProtectedRoute requiredRole={USER_ROLES.ADMIN}>
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 font-sans antialiased selection:bg-zinc-900 selection:text-white transition-colors duration-200">
      <Header />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar activeSection={activeSection} onNavigate={onNavigate} />
        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full overflow-y-auto">{children}</main>
      </div>
      <Footer />
    </div>
  </ProtectedRoute>
);
