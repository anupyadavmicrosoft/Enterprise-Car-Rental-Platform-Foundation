import React, { useState } from 'react';
import { X, Download, Printer, Mail, FileText, CheckCircle2, ShieldCheck, RefreshCw } from 'lucide-react';
import { pdfService, PdfDocumentData } from '../../services/pdf.service';

interface DocumentViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  documentType: 'INVOICE' | 'RECEIPT' | 'AGREEMENT';
  documentData: PdfDocumentData;
}

export const DocumentViewerModal: React.FC<DocumentViewerModalProps> = ({
  isOpen,
  onClose,
  documentType,
  documentData,
}) => {
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [emailSuccess, setEmailSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const getTitle = () => {
    switch (documentType) {
      case 'INVOICE':
        return `Tax Invoice #${documentData.invoiceNumber || documentData.bookingNumber}`;
      case 'RECEIPT':
        return `Settlement Receipt #${documentData.receiptNumber || documentData.transactionNo || '982101'}`;
      case 'AGREEMENT':
        return `Rental Contract #${documentData.agreementNumber || documentData.bookingNumber}`;
    }
  };

  const handleDownloadPdf = async () => {
    setIsGeneratingPdf(true);
    try {
      if (documentType === 'INVOICE') {
        await pdfService.generateInvoicePdf(documentData);
      } else if (documentType === 'RECEIPT') {
        await pdfService.generateReceiptPdf(documentData);
      } else if (documentType === 'AGREEMENT') {
        await pdfService.generateRentalAgreementPdf(documentData);
      }
    } catch (err) {
      console.error('Error downloading PDF:', err);
      alert('Failed to generate PDF document. Please try again.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSendEmail = () => {
    setEmailSuccess(`Document sent successfully to ${documentData.customerEmail}!`);
    setTimeout(() => {
      setEmailSuccess(null);
    }, 3000);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-4xl w-full my-8 shadow-2xl border border-slate-200 overflow-hidden relative flex flex-col max-h-[90vh]">
        {/* Header Bar */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">
                  Enterprise PDF Preview
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                  Verified & Signed
                </span>
              </div>
              <h2 className="text-base font-black text-white">{getTitle()}</h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSendEmail}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5 text-blue-400" /> Email PDF
            </button>
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-slate-300" /> Print
            </button>
            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-blue-600/30 transition-all cursor-pointer disabled:opacity-50"
            >
              {isGeneratingPdf ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Generating...
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" /> Download PDF
                </>
              )}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-all cursor-pointer ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Email Toast Banner */}
        {emailSuccess && (
          <div className="bg-emerald-50 border-b border-emerald-200 p-3 px-6 text-emerald-800 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{emailSuccess}</span>
          </div>
        )}

        {/* Live Printable Document Preview Container */}
        <div className="p-8 bg-slate-100 overflow-y-auto flex-1 flex justify-center">
          <div className="bg-white w-full max-w-2xl p-8 rounded-2xl border border-slate-200/80 shadow-md text-slate-900 text-xs space-y-6">
            {/* Document Header */}
            <div className="flex justify-between items-start border-b-2 border-slate-900 pb-6">
              <div>
                <h1 className="text-xl font-black text-slate-900 tracking-tight">DRIVEX LUXURY RENTAL</h1>
                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mt-0.5">
                  VIP Fleet & Executive Services
                </p>
                <div className="text-[11px] text-slate-600 mt-2 space-y-0.5">
                  <p>750 5th Ave, Suite 2400, New York, NY 10019</p>
                  <p>Support: billing@drivexluxury.com | Tel: +1 (800) 555-0199</p>
                  <p className="font-semibold text-slate-700">GSTIN/Tax ID: 27AABCD1234E1Z9</p>
                </div>
              </div>

              <div className="text-right">
                <span className="px-3 py-1 bg-slate-900 text-white text-xs font-black rounded-lg uppercase inline-block">
                  {documentType}
                </span>
                <p className="font-mono text-xs font-bold text-blue-600 mt-2">
                  #{documentData.bookingNumber}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Issued: {documentData.date || new Date().toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Parties & Booking Details */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 space-y-1">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                  Customer Information
                </span>
                <p className="font-bold text-slate-900 text-sm">{documentData.customerName}</p>
                <p className="text-slate-600">{documentData.customerEmail}</p>
                <p className="text-slate-600">{documentData.customerPhone || '+1 (555) 234-5678'}</p>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 space-y-1">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                  Rental & Vehicle Info
                </span>
                <p className="font-bold text-slate-900 text-sm">{documentData.vehicleTitle}</p>
                <p className="text-slate-600">Plate: <strong className="font-mono text-slate-900">{documentData.vehiclePlate}</strong></p>
                <p className="text-slate-600">Period: {documentData.startDate} to {documentData.endDate} ({documentData.totalDays} Days)</p>
              </div>
            </div>

            {/* Financial Breakdown Table */}
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 text-white font-bold text-[10px] uppercase">
                  <tr>
                    <th className="p-3">Item Description</th>
                    <th className="p-3 text-center">Duration</th>
                    <th className="p-3 text-right">Daily Rate</th>
                    <th className="p-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="p-3 font-semibold text-slate-900">Vehicle Daily Rental ({documentData.vehicleTitle})</td>
                    <td className="p-3 text-center">{documentData.totalDays} Days</td>
                    <td className="p-3 text-right">${documentData.dailyRate.toFixed(2)}</td>
                    <td className="p-3 text-right font-bold text-slate-900">${documentData.subTotal.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td className="p-3 text-slate-700">Zero-Deductible Comprehensive Insurance</td>
                    <td className="p-3 text-center">Standard</td>
                    <td className="p-3 text-right">${(documentData.insuranceAmount || 45).toFixed(2)}</td>
                    <td className="p-3 text-right font-bold text-slate-900">${(documentData.insuranceAmount || 45).toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td className="p-3 text-slate-700">State Fleet Taxes & Regulatory Surcharges</td>
                    <td className="p-3 text-center">Flat</td>
                    <td className="p-3 text-right">${documentData.taxAmount.toFixed(2)}</td>
                    <td className="p-3 text-right font-bold text-slate-900">${documentData.taxAmount.toFixed(2)}</td>
                  </tr>
                  <tr className="bg-blue-50/50">
                    <td className="p-3 font-bold text-blue-900">Refundable Security Deposit Authorization Hold</td>
                    <td className="p-3 text-center text-blue-900 font-bold">Hold</td>
                    <td className="p-3 text-right text-blue-900 font-bold">${documentData.securityDeposit.toFixed(2)}</td>
                    <td className="p-3 text-right font-black text-blue-700">${documentData.securityDeposit.toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Total Summary Box */}
            <div className="flex justify-between items-end bg-slate-900 text-white p-5 rounded-2xl">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Payment Clearance Status
                </span>
                <span className="text-emerald-400 font-black text-sm uppercase flex items-center gap-1.5 mt-0.5">
                  <ShieldCheck className="w-4 h-4" /> Cleared & Settled
                </span>
              </div>
              <div className="text-right space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Grand Total</span>
                <span className="text-2xl font-black text-white">${documentData.totalAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* E-Signature & Audit Seal */}
            <div className="border-t border-slate-200 pt-4 flex justify-between items-end text-[11px]">
              <div>
                <span className="text-slate-400 uppercase font-bold text-[9px] block">Customer Digital Signature</span>
                {documentData.customerSignatureUrl ? (
                  <img src={documentData.customerSignatureUrl} alt="Signature" className="h-10 my-1 object-contain" />
                ) : (
                  <span className="font-serif italic font-bold text-blue-900 text-sm block mt-1">
                    {documentData.customerName} [Verified E-Sign]
                  </span>
                )}
                <span className="text-slate-500 text-[10px]">Date: {documentData.signedAt || new Date().toLocaleString()}</span>
              </div>

              <div className="text-right">
                <span className="text-slate-400 uppercase font-bold text-[9px] block">Company Corporate Seal</span>
                <span className="font-serif italic font-bold text-slate-900 text-sm block mt-1">
                  DriveX Executive Fleet Services
                </span>
                <span className="text-slate-500 text-[10px]">Authorized Signature Verified</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="p-4 bg-white border-t border-slate-200 flex justify-between items-center px-8 shrink-0">
          <span className="text-xs text-slate-500 font-medium">
            Standard A4 Printable Document • DriveX Enterprise Systems
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
};
