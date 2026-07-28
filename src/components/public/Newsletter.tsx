import React, { useState } from 'react';
import { Mail, CheckCircle, ShieldCheck, Sparkles, Send } from 'lucide-react';

export interface NewsletterProps {
  className?: string;
}

export const Newsletter: React.FC<NewsletterProps> = ({ className = '' }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setError('Please provide a valid corporate email address.');
      return;
    }
    setError(null);
    setSubscribed(true);
  };

  return (
    <div className={`bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 text-white rounded-3xl p-8 md:p-12 relative overflow-hidden border border-slate-700/60 shadow-2xl ${className}`}>
      {/* Decorative Glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-2xl mx-auto text-center space-y-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 border border-blue-400/30 rounded-full text-blue-400 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>ENTERPRISE VIP CONCIERGE INSIDER</span>
        </div>

        <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white">
          Receive Exclusive Supercar Releases & VIP Rates
        </h2>
        <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
          Join our private registry to receive advance notifications on rare supercar arrivals, seasonal rate discounts, and priority airport terminal delivery invitations.
        </p>

        {subscribed ? (
          <div className="p-4 bg-emerald-500/20 border border-emerald-500/40 rounded-2xl text-emerald-300 text-xs font-bold flex items-center justify-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-400" />
            <span>Welcome to the VIP Registry! Confirmation invitation sent to {email}.</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2 max-w-lg mx-auto">
              <div className="relative flex-1">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder="Enter your executive email..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
              >
                <span>Join VIP Registry</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>

            {error && <p className="text-xs text-rose-400 font-semibold">{error}</p>}
          </form>
        )}

        <div className="flex flex-wrap items-center justify-center gap-6 text-[11px] text-slate-400 pt-2 border-t border-slate-800/80">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-400" /> Zero Spam Guarantee
          </span>
          <span>•</span>
          <span>Unsubscribe Anytime</span>
          <span>•</span>
          <span>GDPR / CCPA Compliant</span>
        </div>
      </div>
    </div>
  );
};
