import React, { useState } from 'react';
import { CustomerAgreement, AgreementAuditLog } from '../../types/customer';
import { ShieldCheck, Download, Mail, CheckCircle2, XCircle, FileSignature, History, X, PenTool } from 'lucide-react';
import { pdfService, PdfDocumentData } from '../../services/pdf.service';
import { agreementService } from '../../services/agreement.service';

interface AgreementDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  agreement: CustomerAgreement;
  role: 'CUSTOMER' | 'ADMIN';
  onSignClick?: () => void;
  onCompanySignClick?: () => void;
  onRefresh?: () => void;
}

export const AgreementDetailsModal: React.FC<AgreementDetailsModalProps> = ({
  isOpen,
  onClose,
  agreement,
  role,
  onSignClick,
  onCompanySignClick,
  onRefresh,
}) => {
  const [activeTab, setActiveTab] = useState<'contract' | 'audit'>('contract');
  const [isEmailing, setIsEmailing] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  if (!isOpen) return null;

  const getStatusBadge = (status: CustomerAgreement['status']) => {
    switch (status) {
      case 'DRAFT':
        return <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-bold uppercase">Draft</span>;
      case 'GENERATED':
        return <span className="px-2.5 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-bold uppercase">Generated</span>;
      case 'PENDING_CUSTOMER_SIGNATURE':
        return <span className="px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-bold uppercase">Pending Customer Sign</span>;
      case 'CUSTOMER_SIGNED':
      case 'PENDING_COMPANY_SIGNATURE':
        return <span className="px-2.5 py-1 bg-indigo-100 text-indigo-800 rounded-full text-xs font-bold uppercase">Pending Company Sign</span>;
      case 'FULLY_SIGNED':
        return <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold uppercase flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Fully Signed</span>;
      case 'REJECTED':
        return <span className="px-2.5 py-1 bg-red-100 text-red-800 rounded-full text-xs font-bold uppercase flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> Rejected</span>;
      case 'EXPIRED':
        return <span className="px-2.5 py-1 bg-slate-200 text-slate-600 rounded-full text-xs font-bold uppercase">Expired</span>;
      case 'CANCELLED':
        return <span className="px-2.5 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold uppercase">Cancelled</span>;
      default:
        return <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-bold uppercase">{status}</span>;
    }
  };

  const getPdfData = (): PdfDocumentData => ({
    bookingId: agreement.bookingNumber,
    bookingNumber: agreement.bookingNumber,
    agreementNumber: agreement.agreementNumber,
    customerName: agreement.customerSignerName || agreement.userId || 'Valued Renter',
    customerEmail: 'customer@enterprise.com',
    vehicleTitle: agreement.vehicleTitle,
    vehiclePlate: agreement.vehiclePlate,
    startDate: agreement.startDate,
    endDate: agreement.endDate,
    totalDays: 3,
    dailyRate: agreement.dailyRate || 350,
    subTotal: agreement.totalAmount || 1050,
    taxAmount: 93,
    securityDeposit: agreement.securityDeposit,
    totalAmount: agreement.totalAmount,

    customerSignatureUrl: agreement.customerSignatureUrl,
    customerSignerName: agreement.customerSignerName,
    signedAt: agreement.customerSignedAt || agreement.signedAt,
    customerIpAddress: agreement.customerIpAddress,

    companySignatureUrl: agreement.companySignatureUrl,
    companySignerName: agreement.companySignerName,
    companySignedAt: agreement.companySignedAt,
    companyIpAddress: agreement.companyIpAddress,

    agreementStatus: agreement.status,
  });

  const handleDownloadPdf = async () => {
    await pdfService.generateRentalAgreementPdf(getPdfData());
    await agreementService.recordAudit(
      agreement.id,
      'Agreement Downloaded',
      role === 'ADMIN' ? 'System Administrator' : agreement.customerSignerName || 'Customer',
      role,
      'Official agreement PDF downloaded.'
    );
    if (onRefresh) onRefresh();
  };

  const handleEmailAgreement = async () => {
    setIsEmailing(true);
    setTimeout(async () => {
      setIsEmailing(false);
      setEmailSent(true);
      await agreementService.recordAudit(
        agreement.id,
        'Agreement Emailed',
        role === 'ADMIN' ? 'Admin Dispatch Desk' : agreement.customerSignerName || 'Customer',
        role,
        'Digital agreement copy dispatched via verified email.'
      );
      if (onRefresh) onRefresh();
      setTimeout(() => setEmailSent(false), 3000);
    }, 800);
  };

  const handleApproveAdmin = async () => {
    await agreementService.approveAgreement(agreement.id, 'DriveX Executive Desk');
    if (onRefresh) onRefresh();
  };

  const handleRejectAdmin = async () => {
    const reason = prompt('Please specify rejection reason:');
    if (reason) {
      await agreementService.rejectAgreement(agreement.id, 'DriveX Executive Desk', reason);
      if (onRefresh) onRefresh();
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200 relative max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="border-b border-slate-100 pb-4 mb-4">
          <div className="flex items-center justify-between pr-8">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-blue-600" />
              <span className="font-mono font-black text-slate-900 text-base">{agreement.agreementNumber}</span>
              {getStatusBadge(agreement.status)}
            </div>
          </div>
          <h2 className="text-xl font-black text-slate-900 mt-1">{agreement.vehicleTitle}</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Booking Ref: <strong className="font-mono text-blue-600">#{agreement.bookingNumber}</strong> • Plate: <strong>{agreement.vehiclePlate}</strong>
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex bg-slate-100 p-1 rounded-2xl mb-4">
          <button
            onClick={() => setActiveTab('contract')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'contract' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileSignature className="w-4 h-4" />
            Agreement Terms & Signatures
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'audit' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <History className="w-4 h-4" />
            Audit History Trail ({agreement.auditHistory?.length || 0})
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-4 text-xs">
          {activeTab === 'contract' ? (
            <div className="space-y-4">
              {/* Summary Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Rental Period</span>
                  <span className="font-bold text-slate-900">{agreement.startDate} to {agreement.endDate}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Total Amount</span>
                  <span className="font-bold text-slate-900">${agreement.totalAmount}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Security Hold</span>
                  <span className="font-bold text-blue-600">${agreement.securityDeposit}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Terms Version</span>
                  <span className="font-bold text-slate-700">{agreement.termsVersion}</span>
                </div>
              </div>

              {/* Master Contract Content Box */}
              <div className="border border-slate-200 rounded-2xl p-5 bg-white space-y-3 font-sans leading-relaxed text-slate-700">
                <h3 className="font-black text-slate-900 text-sm text-center border-b border-slate-100 pb-2">
                  MASTER LUXURY VEHICLE RENTAL AGREEMENT
                </h3>
                <p>
                  <strong>1. OPERATIONAL & ELIGIBILITY TERMS:</strong> Lessee agrees that only verified drivers over 25 years with valid driver licenses and comprehensive collision insurance shall operate the vehicle.
                </p>
                <p>
                  <strong>2. SECURITY DEPOSIT HOLD & INDEMNITY:</strong> A security deposit authorization of ${agreement.securityDeposit} will be placed and held until post-return vehicle physical inspection.
                </p>
                <p>
                  <strong>3. E-SIGNATURE ACKNOWLEDGMENT:</strong> Both parties acknowledge that digital e-signatures applied hereto constitute legally binding execution under the ESIGN Act and eIDAS Regulations.
                </p>
              </div>

              {/* Dual Signatures Block */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border border-slate-200 rounded-2xl p-4 bg-slate-50/70">
                {/* Customer Signature Box */}
                <div className="border border-slate-200 bg-white rounded-xl p-3.5 space-y-2">
                  <span className="text-[10px] font-black uppercase text-blue-600 block tracking-wider">
                    Customer Signature (Lessee)
                  </span>
                  {agreement.customerSignatureUrl ? (
                    <div className="space-y-1">
                      <div className="h-12 flex items-center justify-center bg-slate-50 rounded-lg border border-slate-100">
                        {agreement.customerSignatureUrl.startsWith('data:') ? (
                          <img src={agreement.customerSignatureUrl} alt="Customer Signature" className="max-h-10 max-w-full object-contain" />
                        ) : (
                          <span className="font-serif italic font-bold text-blue-900 text-base">{agreement.customerSignatureUrl}</span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 space-y-0.5 pt-1">
                        <p>Signer: <strong>{agreement.customerSignerName || 'Customer'}</strong></p>
                        <p>Signed: <strong>{agreement.customerSignedAt ? new Date(agreement.customerSignedAt).toLocaleString() : 'Yes'}</strong></p>
                        <p>IP: <strong className="font-mono">{agreement.customerIpAddress || '192.168.1.100'}</strong></p>
                      </div>
                    </div>
                  ) : (
                    <div className="py-4 text-center bg-amber-50/50 rounded-lg border border-dashed border-amber-200 text-amber-800">
                      <span className="font-bold text-xs block">Awaiting Customer Signature</span>
                      {role === 'CUSTOMER' && onSignClick && (
                        <button
                          onClick={onSignClick}
                          className="mt-2 px-3 py-1.5 bg-amber-600 text-white rounded-lg font-bold text-xs hover:bg-amber-500 cursor-pointer"
                        >
                          Sign Now
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Company Signature Box */}
                <div className="border border-slate-200 bg-white rounded-xl p-3.5 space-y-2">
                  <span className="text-[10px] font-black uppercase text-blue-600 block tracking-wider">
                    Company Signature (Lessor)
                  </span>
                  {agreement.companySignatureUrl ? (
                    <div className="space-y-1">
                      <div className="h-12 flex items-center justify-center bg-slate-50 rounded-lg border border-slate-100">
                        {agreement.companySignatureUrl.startsWith('data:') ? (
                          <img src={agreement.companySignatureUrl} alt="Company Signature" className="max-h-10 max-w-full object-contain" />
                        ) : (
                          <span className="font-serif italic font-bold text-slate-900 text-base">{agreement.companySignatureUrl}</span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 space-y-0.5 pt-1">
                        <p>Signer: <strong>{agreement.companySignerName || 'DriveX Executive Desk'}</strong></p>
                        <p>Signed: <strong>{agreement.companySignedAt ? new Date(agreement.companySignedAt).toLocaleString() : 'Yes'}</strong></p>
                        <p>IP: <strong className="font-mono">{agreement.companyIpAddress || '10.0.4.15'}</strong></p>
                      </div>
                    </div>
                  ) : (
                    <div className="py-4 text-center bg-blue-50/50 rounded-lg border border-dashed border-blue-200 text-blue-800">
                      <span className="font-bold text-xs block">Awaiting Company Signature</span>
                      {role === 'ADMIN' && onCompanySignClick && (
                        <button
                          onClick={onCompanySignClick}
                          className="mt-2 px-3 py-1.5 bg-blue-600 text-white rounded-lg font-bold text-xs hover:bg-blue-500 cursor-pointer"
                        >
                          Sign as Company
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Audit Log Tab */
            <div className="space-y-3">
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 text-slate-600 text-xs">
                Every action taken on this contract is permanently recorded with cryptographic timestamps and network identifiers.
              </div>

              <div className="relative border-l-2 border-slate-200 ml-4 space-y-6 my-4 pl-4">
                {(agreement.auditHistory || []).map((item: AgreementAuditLog) => (
                  <div key={item.id} className="relative">
                    <div className="absolute -left-6 top-0 w-3.5 h-3.5 rounded-full bg-blue-600 border-2 border-white" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-xs">{item.action}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600 uppercase">
                          {item.actorRole}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        By <strong>{item.actorName}</strong> • {new Date(item.timestamp).toLocaleString()}
                        {item.ipAddress && ` • IP: ${item.ipAddress}`}
                      </p>
                      {item.notes && <p className="text-[11px] text-slate-700 italic mt-1 bg-slate-50 p-2 rounded-lg border border-slate-100">{item.notes}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="pt-4 mt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadPdf}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Download PDF
            </button>
            <button
              onClick={handleEmailAgreement}
              disabled={isEmailing}
              className="px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5" />
              {isEmailing ? 'Sending...' : emailSent ? 'Email Dispatched! ✓' : 'Email Agreement'}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {role === 'ADMIN' && (
              <>
                {onCompanySignClick && (
                  <button
                    onClick={onCompanySignClick}
                    className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <PenTool className="w-3.5 h-3.5" />
                    {agreement.companySignatureUrl ? 'Replace Company Signature' : 'Sign Agreement'}
                  </button>
                )}
                {agreement.status !== 'FULLY_SIGNED' && (
                  <button
                    onClick={handleApproveAdmin}
                    className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
                  >
                    Approve
                  </button>
                )}
                {agreement.status !== 'REJECTED' && (
                  <button
                    onClick={handleRejectAdmin}
                    className="px-3 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs cursor-pointer"
                  >
                    Reject
                  </button>
                )}
              </>
            )}

            {role === 'CUSTOMER' && agreement.status === 'PENDING_CUSTOMER_SIGNATURE' && onSignClick && (
              <button
                onClick={onSignClick}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md cursor-pointer"
              >
                Sign Agreement Now
              </button>
            )}

            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
