import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/admin.service';
import { agreementService } from '../../services/agreement.service';
import { RentalAgreement } from '../../types/admin';
import { CustomerAgreement } from '../../types/customer';
import { DigitalSignatureModal } from '../../components/common/DigitalSignatureModal';
import { AgreementDetailsModal } from '../../components/common/AgreementDetailsModal';
import { pdfService } from '../../services/pdf.service';
import {
  FileText,
  Search,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Download,
  Mail,
  PenTool,
  ShieldCheck,
  Eye,
  RefreshCw,
} from 'lucide-react';

export const AdminAgreementsPage: React.FC<{ onNavigate?: (s: string) => void }> = ({ onNavigate }) => {
  const [agreements, setAgreements] = useState<RentalAgreement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Modals
  const [companySigningAg, setCompanySigningAg] = useState<RentalAgreement | null>(null);
  const [selectedAgreement, setSelectedAgreement] = useState<RentalAgreement | null>(null);

  const loadAgreements = async () => {
    setIsLoading(true);
    try {
      const list = await adminService.listAgreements();
      setAgreements(list);
    } catch (err) {
      console.error('Failed to fetch admin agreements:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAgreements();
  }, []);

  const handleCompanySignatureSave = async (signatureDataUrl: string, signerName?: string) => {
    if (!companySigningAg) return;

    try {
      const nameToUse = signerName || 'Executive Officer (DriveX)';
      await adminService.companySignAgreement(companySigningAg.id, nameToUse, signatureDataUrl);
      setCompanySigningAg(null);
      await loadAgreements();
    } catch (err) {
      console.error('Failed to apply company signature:', err);
      alert('Failed to save company e-signature.');
    }
  };

  const handleDownloadPdf = async (a: RentalAgreement) => {
    await pdfService.generateRentalAgreementPdf({
      bookingId: a.bookingId || a.id,
      bookingNumber: a.bookingId || 'BK-8901',
      agreementNumber: a.agreementNumber,
      customerName: a.customerSignerName || a.userName || 'Valued Client',
      customerEmail: 'customer@enterprise.com',
      vehicleTitle: a.vehicleTitle,
      vehiclePlate: a.vehiclePlate,
      startDate: a.startDate,
      endDate: a.endDate,
      totalDays: 3,
      dailyRate: 350,
      subTotal: a.totalAmount || 1050,
      taxAmount: 95,
      securityDeposit: a.securityDeposit,
      totalAmount: a.totalAmount,

      customerSignatureUrl: a.customerSignatureUrl,
      customerSignerName: a.customerSignerName,
      signedAt: a.customerSignedAt || a.signedAt,
      customerIpAddress: a.customerIpAddress,

      companySignatureUrl: a.companySignatureUrl,
      companySignerName: a.companySignerName,
      companySignedAt: a.companySignedAt,
      companyIpAddress: a.companyIpAddress,

      agreementStatus: a.status,
    });

    await agreementService.recordAudit(
      a.id,
      'Agreement Downloaded',
      'System Administrator',
      'ADMIN',
      'Admin downloaded official rental contract PDF.'
    );
    loadAgreements();
  };

  const filteredAgreements = agreements.filter((a) => {
    const matchesQuery =
      a.agreementNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.userName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.vehicleTitle.toLowerCase().includes(searchQuery.toLowerCase());

    if (statusFilter === 'ALL') return matchesQuery;
    return matchesQuery && a.status === statusFilter;
  });

  const getStatusBadge = (status: RentalAgreement['status']) => {
    switch (status) {
      case 'DRAFT':
        return <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full text-[10px] font-black uppercase">Draft</span>;
      case 'GENERATED':
        return <span className="px-2.5 py-1 bg-blue-100 text-blue-800 rounded-full text-[10px] font-black uppercase">Generated</span>;
      case 'PENDING_CUSTOMER_SIGNATURE':
        return (
          <span className="px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full text-[10px] font-black uppercase flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> Pending Customer Sign
          </span>
        );
      case 'CUSTOMER_SIGNED':
      case 'PENDING_COMPANY_SIGNATURE':
        return (
          <span className="px-2.5 py-1 bg-indigo-100 text-indigo-800 rounded-full text-[10px] font-black uppercase flex items-center gap-1">
            <PenTool className="w-3 h-3" /> Pending Company Sign
          </span>
        );
      case 'FULLY_SIGNED':
        return (
          <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-black uppercase flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> ✓ Fully Signed
          </span>
        );
      case 'REJECTED':
        return (
          <span className="px-2.5 py-1 bg-red-100 text-red-800 rounded-full text-[10px] font-black uppercase flex items-center gap-1">
            <XCircle className="w-3 h-3" /> Rejected
          </span>
        );
      default:
        return <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full text-[10px] font-black uppercase">{status}</span>;
    }
  };

  return (
    <div className="space-y-6 pb-12">
        {/* Header */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-blue-600 font-bold text-xs uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>E-Sign Audit & Legal Vault</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 mt-1">Rental Agreement Management</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Review customer signatures, execute company countersignatures, track audit logs, and download legal PDFs.
            </p>
          </div>

          <button
            onClick={loadAgreements}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh List
          </button>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 justify-between items-center">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search agreement #, customer, or car..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs font-bold focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
            {['ALL', 'PENDING_CUSTOMER_SIGNATURE', 'PENDING_COMPANY_SIGNATURE', 'FULLY_SIGNED', 'REJECTED'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                  statusFilter === st
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st === 'ALL'
                  ? 'All Statuses'
                  : st === 'PENDING_CUSTOMER_SIGNATURE'
                  ? 'Customer Pending'
                  : st === 'PENDING_COMPANY_SIGNATURE'
                  ? 'Company Pending'
                  : st === 'FULLY_SIGNED'
                  ? 'Fully Signed'
                  : st}
              </button>
            ))}
          </div>
        </div>

        {/* Table of Agreements */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  <th className="p-4 pl-6">Agreement & Booking</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Vehicle</th>
                  <th className="p-4">Rental Period</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400 animate-pulse font-bold">
                      Loading rental agreement contracts...
                    </td>
                  </tr>
                ) : filteredAgreements.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-12 text-center text-slate-400">
                      No agreements found matching your parameters.
                    </td>
                  </tr>
                ) : (
                  filteredAgreements.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4 pl-6">
                        <div className="font-mono font-black text-slate-900">{a.agreementNumber}</div>
                        <div className="text-[11px] text-slate-500 font-mono">Ref: #{a.bookingId}</div>
                      </td>
                      <td className="p-4">
                        <div className="font-bold text-slate-900">{a.userName}</div>
                        <div className="text-[10px] text-slate-400">{a.userId}</div>
                      </td>
                      <td className="p-4">
                        <div className="font-bold text-slate-900">{a.vehicleTitle}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{a.vehiclePlate}</div>
                      </td>
                      <td className="p-4">
                        <div className="font-medium text-slate-800">{a.startDate} to {a.endDate}</div>
                        <div className="text-[10px] text-blue-600 font-bold">Total: ${a.totalAmount} (Dep: ${a.securityDeposit})</div>
                      </td>
                      <td className="p-4">{getStatusBadge(a.status)}</td>
                      <td className="p-4 pr-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedAgreement(a)}
                            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer"
                            title="Review Agreement & Audit Log"
                          >
                            <Eye className="w-3.5 h-3.5" /> Review
                          </button>

                          {(a.status === 'PENDING_COMPANY_SIGNATURE' || a.status === 'CUSTOMER_SIGNED') && (
                            <button
                              onClick={() => setCompanySigningAg(a)}
                              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer shadow-xs"
                            >
                              <PenTool className="w-3.5 h-3.5" /> Sign as Company
                            </button>
                          )}

                          <button
                            onClick={() => handleDownloadPdf(a)}
                            className="p-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl cursor-pointer"
                            title="Download PDF"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Company Signature Dialog Modal */}
        {companySigningAg && (
          <DigitalSignatureModal
            isOpen={!!companySigningAg}
            onClose={() => setCompanySigningAg(null)}
            onSave={handleCompanySignatureSave}
            documentTitle={`Company Countersignature: ${companySigningAg.vehicleTitle}`}
            documentNumber={companySigningAg.agreementNumber}
            signerName="Executive Director (DriveX)"
          />
        )}

        {/* Full Agreement Review & Audit History Modal */}
        {selectedAgreement && (
          <AgreementDetailsModal
            isOpen={!!selectedAgreement}
            onClose={() => setSelectedAgreement(null)}
            agreement={selectedAgreement as CustomerAgreement}
            role="ADMIN"
            onCompanySignClick={() => {
              const ag = selectedAgreement;
              setSelectedAgreement(null);
              setCompanySigningAg(ag);
            }}
            onRefresh={loadAgreements}
          />
        )}
      </div>
  );
};
