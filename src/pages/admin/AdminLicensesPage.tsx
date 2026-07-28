import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/admin.service';
import { DriverLicenseVerification } from '../../types/admin';

export const AdminLicensesPage: React.FC = () => {
  const [licenses, setLicenses] = useState<DriverLicenseVerification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [selectedLicense, setSelectedLicense] = useState<DriverLicenseVerification | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showModal, setShowModal] = useState(false);

  const loadLicenses = async () => {
    setLoading(true);
    try {
      const data = await adminService.listLicenses(filterStatus);
      setLicenses(data);
    } catch (err) {
      console.error('Failed to load licenses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLicenses();
  }, [filterStatus]);

  const handleVerify = async (id: string, approve: boolean) => {
    try {
      await adminService.verifyLicense(id, approve, rejectionReason, 'usr_admin');
      setShowModal(false);
      setRejectionReason('');
      loadLicenses();
    } catch (err: any) {
      alert(err.message || 'Verification update failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <span className="text-xs font-black uppercase tracking-widest text-blue-600">Verification Queue</span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-0.5">Driver License Verification</h1>
          <p className="text-xs text-slate-500 mt-1">
            Review client identification documents, verify expiration dates, and authorize driving privileges.
          </p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
        <span className="text-xs font-bold text-slate-700">Filter Verification Queue:</span>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-slate-700"
        >
          <option value="ALL">All Documents</option>
          <option value="PENDING">Pending Review</option>
          <option value="VERIFIED">Verified</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500 text-xs font-bold">Loading license verifications...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-black tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">License Number</th>
                  <th className="py-3 px-4">Country / State</th>
                  <th className="py-3 px-4">Expiry Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {licenses.map((lic) => (
                  <tr key={lic.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      <div>{lic.userName}</div>
                      <div className="text-[10px] text-slate-400">{lic.userEmail}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800">{lic.licenseNumber}</td>
                    <td className="py-3.5 px-4 text-slate-700">{lic.issueCountry}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-700">{lic.expiryDate}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-lg font-black text-[10px] uppercase ${
                          lic.status === 'VERIFIED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : lic.status === 'PENDING'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {lic.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => {
                          setSelectedLicense(lic);
                          setShowModal(true);
                        }}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg cursor-pointer"
                      >
                        Inspect & Verify
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* License Inspection Modal */}
      {showModal && selectedLicense && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-blue-600">License Verification Document</span>
                <h3 className="text-base font-black text-slate-900">{selectedLicense.userName}</h3>
              </div>
              <button onClick={() => setShowModal(false)} className="text-slate-400 text-lg font-bold">
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div className="rounded-xl overflow-hidden border border-slate-200 shadow-inner max-h-48">
                <img src={selectedLicense.documentFrontUrl || 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80'} alt="Driver License Document" className="w-full h-48 object-cover" />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-xl">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">License Number</span>
                  <span className="font-mono font-bold text-slate-900">{selectedLicense.licenseNumber}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Expiry Date</span>
                  <span className="font-bold text-slate-900">{selectedLicense.expiryDate}</span>
                </div>
              </div>

              {selectedLicense.status === 'REJECTED' && selectedLicense.rejectionReason && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
                  <strong>Rejection Reason:</strong> {selectedLicense.rejectionReason}
                </div>
              )}

              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                  Rejection Notes (If declining)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Image blurry or expired date"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => handleVerify(selectedLicense.id, false)}
                className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                Reject License
              </button>
              <button
                onClick={() => handleVerify(selectedLicense.id, true)}
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
              >
                Approve & Verify
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
