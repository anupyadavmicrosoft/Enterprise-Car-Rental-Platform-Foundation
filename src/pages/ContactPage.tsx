import React, { useState } from 'react';
import { Breadcrumb } from '../components/public/Breadcrumb';
import { SEOMetadata } from '../components/public/SEOMetadata';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle, ShieldCheck } from 'lucide-react';

export interface ContactPageProps {
  onNavigate?: (page: string, params?: any) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onNavigate }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    subject: 'General Inquiry',
    message: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.email || !formData.message) {
      setError('Please fill in all required fields.');
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-12">
      <SEOMetadata
        title="Contact VIP Concierge & Hub Locations"
        description="Get in touch with Enterprise Luxury's 24/7 VIP concierge team. Inquire about white-glove airport delivery, bespoke fleet reservations, or corporate rates."
      />

      <Breadcrumb items={[{ label: 'Contact Us', active: true }]} onNavigate={onNavigate} />

      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block">
          24/7 VIP CONCIERGE SUPPORT
        </span>
        <h1 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight">
          Connect With Our Executive Concierge
        </h1>
        <p className="text-xs md:text-sm text-slate-500 leading-relaxed">
          Whether arranging airport terminal tarmac drop-off or custom corporate fleet rentals, our liaisons are at your service 24 hours a day.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Contact Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 md:p-8 space-y-6 shadow-sm">
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Send an Executive Inquiry</h2>

          {submitted ? (
            <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-3">
              <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto" />
              <h3 className="text-lg font-black text-emerald-950">Inquiry Received</h3>
              <p className="text-xs text-emerald-800 leading-relaxed">
                Thank you, <strong>{formData.fullName}</strong>. A dedicated concierge manager will respond to <strong>{formData.email}</strong> within 15 minutes.
              </p>
              <button
                onClick={() => {
                  setSubmitted(false);
                  setFormData({ fullName: '', email: '', phone: '', subject: 'General Inquiry', message: '' });
                }}
                className="px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {error && <p className="text-xs font-bold text-rose-600 bg-rose-50 p-3 rounded-xl border border-rose-200">{error}</p>}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-bold text-slate-700">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lord Alexander Wright"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-bold text-slate-700">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="alexander@domain.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-bold text-slate-700">Phone / WhatsApp</label>
                  <input
                    type="tel"
                    placeholder="+1 (555) 019-2834"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-bold text-slate-700">Subject Category</label>
                  <select
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="General Inquiry">General Fleet Inquiry</option>
                    <option value="Airport Delivery">Airport Terminal Delivery Request</option>
                    <option value="Corporate Fleet">Corporate Partnership & Membership</option>
                    <option value="Chauffeur Service">Chauffeur Service Request</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block font-bold text-slate-700">Message / Request Details *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Please specify dates, preferred vehicle model, or flight numbers..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <Send className="w-4 h-4" />
                <span>Submit Inquiry to VIP Liaison</span>
              </button>
            </form>
          )}
        </div>

        {/* Global Hubs */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 space-y-4 border border-slate-800">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Phone className="w-4 h-4 text-emerald-400" /> Direct Concierge Hotlines
            </h3>
            <div className="space-y-3 text-xs text-slate-300">
              <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 flex justify-between items-center">
                <span>Americas Hub (NYC / LAX)</span>
                <strong className="text-white">+1 (800) 555-LUXURY</strong>
              </div>
              <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 flex justify-between items-center">
                <span>EMEA Hub (London / Dubai)</span>
                <strong className="text-white">+44 20 7946 0912</strong>
              </div>
              <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 flex justify-between items-center">
                <span>APAC Hub (Tokyo)</span>
                <strong className="text-white">+81 3 5555 0142</strong>
              </div>
            </div>
          </div>

          <div className="p-6 bg-slate-50 rounded-3xl border border-slate-200 space-y-3 text-xs text-slate-700">
            <h3 className="font-black text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-600" /> Flagship Headquarters
            </h3>
            <p>500 Fifth Avenue, Suite 4200, Manhattan, New York, NY 10110</p>
            <p className="text-slate-500">Open 24/7/365 for member pickup & white-glove dispatch.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
