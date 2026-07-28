import React, { useState, useEffect } from 'react';
import { CustomerLayout } from '../../components/layouts/CustomerLayout';
import { useAuth } from '../../hooks/useAuth';
import { customerService } from '../../services/customer.service';
import { CustomerAgreement } from '../../types/customer';

export const CustomerAgreementsPage: React.FC<{ onNavigate?: (s: string) => void }> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [agreements, setAgreements] = useState<CustomerAgreement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Sign Modal
  const [signingAg, setSigningAg] = useState<CustomerAgreement | null>(null);
  const [signatureText, setSignatureText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [signSuccess, setSignSuccess] = useState<string | null>(null);

  const loadAgreements = async () => {
    if (!user?.id) return;
    setIsLoading(true);
    try {
      const list = await customerService.getAgreements(user.id);
      setAgreements(list);
    } catch (e) {
      console.error('Failed to load agreements:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAgreements();
  }, [user?.id]);

  const handleSignAgreement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signingAg || !user?.id || !signatureText.trim()) return;

    setIsSubmitting(true);
    try {
      await customerService.signAgreement(user.id, signingAg.id, signatureText);
      setSignSuccess(`Agreement ${signingAg.agreementNumber} successfully signed!`);
      setTimeout(() => {
        setSigningAg(null);
        setSignSuccess(null);
        setSignatureText('');
        loadAgreements();
      }, 1500);
    } catch (err) {
      alert('Failed to sign agreement');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <CustomerLayout activeSection="customer-agreements" onNavigate={onNavigate}>
      <div className="space-y-6 pb-12 max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-slate-900">Rental Agreements</h1>
            <p className="text-xs text-slate-500 mt-1">Review, sign, and download legally binding vehicle rental contracts.</p>
          </div>
          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-bold">
            E-Sign Compliant
          </span>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-32 bg-slate-200 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : agreements.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
            <span className="text-4xl block mb-2">📄</span>
            <h3 className="font-bold text-slate-800 text-base">No Rental Agreements</h3>
            <p className="text-xs text-slate-500 mt-1">Agreements are generated automatically upon reservation confirmation.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {agreements.map((ag) => (
              <div
                key={ag.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-black text-slate-900 text-sm">{ag.agreementNumber}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        ag.status === 'SIGNED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {ag.status === 'SIGNED' ? '✓ SIGNED' : 'PENDING E-SIGNATURE'}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-base">{ag.vehicleTitle} ({ag.vehiclePlate})</h3>

                  <div className="text-xs text-slate-500 space-y-0.5">
                    <p>
                      Booking Ref: <strong className="font-mono text-blue-600">{ag.bookingNumber}</strong> • Terms:{' '}
                      <strong>{ag.termsVersion}</strong>
                    </p>
                    <p>
                      Period: {ag.startDate} to {ag.endDate} • Deposit: ${ag.securityDeposit}
                    </p>
                    {ag.signedAt && (
                      <p className="text-emerald-700 font-semibold mt-1">
                        Signed on {new Date(ag.signedAt).toLocaleString()} by {ag.signatureUrl}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {ag.status === 'PENDING_SIGNATURE' ? (
                    <button
                      onClick={() => setSigningAg(ag)}
                      className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md shadow-amber-600/20 transition-all cursor-pointer"
                    >
                      Sign Contract Now
                    </button>
                  ) : (
                    <button
                      onClick={() => alert(`Downloading contract PDF for ${ag.agreementNumber}`)}
                      className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-all cursor-pointer"
                    >
                      Download Contract PDF
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* E-Sign Modal */}
        {signingAg && (
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative">
              <button
                onClick={() => setSigningAg(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 text-xl font-bold cursor-pointer"
              >
                ✕
              </button>

              <div className="mb-4">
                <span className="text-[10px] uppercase font-bold text-blue-600">Electronic Contract Signature</span>
                <h2 className="text-xl font-black text-slate-900 mt-0.5">Sign Rental Agreement</h2>
                <p className="text-xs text-slate-500">{signingAg.vehicleTitle} • Ref #{signingAg.agreementNumber}</p>
              </div>

              {signSuccess && (
                <div className="p-3 mb-4 bg-emerald-100 text-emerald-900 font-bold text-xs rounded-xl">
                  {signSuccess}
                </div>
              )}

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-600 space-y-2 max-h-40 overflow-y-auto mb-4">
                <p className="font-bold text-slate-900">Luxury Vehicle Indemnity & Rental Terms:</p>
                <p>
                  1. The renter agrees to hold full responsibility for the vehicle during the specified period from{' '}
                  {signingAg.startDate} to {signingAg.endDate}.
                </p>
                <p>2. Security deposit of ${signingAg.securityDeposit} will be authorized prior to vehicle handover.</p>
                <p>3. Fuel must be returned at equal or greater level as delivered at pickup.</p>
              </div>

              <form onSubmit={handleSignAgreement} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    Type Full Legal Name to Sign
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. Alexander Wright"
                    value={signatureText}
                    onChange={(e) => setSignatureText(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-serif italic text-base font-bold focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSigningAg(null)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/30 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? 'Signing...' : 'Submit E-Signature'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </CustomerLayout>
  );
};
