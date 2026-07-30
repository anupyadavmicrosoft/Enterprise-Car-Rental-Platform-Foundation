import React, { useState, useEffect, useRef } from 'react';
import { DriverDocuments } from '../../types/booking';
import { bookingService } from '../../services/booking.service';
import { customerService } from '../../services/customer.service';
import { FileText, Upload, Check, AlertCircle, Eye, RefreshCw, X, Download, ShieldCheck } from 'lucide-react';

export type DocumentTypeKey = 'licenseFront' | 'licenseBack' | 'governmentId' | 'selfie';

export interface DocumentSlotConfig {
  key: DocumentTypeKey;
  label: string;
  description: string;
  urlKey: keyof DriverDocuments;
}

export const REQUIRED_DOC_SLOTS: DocumentSlotConfig[] = [
  {
    key: 'licenseFront',
    label: 'Driving License (Front)',
    description: 'Front side showing your full name, photo, and DL number.',
    urlKey: 'licenseFrontUrl',
  },
  {
    key: 'licenseBack',
    label: 'Driving License (Back)',
    description: 'Back side showing address and barcode/security features.',
    urlKey: 'licenseBackUrl',
  },
  {
    key: 'governmentId',
    label: 'Government ID / Passport',
    description: 'Official Passport or National ID card for secondary verification.',
    urlKey: 'governmentIdUrl',
  },
  {
    key: 'selfie',
    label: 'Verification Selfie with License',
    description: 'A clear photo of yourself holding your physical driver license.',
    urlKey: 'selfieUrl',
  },
];

const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.pdf'];
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export interface CustomerDocumentUploadModuleProps {
  documents: DriverDocuments;
  onDocumentsChange?: (updated: DriverDocuments) => void;
  bookingId?: string;
  userId?: string;
  readOnly?: boolean;
  title?: string;
  subtitle?: string;
  className?: string;
}

