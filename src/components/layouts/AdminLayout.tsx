import React from 'react';
import { Header } from '../common/Header';
import { Sidebar } from '../common/Sidebar';
import { Footer } from '../common/Footer';
import { ProtectedRoute } from '../auth/ProtectedRoute';
import { USER_ROLES } from '../../constants/roles';

export interface AdminLayoutProps {
  children: React.ReactNode;
  activeSection?: string;
  onNavigate?: (s: string) => void;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children, activeSection, onNavigate }) => (
  <ProtectedRoute requiredRole={USER_ROLES.ADMIN} onNavigate={onNavigate}>
    <div className="min-h-screen flex flex-col bg-background text-foreground font-sans antialiased selection:bg-primary selection:text-primary-foreground transition-colors duration-200">
      <Header activeSection={activeSection} onNavigate={onNavigate} />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar activeSection={activeSection} onNavigate={onNavigate} />
        <main className="flex-1 p-6 lg:p-8 max-w-[1600px] w-full mx-auto overflow-y-auto space-y-6">
          {children}
        </main>
      </div>
      <Footer />
    </div>
  </ProtectedRoute>
);
