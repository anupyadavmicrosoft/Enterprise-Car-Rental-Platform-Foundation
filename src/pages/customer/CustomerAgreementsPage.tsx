import React, { useState, useEffect } from 'react';
import { CustomerLayout } from '../../components/layouts/CustomerLayout';
import { useAuth } from '../../hooks/useAuth';
import { customerService } from '../../services/customer.service';
import { agreementService } from '../../services/agreement.service';
import { CustomerAgreement } from '../../types/customer';
import { DigitalSignatureModal } from '../../components/common/DigitalSignatureModal';
import { AgreementDetailsModal } from '../../components/common/AgreementDetailsModal';
import { pdfService } from '../../services/pdf.service';
import { ShieldCheck, FileCheck, PenTool, Eye, Download, Search, CheckCircle2, AlertCircle, XCircle } from 'lucide-react';

export const CustomerAgreementsPage: React.FC<{ onNavigate?: (s: string) => void }> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [agreements, setAgreements] = useState<CustomerAgreement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Modals
  const [signingAg, setSigningAg] = useState<CustomerAgreement | null>(null);
  const [detailAg, setDetailAg] = useState<CustomerAgreement | null>(null);

  const loadAgreements = async () => {
    if (!user?.id) return;
    setIsLoading(true);
    try {
      const list = await customerService.getAgreements(user.id);
      setAgreements(list);
    } catch (e) {
      console.error('Failed to load customer agreements:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAgreements();
  }, [user?.id]);

  const handleSaveCustomerSignature = async (signatureDataUrl: string, signerName?: string) => {
    if (!signingAg || !user?.id) return;

    try {
      const nameToUse = signerName || (user.profile ? `${user.profile.firstName} ${user.profile.lastName}` : 'Valued Renter');
      await customerService.signAgreement(user.id, signingAg.id, signatureDataUrl, nameToUse);

      setSigningAg(null);
      await loadAgreements();
    } catch (err) {
      console.error('Failed to save signature:', err);
      alert('Failed to save digital signature.');
    }
  };

  const handleDownloadPdf = async (ag: CustomerAgreement) => {
    await pdfService.generateRentalAgreementPdf({
      bookingId: ag.bookingNumber,
      bookingNumber: ag.bookingNumber,
      agreementNumber: ag.agreementNumber,
      customerName: ag.customerSignerName || (user?.profile ? `${user.profile.firstName} ${user.profile.lastName}` : 'Valued Client'),
      customerEmail: user?.email || 'customer@enterprise.com',
      vehicleTitle: ag.vehicleTitle,
      vehiclePlate: ag.vehiclePlate,
      startDate: ag.startDate,
      endDate: ag.endDate,
      totalDays: 3,
      dailyRate: ag.dailyRate || 350,
      subTotal: ag.totalAmount || 1050,
      taxAmount: 93,
      securityDeposit: ag.securityDeposit,
      totalAmount: ag.totalAmount,

      customerSignatureUrl: ag.customerSignatureUrl,
      customerSignerName: ag.customerSignerName,
      signedAt: ag.customerSignedAt || ag.signedAt,
      customerIpAddress: ag.customerIpAddress,

      companySignatureUrl: ag.companySignatureUrl,
      companySignerName: ag.companySignerName,
      companySignedAt: ag.companySignedAt,
      companyIpAddress: ag.companyIpAddress,

      agreementStatus: ag.status,
    });

    await agreementService.recordAudit(
      ag.id,
      'Agreement Downloaded',
      user?.profile ? `${user.profile.firstName} ${user.profile.lastName}` : 'Customer',
      'CUSTOMER',
      'Customer downloaded agreement PDF.'
    );
    loadAgreements();
  };

  const filteredAgreements = agreements.filter((ag) => {
    const matchesSearch =
      ag.agreementNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ag.bookingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ag.vehicleTitle.toLowerCase().includes(searchQuery.toLowerCase());

    if (statusFilter === 'ALL') return matchesSearch;
    return matchesSearch && ag.status === statusFilter;
  });

  const getStatusBadge = (status: CustomerAgreement['status']) => {
    switch (status) {
      case 'PENDING_CUSTOMER_SIGNATURE':
        return (
          <span className="px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full text-[10px] font-black uppercase flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> Pending Your Signature
          </span>
        );
      case 'PENDING_COMPANY_SIGNATURE':
      case 'CUSTOMER_SIGNED':
        return (
          <span className="px-2.5 py-1 bg-indigo-100 text-indigo-800 rounded-full text-[10px] font-black uppercase flex items-center gap-1">
            <FileCheck className="w-3 h-3" /> Customer Signed (Awaiting Company)
          </span>
        );
      case 'FULLY_SIGNED':
        return (
          <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-black uppercase flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> ✓ Fully Signed & Executed
          </span>
        );
      case 'REJECTED':
        return (
          <span className="px-2.5 py-1 bg-red-100 text-red-800 rounded-full text-[10px] font-black uppercase flex items-center gap-1">
            <XCircle className="w-3 h-3" /> Rejected
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full text-[10px] font-black uppercase">
            {status}
          </span>
        );
    }
  };

  return (
    <CustomerLayout activeSection="customer-agreements" onNavigate={onNavigate}>
      <div className="space-y-6 pb-12 max-w-5xl mx-auto">
        {/* Header */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-blue-600 font-bold text-xs uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>E-Sign & Compliance Vault</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 mt-1">Rental Contracts & Agreements</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Review, sign, track audit trail history, and download official legally binding agreements.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="px-3 py-1.5 bg-blue-50 border border-blue-200 text-blue-800 rounded-xl text-xs font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-600" /> ESIGN & eIDAS Compliant
            </span>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 justify-between items-center">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search agreement or vehicle..."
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
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st === 'ALL'
                  ? 'All Contracts'
                  : st === 'PENDING_CUSTOMER_SIGNATURE'
                  ? 'To Sign'
                  : st === 'PENDING_COMPANY_SIGNATURE'
                  ? 'Pending Company'
                  : st === 'FULLY_SIGNED'
                  ? 'Fully Signed'
                  : st}
              </button>
            ))}
          </div>
        </div>

        {/* Agreements List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-32 bg-slate-200 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : filteredAgreements.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
            <span className="text-4xl block mb-2">📄</span>
            <h3 className="font-bold text-slate-800 text-base">No Rental Agreements Found</h3>
            <p className="text-xs text-slate-500 mt-1">Agreements are auto-generated upon booking submission.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAgreements.map((ag) => (
              <div
                key={ag.id}
                className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-slate-300 transition-all"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-mono font-black text-slate-900 text-sm">{ag.agreementNumber}</span>
                    {getStatusBadge(ag.status)}
                  </div>

                  <h3 className="font-black text-slate-900 text-base">{ag.vehicleTitle}</h3>

                  <div className="text-xs text-slate-500 space-y-1">
                    <p>
                      Booking Ref: <strong className="font-mono text-blue-600">#{ag.bookingNumber}</strong> • Plate: <strong>{ag.vehiclePlate}</strong>
                    </p>
                    <p>
                      Rental Period: <strong>{ag.startDate}</strong> to <strong>{ag.endDate}</strong> • Security Deposit: <strong>${ag.securityDeposit}</strong>
                    </p>
                    {ag.customerSignedAt && (
                      <p className="text-emerald-700 font-semibold text-[11px] flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Customer E-Signed on {new Date(ag.customerSignedAt).toLocaleString()} ({ag.customerSignerName})
                      </p>
                    )}
                    {ag.companySignedAt && (
                      <p className="text-blue-700 font-semibold text-[11px] flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> Company Countersigned on {new Date(ag.companySignedAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                  {ag.status === 'PENDING_CUSTOMER_SIGNATURE' && (
                    <button
                      onClick={() => setSigningAg(ag)}
                      className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md shadow-amber-600/20 flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <PenTool className="w-4 h-4" /> Sign Agreement
                    </button>
                  )}

                  <button
                    onClick={() => setDetailAg(ag)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-4 h-4" /> Review & History
                  </button>

                  <button
                    onClick={() => handleDownloadPdf(ag)}
                    className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> Download PDF
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Digital Signature Dialog */}
        {signingAg && (
          <DigitalSignatureModal
            isOpen={!!signingAg}
            onClose={() => setSigningAg(null)}
            onSave={handleSaveCustomerSignature}
            documentTitle={`Rental Agreement: ${signingAg.vehicleTitle}`}
            documentNumber={signingAg.agreementNumber}
            signerName={user?.profile ? `${user.profile.firstName} ${user.profile.lastName}` : 'Alexander Wright'}
          />
        )}

        {/* Agreement Details & Audit History Modal */}
        {detailAg && (
          <AgreementDetailsModal
            isOpen={!!detailAg}
            onClose={() => setDetailAg(null)}
            agreement={detailAg}
            role="CUSTOMER"
            onSignClick={() => {
              const targetAg = detailAg;
              setDetailAg(null);
              setSigningAg(targetAg);
            }}
            onRefresh={loadAgreements}
          />
        )}
      </div>
    </CustomerLayout>
  );
};
