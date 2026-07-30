import React, { useState } from 'react';
import { Booking } from '../../types/booking';
import {
  ShieldCheck,
  ZoomIn,
  Download,
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileText,
  ExternalLink,
  RotateCw,
  Eye,
  X,
  FileQuestion,
} from 'lucide-react';

interface DriverDocumentsProps {
  booking: Booking;
  onVerifyDoc?: (
    docKey: 'licenseFront' | 'licenseBack' | 'governmentId' | 'passport' | 'selfie' | 'addressProof' | 'all',
    status: 'APPROVED' | 'REJECTED' | 'REQUESTED_MORE'
  ) => void;
  onRequestReupload?: (docKey: string) => void;
}

export const DriverDocuments: React.FC<DriverDocumentsProps> = ({
  booking,
  onVerifyDoc,
  onRequestReupload,
}) => {
  const [zoomedDoc, setZoomedDoc] = useState<{ title: string; url: string } | null>(null);

  const docs: any = booking.documents || {
    licenseFrontUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80',
    licenseBackUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80',
    governmentIdUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80',
    selfieUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    passportUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80',
    addressProofUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80',
    verificationStatus: 'PENDING',
  };

  const docList = [
    {
      key: 'licenseFront',
      label: 'Driver License (Front)',
      url: docs.licenseFrontUrl,
      status: docs.licenseFrontStatus || docs.verificationStatus || 'PENDING',
    },
    {
      key: 'licenseBack',
      label: 'Driver License (Back)',
      url: docs.licenseBackUrl,
      status: docs.licenseBackStatus || docs.verificationStatus || 'PENDING',
    },
    {
      key: 'governmentId',
      label: 'Government ID',
      url: docs.governmentIdUrl,
      status: docs.governmentIdStatus || docs.verificationStatus || 'PENDING',
    },
    {
      key: 'passport',
      label: 'Passport',
      url: docs.passportUrl || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80',
      status: docs.passportStatus || docs.verificationStatus || 'PENDING',
    },
    {
      key: 'selfie',
      label: 'Verification Selfie',
      url: docs.selfieUrl,
      status: docs.selfieStatus || docs.verificationStatus || 'PENDING',
    },
    {
      key: 'addressProof',
      label: 'Proof of Address',
      url: docs.addressProofUrl || 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80',
      status: docs.addressProofStatus || docs.verificationStatus || 'PENDING',
    },
  ];

  const handleDownload = (url: string, label: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `${booking.bookingNumber}_${label.replace(/[^a-zA-Z0-9]/g, '_')}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      {/* Overview Banner */}
      <div className="p-4 rounded-2xl bg-secondary/50 border border-border flex items-center justify-between flex-wrap gap-3">
        <div>
          <h4 className="font-extrabold text-sm text-foreground flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" /> Driver Document Audit Center
          </h4>
          <p className="text-xs text-muted-foreground mt-0.5">
            Review identity proofs, license details, and face match selfies for booking compliance.
          </p>
        </div>
        {onVerifyDoc && (
          <button
            onClick={() => onVerifyDoc('all', 'APPROVED')}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" /> Approve All Documents
          </button>
        )}
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {docList.map((doc) => {
          const status = doc.status;
          return (
            <div
              key={doc.key}
              className="bg-card text-card-foreground border border-border rounded-2xl p-3.5 shadow-2xs space-y-3 flex flex-col justify-between hover:border-border/80 transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-extrabold text-xs text-foreground truncate max-w-[150px]">
                    {doc.label}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border ${
                      status === 'APPROVED'
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                        : status === 'REJECTED'
                        ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30'
                        : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30'
                    }`}
                  >
                    {status}
                  </span>
                </div>

                {/* Document Thumbnail with Overlay Controls */}
                <div className="relative h-36 bg-secondary/80 rounded-xl overflow-hidden group border border-border/60">
                  {doc.url ? (
                    <img
                      src={doc.url}
                      alt={doc.label}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                      <FileQuestion className="w-8 h-8 mb-1" />
                      <span className="text-[11px] font-semibold">Not Uploaded</span>
                    </div>
                  )}

                  {doc.url && (
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-2xs">
                      <button
                        onClick={() => setZoomedDoc({ title: doc.label, url: doc.url! })}
                        className="p-2 bg-card text-foreground rounded-xl hover:bg-secondary cursor-pointer font-bold text-xs flex items-center gap-1 shadow-md transition-transform active:scale-95"
                        title="Preview & Zoom"
                      >
                        <ZoomIn className="w-4 h-4 text-emerald-500" />
                      </button>
                      <button
                        onClick={() => handleDownload(doc.url!, doc.label)}
                        className="p-2 bg-card text-foreground rounded-xl hover:bg-secondary cursor-pointer font-bold text-xs flex items-center gap-1 shadow-md transition-transform active:scale-95"
                        title="Download Document"
                      >
                        <Download className="w-4 h-4 text-blue-500" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Per-document Actions */}
              <div className="space-y-1.5 pt-1">
                {onVerifyDoc && (
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => onVerifyDoc(doc.key as any, 'APPROVED')}
                      className="py-1.5 px-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold text-[11px] rounded-xl border border-emerald-500/30 transition-colors cursor-pointer flex items-center justify-center gap-1"
                    >
                      <CheckCircle2 className="w-3 h-3" /> Approve
                    </button>
                    <button
                      onClick={() => onVerifyDoc(doc.key as any, 'REJECTED')}
                      className="py-1.5 px-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-bold text-[11px] rounded-xl border border-rose-500/30 transition-colors cursor-pointer flex items-center justify-center gap-1"
                    >
                      <XCircle className="w-3 h-3" /> Reject
                    </button>
                  </div>
                )}
                {onRequestReupload && (
                  <button
                    onClick={() => onRequestReupload(doc.key)}
                    className="w-full py-1 text-[10px] font-semibold text-muted-foreground hover:text-foreground flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  >
                    <RotateCw className="w-3 h-3" /> Request Reupload
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      {zoomedDoc && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-card text-card-foreground border border-border rounded-2xl max-w-3xl w-full p-4 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="font-extrabold text-sm text-foreground">{zoomedDoc.title}</h3>
              <button
                onClick={() => setZoomedDoc(null)}
                className="p-1 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="h-96 bg-zinc-950 rounded-xl overflow-hidden flex items-center justify-center border border-border">
              <img src={zoomedDoc.url} alt={zoomedDoc.title} className="max-h-full max-w-full object-contain" />
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => handleDownload(zoomedDoc.url, zoomedDoc.title)}
                className="px-4 py-2 bg-primary text-primary-foreground font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer hover:bg-primary/90"
              >
                <Download className="w-3.5 h-3.5" /> Download High Res
              </button>
              <button
                onClick={() => setZoomedDoc(null)}
                className="px-4 py-2 bg-secondary text-foreground font-bold text-xs rounded-xl cursor-pointer hover:bg-secondary/80"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
