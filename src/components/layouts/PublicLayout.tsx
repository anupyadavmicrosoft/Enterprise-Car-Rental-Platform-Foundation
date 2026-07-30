import React from 'react';
import { Header } from '../common/Header';
import { Footer } from '../common/Footer';

export interface PublicLayoutProps {
  children: React.ReactNode;
  activeSection?: string;
  onNavigate?: (s: string) => void;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children, activeSection, onNavigate }) => (
  <div className="min-h-screen flex flex-col bg-background text-foreground font-sans transition-colors duration-200">
    <Header activeSection={activeSection} onNavigate={onNavigate} />
    <main className="flex-1 max-w-[1600px] w-full mx-auto p-6 lg:p-8 space-y-6">{children}</main>
    <Footer />
  </div>
);
