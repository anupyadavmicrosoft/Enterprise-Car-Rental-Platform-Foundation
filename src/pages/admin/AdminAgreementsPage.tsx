import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/admin.service';
import { RentalAgreement } from '../../types/admin';

export const AdminAgreementsPage: React.FC = () => {
  const [agreements, setAgreements] = useState<RentalAgreement[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAgreement, setSelectedAgreement] = useState<RentalAgreement | null>(null);
  const [showPdfModal, setShowPdfModal] = useState(false);

  const loadAgreements = async () => {
    setLoading(true);
    try {
      const data = await adminService.listAgreements();
      setAgreements(data);
    } catch (err) {
      console.error('Failed to load rental agreements:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAgreements();
  }, []);

  const viewAgreementPdf = (a: RentalAgreement) => {
    setSelectedAgreement(a);
    setShowPdfModal(true);
  };

  const updateStatus = async (id: string, status: RentalAgreement['status']) => {
    try {
      await adminService.updateAgreementStatus(id, status, 'usr_admin');
      loadAgreements();
      if (selectedAgreement?.id === id) {
        setSelectedAgreement((prev) => (prev ? { ...prev, status } : null));
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update agreement status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <span className="text-xs font-black uppercase tracking-widest text-blue-600">Legal Compliance</span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-0.5">Rental Agreements & E-Signatures</h1>
          <p className="text-xs text-slate-500 mt-1">
            Audited digital contract signatures, liability waivers, security deposit terms, and terms v2.4.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500 text-xs font-bold">Loading agreements...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-black tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Agreement #</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Vehicle</th>
                  <th className="py-3 px-4">Rental Dates</th>
                  <th className="py-3 px-4">Deposit</th>
                  <th className="py-3 px-4">E-Signature Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {agreements.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-4 font-black text-slate-900">{a.agreementNumber}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-800">{a.userName}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">{a.vehicleTitle}</div>
                      <div className="text-[10px] text-slate-400">{a.vehiclePlate}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {a.startDate} to {a.endDate}
                    </td>
                    <td className="py-3.5 px-4 font-black text-slate-900">${a.securityDeposit}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-lg font-black text-[10px] uppercase ${
                          a.status === 'SIGNED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : a.status === 'PENDING_SIGNATURE'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {a.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => viewAgreementPdf(a)}
                        className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-lg cursor-pointer"
                      >
                        Preview Agreement
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* PDF Contract Viewer Modal */}
      {showPdfModal && selectedAgreement && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-blue-600">Digital Contract View</span>
                <h3 className="text-base font-black text-slate-900">{selectedAgreement.agreementNumber}</h3>
              </div>
              <button onClick={() => setShowPdfModal(false)} className="text-slate-400 text-lg font-bold">
                ✕
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-6 rounded-xl space-y-4 text-xs font-mono text-slate-800 leading-relaxed max-h-80 overflow-y-auto shadow-inner">
              <div className="text-center border-b border-slate-200 pb-3">
                <h2 className="font-bold text-sm text-slate-900">MASTER LUXURY VEHICLE RENTAL AGREEMENT</h2>
                <p className="text-[10px] text-slate-500">Terms Version: {selectedAgreement.termsVersion} • Binding Digital Contract</p>
              </div>

              <div>
                <strong>LESSOR:</strong> Enterprise Luxury Car Rental & VIP Fleet Inc.<br />
                <strong>LESSEE:</strong> {selectedAgreement.userName} ({selectedAgreement.userId})<br />
                <strong>VEHICLE:</strong> {selectedAgreement.vehicleTitle} (Plate: {selectedAgreement.vehiclePlate})<br />
                <strong>RENTAL PERIOD:</strong> {selectedAgreement.startDate} through {selectedAgreement.endDate}<br />
                <strong>TOTAL RENTAL COST:</strong> ${selectedAgreement.totalAmount}<br />
                <strong>SECURITY DEPOSIT HOLD:</strong> ${selectedAgreement.securityDeposit}
              </div>

              <div className="text-[11px] text-slate-600 space-y-2">
                <p>1. <strong>Use & Operation:</strong> Lessee agrees that vehicle shall be operated solely by verified drivers over age 25 with full comprehensive coverage insurance.</p>
                <p>2. <strong>Security Deposit:</strong> A hold of ${selectedAgreement.securityDeposit} is placed on Lessee credit card and released upon safe vehicle inspection return.</p>
                <p>3. <strong>Indemnity:</strong> Lessee assumes full responsibility for traffic violations, toll fees, and mechanical abuse beyond normal wear.</p>
              </div>

              <div className="border-t border-slate-200 pt-3 flex justify-between items-end">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase">Lessee Digital Signature</span>
                  <span className="font-bold text-blue-800 text-sm italic">{selectedAgreement.userName} [Verified E-Sign]</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block uppercase">Timestamp</span>
                  <span className="text-[10px] text-slate-600 font-bold">{selectedAgreement.signedAt || 'Awaiting Signature'}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              {selectedAgreement.status !== 'SIGNED' && (
                <button
                  onClick={() => updateStatus(selectedAgreement.id, 'SIGNED')}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl cursor-pointer"
                >
                  Mark as Force Signed
                </button>
              )}
              <button
                onClick={() => setShowPdfModal(false)}
                className="px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
