import React, { useState, useEffect } from 'react';
import { CustomerLayout } from '../../components/layouts/CustomerLayout';
import { useAuth } from '../../hooks/useAuth';
import { customerService } from '../../services/customer.service';
import { CustomerDocument, DocumentType } from '../../types/customer';

export const CustomerDocumentsPage: React.FC<{ onNavigate?: (s: string) => void }> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<CustomerDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Upload Modal
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [docType, setDocType] = useState<DocumentType>('DRIVER_LICENSE');
  const [docTitle, setDocTitle] = useState('');
  const [docNumber, setDocNumber] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const loadDocs = async () => {
    if (!user?.id) return;
    setIsLoading(true);
    try {
      const list = await customerService.getDocuments(user.id);
      setDocuments(list);
    } catch (e) {
      console.error('Failed to load documents:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDocs();
  }, [user?.id]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;

    setIsUploading(true);
    try {
      await customerService.uploadDocument(user.id, {
        type: docType,
        title: docTitle || `${docType.replace('_', ' ')} Document`,
        documentNumber: docNumber,
        fileUrl: fileUrl || 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80',
        fileName: `${docType.toLowerCase()}_${Date.now()}.pdf`,
        fileSize: '1.5 MB',
        status: 'PENDING',
      });

      setShowUploadModal(false);
      setDocTitle('');
      setDocNumber('');
      setFileUrl('');
      loadDocs();
    } catch (err) {
      alert('Failed to upload document');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteDoc = async (docId: string) => {
    if (!user?.id || !confirm('Are you sure you want to remove this document?')) return;
    await customerService.deleteDocument(user.id, docId);
    setDocuments(documents.filter((d) => d.id !== docId));
  };

  return (
    <CustomerLayout activeSection="customer-documents" onNavigate={onNavigate}>
      <div className="space-y-6 pb-12 max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900">Identity & Compliance Documents</h1>
            <p className="text-xs text-slate-500 mt-1">
              Upload and manage your official credentials for rental approval and identity verification.
            </p>
          </div>
          <button
            onClick={() => setShowUploadModal(true)}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md shadow-blue-600/20 transition-all cursor-pointer self-start sm:self-auto flex items-center gap-2"
          >
            <span>📤</span> Upload Document
          </button>
        </div>

        {/* Documents List */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-40 bg-slate-200 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : documents.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
            <span className="text-4xl block mb-2">📂</span>
            <h3 className="font-bold text-slate-800 text-base">No Documents Uploaded</h3>
            <p className="text-xs text-slate-500 mt-1">Please upload your Driver License to unlock reservation privileges.</p>
            <button
              onClick={() => setShowUploadModal(true)}
              className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-500 transition-all cursor-pointer"
            >
              Upload Driver License
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-2.5 py-1 rounded-md">
                      {doc.type.replace('_', ' ')}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        doc.status === 'VERIFIED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : doc.status === 'PENDING'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {doc.status}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-sm">{doc.title}</h3>
                  {doc.documentNumber && (
                    <p className="text-xs font-mono font-bold text-slate-600 mt-0.5">#{doc.documentNumber}</p>
                  )}
                  <p className="text-[11px] text-slate-400 mt-2">
                    File: {doc.fileName} ({doc.fileSize})
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">
                    Uploaded: {new Date(doc.createdAt).toLocaleDateString()}
                  </span>
                  <div className="flex items-center gap-2">
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-all"
                    >
                      Preview
                    </a>
                    <button
                      onClick={() => handleDeleteDoc(doc.id)}
                      className="p-1 rounded-lg text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                      title="Delete document"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Upload Modal */}
        {showUploadModal && (
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative">
              <button
                onClick={() => setShowUploadModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 text-xl font-bold cursor-pointer"
              >
                ✕
              </button>

              <h2 className="text-xl font-black text-slate-900 mb-1">Upload Compliance Document</h2>
              <p className="text-xs text-slate-500 mb-6">Select document category and details for compliance verification.</p>

              <form onSubmit={handleUpload} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Document Type</label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value as DocumentType)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="DRIVER_LICENSE">Driver License</option>
                    <option value="PASSPORT">Passport</option>
                    <option value="GOVERNMENT_ID">Government ID Card</option>
                    <option value="PROOF_OF_ADDRESS">Proof of Address</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Document Title</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. NY Driver License Class D"
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Document / License #</label>
                  <input
                    type="text"
                    placeholder="E.g. DL-NY-9823145"
                    value={docNumber}
                    onChange={(e) => setDocNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono font-bold focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Document Image / PDF URL</label>
                  <input
                    type="text"
                    placeholder="Paste image/PDF link or drag & drop"
                    value={fileUrl}
                    onChange={(e) => setFileUrl(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowUploadModal(false)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isUploading}
                    className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/30 cursor-pointer disabled:opacity-50"
                  >
                    {isUploading ? 'Uploading...' : 'Submit Document'}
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