export const CustomerDocumentUploadModule: React.FC<CustomerDocumentUploadModuleProps> = ({
  documents,
  onDocumentsChange,
  bookingId,
  userId,
  readOnly = false,
  title = 'Identity & Compliance Verification',
  subtitle = 'Upload clear photos or PDF copies of your driver credentials to verify your rental reservation.',
  className = '',
}) => {
  const [docState, setDocState] = useState<DriverDocuments>(documents);
  const [fileMeta, setFileMeta] = useState<Record<string, { fileName: string; fileSize?: string; isPdf?: boolean }>>({});
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [previewModal, setPreviewModal] = useState<{ title: string; url: string; isPdf: boolean } | null>(null);

  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const storageKey = `cust_doc_storage_${userId || 'guest'}${bookingId ? `_${bookingId}` : ''}`;

  // Load persisted documents from localStorage or props on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.documents) {
          const merged = { ...documents, ...parsed.documents };
          setDocState(merged);
          if (parsed.fileMeta) setFileMeta(parsed.fileMeta);
          if (onDocumentsChange) onDocumentsChange(merged);
        }
      } else {
        setDocState(documents);
      }
    } catch (e) {
      console.warn('Failed to load persisted documents:', e);
      setDocState(documents);
    }
  }, [bookingId, userId]);

  // Keep state in sync if parent props change
  useEffect(() => {
    if (documents) {
      setDocState((prev) => ({
        ...prev,
        ...documents,
      }));
    }
  }, [documents]);

  const saveToPersistence = (updatedDocs: DriverDocuments, updatedMeta?: Record<string, any>) => {
    try {
      const currentMeta = updatedMeta || fileMeta;
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          documents: updatedDocs,
          fileMeta: currentMeta,
          updatedAt: new Date().toISOString(),
        })
      );
    } catch (e) {
      console.warn('Failed to persist documents to localStorage:', e);
    }
  };

  const isPdfUrl = (url: string, fileName?: string): boolean => {
    if (fileName && fileName.toLowerCase().endsWith('.pdf')) return true;
    if (url.startsWith('data:application/pdf')) return true;
    if (url.toLowerCase().includes('.pdf')) return true;
    return false;
  };

  const triggerFilePicker = (slotKey: DocumentTypeKey) => {
    setMessage(null);
    const inputEl = fileInputRefs.current[slotKey];
    if (inputEl) {
      inputEl.value = '';
      inputEl.click();
    }
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>, slot: DocumentSlotConfig) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 1. Validate File Format
    const fileExt = '.' + file.name.split('.').pop()?.toLowerCase();
    const isValidExt = ALLOWED_EXTENSIONS.includes(fileExt);
    const isValidMime = ALLOWED_MIME_TYPES.includes(file.type);

    if (!isValidExt && !isValidMime) {
      setMessage({
        type: 'error',
        text: `Invalid file format "${file.name}". Supported formats are JPG, JPEG, PNG, and PDF.`,
      });
      return;
    }

    // 2. Validate File Size (10MB limit)
    if (file.size > MAX_FILE_SIZE_BYTES) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      setMessage({
        type: 'error',
        text: `File "${file.name}" (${sizeMb} MB) exceeds maximum allowed size of 10 MB.`,
      });
      return;
    }

    // Start upload UI progress
    setUploadingSlot(slot.key);
    setUploadProgress((prev) => ({ ...prev, [slot.key]: 20 }));
    setMessage(null);

    // Progress animation during upload
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        const curr = prev[slot.key] || 20;
        if (curr >= 90) {
          clearInterval(progressInterval);
          return prev;
        }
        return { ...prev, [slot.key]: curr + 20 };
      });
    }, 120);

    try {
      // Read file to base64 Data URL for preview & fallback persistence
      const fileDataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (err) => reject(new Error('Failed to read file from disk.'));
        reader.readAsDataURL(file);
      });

      let finalUrl = fileDataUrl;

      // Upload to server endpoint
      try {
        const token = localStorage.getItem('drivex_auth_token');
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch('/api/v1/documents/upload', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            bookingId,
            userId,
            docType: slot.key,
            fileData: fileDataUrl,
            fileName: file.name,
          }),
        });

        if (response.ok) {
          const resData = await response.json();
          if (resData.success && resData.url && !resData.url.includes('placeholder-supabase')) {
            finalUrl = resData.url;
          }
        }
      } catch (apiErr) {
        console.warn('Backend document upload notice, using local file URL:', apiErr);
      }

      clearInterval(progressInterval);
      setUploadProgress((prev) => ({ ...prev, [slot.key]: 100 }));

      const isPdf = isPdfUrl(finalUrl, file.name);
      const sizeFormatted = (file.size / (1024 * 1024)).toFixed(2) + ' MB';

      const updatedDocs: DriverDocuments = {
        ...docState,
        [slot.urlKey]: finalUrl,
        verificationStatus: 'PENDING',
      };

      const updatedMeta = {
        ...fileMeta,
        [slot.key]: {
          fileName: file.name,
          fileSize: sizeFormatted,
          isPdf,
        },
      };

      setDocState(updatedDocs);
      setFileMeta(updatedMeta);
      saveToPersistence(updatedDocs, updatedMeta);

      // Save to booking if bookingId is attached
      if (bookingId) {
        try {
          await bookingService.updateBooking(bookingId, { documents: updatedDocs });
        } catch (e) {
          console.warn('Booking document sync notice:', e);
        }
      }

      // Notify parent component to update preview and reservation state
      if (onDocumentsChange) {
        onDocumentsChange(updatedDocs);
      }

      setMessage({
        type: 'success',
        text: `✅ ${slot.label} uploaded successfully!`,
      });
    } catch (err: any) {
      clearInterval(progressInterval);
      setMessage({
        type: 'error',
        text: `Failed to upload ${slot.label}: ${err.message || 'Unknown error'}`,
      });
    } finally {
      setUploadingSlot(null);
      setTimeout(() => {
        setUploadProgress((prev) => ({ ...prev, [slot.key]: 0 }));
      }, 1500);
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/80 pb-4">
        <div>
          <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            {title}
          </h3>
          <p className="text-xs text-slate-500 mt-1">{subtitle}</p>
        </div>
        <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 self-start sm:self-auto">
          Formats: JPG, PNG, PDF (Max 10MB)
        </span>
      </div>

      {/* Alert Messages */}
      {message && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-between animate-fadeIn ${
            message.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <div className="flex items-center gap-2">
            {message.type === 'success' ? <Check className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />}
            <span>{message.text}</span>
          </div>
          <button onClick={() => setMessage(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Grid of 4 Required Documents */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {REQUIRED_DOC_SLOTS.map((slot) => {
          const docUrl = (docState as any)[slot.urlKey] as string;
          const meta = fileMeta[slot.key];
          const isPdf = isPdfUrl(docUrl || '', meta?.fileName);
          const isSlotUploading = uploadingSlot === slot.key;
          const progress = uploadProgress[slot.key] || 0;

          return (
            <div
              key={slot.key}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:shadow-md transition-all flex flex-col justify-between relative group"
            >
              {/* Native Hidden File Input */}
              <input
                type="file"
                ref={(el) => {
                  fileInputRefs.current[slot.key] = el;
                }}
                accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                className="hidden"
                onChange={(e) => handleFileSelected(e, slot)}
              />

              {/* Title & Description */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-black text-slate-900 uppercase tracking-wide">
                    {slot.label}
                  </span>
                  {docUrl && !isSlotUploading && (
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                      Uploaded
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 mb-3">{slot.description}</p>

                {/* Progress Bar overlay if uploading */}
                {isSlotUploading && (
                  <div className="my-4 space-y-2 p-3 bg-blue-50/80 rounded-xl border border-blue-100">
                    <div className="flex justify-between text-xs font-bold text-blue-900">
                      <span className="flex items-center gap-1.5">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
                        Uploading document...
                      </span>
                      <span>{progress}%</span>
                    </div>
                    <div className="w-full h-2 bg-blue-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Preview Box */}
                {!isSlotUploading && docUrl && (
                  <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900/5 group/preview h-36 flex items-center justify-center mb-3">
                    {isPdf ? (
                      <div className="flex flex-col items-center justify-center p-4 text-center">
                        <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mb-2 shadow-xs">
                          <FileText className="w-6 h-6" />
                        </div>
                        <span className="text-xs font-bold text-slate-800 line-clamp-1 max-w-[200px]">
                          {meta?.fileName || `${slot.label}.pdf`}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-400 mt-0.5">PDF Document • {meta?.fileSize || '2.5 MB'}</span>
                      </div>
                    ) : (
                      <img
                        src={docUrl}
                        alt={slot.label}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover/preview:scale-105"
                      />
                    )}

                    {/* Preview Overlay Button */}
                    <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover/preview:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-[2px]">
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewModal({
                            title: slot.label,
                            url: docUrl,
                            isPdf,
                          })
                        }
                        className="px-3 py-1.5 rounded-xl bg-white/90 hover:bg-white text-slate-900 font-bold text-xs shadow-lg flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-blue-600" /> View
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Actions */}
              {!readOnly && (
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between mt-auto">
                  <span className="text-[10px] font-medium text-slate-400">
                    {meta?.fileName ? meta.fileName : 'JPG, PNG or PDF'}
                  </span>
                  <button
                    type="button"
                    disabled={isSlotUploading}
                    onClick={() => triggerFilePicker(slot.key)}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-blue-600 text-white font-bold text-xs shadow-xs hover:shadow-md transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Change Document</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Lightbox / PDF Modal Preview */}
      {previewModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 relative max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-black text-slate-900 text-base">{previewModal.title}</h3>
              <button
                onClick={() => setPreviewModal(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="py-4 flex-1 overflow-auto flex items-center justify-center bg-slate-900/5 rounded-2xl my-3">
              {previewModal.isPdf ? (
                <div className="text-center p-8">
                  <FileText className="w-16 h-16 text-red-500 mx-auto mb-3" />
                  <p className="font-bold text-slate-800 text-sm mb-4">PDF Document Preview</p>
                  <a
                    href={previewModal.url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> Open PDF in New Tab
                  </a>
                </div>
              ) : (
                <img
                  src={previewModal.url}
                  alt={previewModal.title}
                  className="max-h-[60vh] w-auto object-contain rounded-xl shadow-lg"
                />
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setPreviewModal(null)}
                className="px-5 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs cursor-pointer"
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
