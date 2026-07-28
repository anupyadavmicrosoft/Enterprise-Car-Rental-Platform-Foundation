import React from 'react';
import { Breadcrumb } from '../components/public/Breadcrumb';
import { SEOMetadata } from '../components/public/SEOMetadata';
import { ShieldCheck, Lock, Eye, FileText } from 'lucide-react';

export interface PrivacyPageProps {
  onNavigate?: (page: string, params?: any) => void;
}

export const PrivacyPage: React.FC<PrivacyPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      <SEOMetadata
        title="Privacy Policy - Data Protection & GDPR"
        description="Enterprise Luxury's privacy policy detailing encrypted data handling, GDPR/CCPA compliance, and secure cookie preferences."
      />

      <Breadcrumb items={[{ label: 'Privacy Policy', active: true }]} onNavigate={onNavigate} />

      <div className="space-y-4 pb-6 border-b border-slate-200">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 border border-blue-200 rounded-full text-blue-700 text-[11px] font-bold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>GDPR & CCPA COMPLIANT</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">Privacy Policy</h1>
        <p className="text-xs text-slate-500">Effective Date: January 1, 2026 • Last Updated: June 15, 2026</p>
      </div>

      <div className="space-y-6 text-xs text-slate-700 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-sm font-black text-slate-900">1. Data Controller Statement</h2>
          <p>
            Enterprise Luxury Car Rental Inc. ("Enterprise Luxury", "we", "us") respects your privacy and is committed to protecting your personal information in accordance with international privacy laws, including GDPR (EU) and CCPA (California).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-black text-slate-900">2. Information We Collect</h2>
          <p>When you register, request a vehicle reservation, or contact our concierge, we collect:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Identity Information: Full legal name, date of birth, passport/driver’s license scan.</li>
            <li>Contact Information: Corporate email, personal phone number, billing address.</li>
            <li>Telemetry & Location: GPS telemetry data generated during active vehicle rental periods for safety and theft prevention.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-black text-slate-900">3. How We Use Your Data</h2>
          <p>
            Your information is strictly processed for identity verification, driver insurance underwriting, white-glove terminal dispatch coordination, and compliance with local law enforcement regulations. We never sell or lease your personal data to third-party brokers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-black text-slate-900">4. Your Data Rights</h2>
          <p>
            Under GDPR/CCPA, you have the right to request a copy of your personal data, request deletion ("Right to be Forgotten"), or restrict telemetry logging. Contact our Data Protection Officer at <strong>dpo@enterprise-luxury.com</strong>.
          </p>
        </section>
      </div>
    </div>
  );
};
