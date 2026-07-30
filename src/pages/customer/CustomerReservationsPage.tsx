import React, { useState, useEffect } from 'react';
import { CustomerLayout } from '../../components/layouts/CustomerLayout';
import { useAuth } from '../../hooks/useAuth';
import { bookingService } from '../../services/booking.service';
import { Booking, BookingStatus } from '../../types/booking';
import { CustomerDocumentUploadModule } from '../../components/customer/CustomerDocumentUploadModule';
import { DocumentViewerModal } from '../../components/common/DocumentViewerModal';
import { pdfService, PdfDocumentData } from '../../services/pdf.service';

export const CustomerReservationsPage: React.FC<{ onNavigate?: (s: string) => void }> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState<Booking | null>(null);
  const [docViewerModal, setDocViewerModal] = useState<{
    type: 'INVOICE' | 'RECEIPT' | 'AGREEMENT';
    data: PdfDocumentData;
  } | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const fetchBookings = async () => {
    if (!user?.id) return;
    setIsLoading(true);
    try {
      const res = await bookingService.listBookings({ userId: user.id });
      setBookings(res.bookings);
    } catch (err) {
      console.error('Failed to fetch bookings:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [user?.id]);

  const handleCancelBooking = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel this reservation?')) return;
    setIsCancelling(true);
    try {
      await bookingService.updateBookingStatus(bookingId, BookingStatus.CANCELLED);
      await fetchBookings();
      if (selectedBooking?.id === bookingId) {
        setSelectedBooking((prev) => (prev ? { ...prev, status: BookingStatus.CANCELLED } : null));
      }
    } catch (err) {
      alert('Failed to cancel booking');
    } finally {
      setIsCancelling(false);
    }
  };

  const filtered = bookings.filter((b) => {
    if (statusFilter !== 'ALL' && b.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        b.bookingNumber.toLowerCase().includes(q) ||
        b.pickupLocation.toLowerCase().includes(q) ||
        b.vehicle?.title.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <CustomerLayout activeSection="customer-reservations" onNavigate={onNavigate}>
      <div className="space-y-6 pb-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div>
            <h1 className="text-2xl font-black text-slate-900">My Reservations</h1>
            <p className="text-xs text-slate-500 mt-1">
              Review and manage your active, upcoming, and past rental itineraries.
            </p>
          </div>
          <button
            onClick={() => onNavigate?.('customer-catalog')}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md shadow-blue-600/20 transition-all cursor-pointer self-start sm:self-auto"
          >
            + New Reservation
          </button>
        </div>

        {/* Filter Bar */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
              {['ALL', BookingStatus.CONFIRMED, BookingStatus.IN_PROGRESS, BookingStatus.PENDING, BookingStatus.COMPLETED, BookingStatus.CANCELLED].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st as any)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                    statusFilter === st
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="w-full md:w-64 shrink-0">
              <input
                type="text"
                placeholder="Search booking # or car..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Booking List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-36 bg-slate-200 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
            <span className="text-4xl block mb-2">📑</span>
            <h3 className="font-bold text-slate-800 text-base">No reservations found</h3>
            <p className="text-xs text-slate-500 mt-1">
              {statusFilter === 'ALL'
                ? "You haven't made any reservations yet."
                : `No reservations found matching status '${statusFilter}'.`}
            </p>
            <button
              onClick={() => onNavigate?.('customer-catalog')}
              className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-500 transition-all cursor-pointer"
            >
              Browse Fleet Catalog
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((bk) => (
              <div
                key={bk.id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 rounded-2xl bg-slate-900 overflow-hidden shrink-0">
                    <img
                      src={
                        bk.vehicle?.imageUrls?.[0] ||
                        'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=400&q=80'
                      }
                      alt={bk.vehicle?.title || 'Vehicle'}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-slate-900 text-sm">{bk.bookingNumber}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          bk.status === BookingStatus.CONFIRMED
                            ? 'bg-emerald-100 text-emerald-800'
                            : bk.status === BookingStatus.IN_PROGRESS
                            ? 'bg-blue-100 text-blue-800 animate-pulse'
                            : bk.status === BookingStatus.COMPLETED
                            ? 'bg-slate-100 text-slate-700'
                            : bk.status === BookingStatus.PENDING
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {bk.status}
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-base">{bk.vehicle?.title || 'Luxury Performance Model'}</h3>

                    <div className="text-xs text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                      <span>
                        📅 <strong>Dates:</strong> {new Date(bk.startDate).toLocaleDateString()} -{' '}
                        {new Date(bk.endDate).toLocaleDateString()} ({bk.totalDays} Days)
                      </span>
                      <span>
                        📍 <strong>Pickup:</strong> {bk.pickupLocation}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-row md:flex-col items-center md:items-end justify-between border-t md:border-t-0 pt-4 md:pt-0 border-slate-100 gap-3">
                  <div className="text-left md:text-right">
                    <span className="text-[10px] text-slate-400 uppercase font-bold">Total Tariff</span>
                    <p className="text-xl font-black text-slate-900">${bk.totalAmount?.toFixed(2)}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowInvoiceModal(bk)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-all cursor-pointer"
                    >
                      Receipt
                    </button>
                    <button
                      onClick={() => setSelectedBooking(bk)}
                      className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all cursor-pointer"
                    >
                      Details & Timeline
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Timeline & Details Modal */}
        {selectedBooking && (
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative">
              <button
                onClick={() => setSelectedBooking(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 text-xl font-bold cursor-pointer"
              >
                ✕
              </button>

              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl font-bold">
                  🏎️
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold text-blue-600">{selectedBooking.bookingNumber}</span>
                  <h2 className="text-xl font-black text-slate-900">{selectedBooking.vehicle?.title || 'Vehicle Details'}</h2>
                </div>
              </div>

              {/* Status Timeline */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 mb-6">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Reservation Timeline</h3>
                <div className="grid grid-cols-4 gap-2 text-center relative">
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs font-bold mb-1">
                      ✓
                    </div>
                    <span className="text-[10px] font-bold text-slate-700">Created</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mb-1 ${
                        selectedBooking.status === 'CONFIRMED' || selectedBooking.status === 'IN_PROGRESS' || selectedBooking.status === 'COMPLETED'
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {selectedBooking.status === 'CONFIRMED' || selectedBooking.status === 'IN_PROGRESS' || selectedBooking.status === 'COMPLETED' ? '✓' : '2'}
                    </div>
                    <span className="text-[10px] font-bold text-slate-700">Confirmed</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mb-1 ${
                        selectedBooking.status === 'IN_PROGRESS' || selectedBooking.status === 'COMPLETED'
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {selectedBooking.status === 'IN_PROGRESS' || selectedBooking.status === 'COMPLETED' ? '✓' : '3'}
                    </div>
                    <span className="text-[10px] font-bold text-slate-700">Active</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mb-1 ${
                        selectedBooking.status === 'COMPLETED' ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {selectedBooking.status === 'COMPLETED' ? '✓' : '4'}
                    </div>
                    <span className="text-[10px] font-bold text-slate-700">Completed</span>
                  </div>
                </div>
              </div>

              {/* Details Breakdown */}
              <div className="space-y-3 text-xs mb-6">
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">Rental Period</span>
                  <span className="font-bold text-slate-900">
                    {new Date(selectedBooking.startDate).toLocaleDateString()} →{' '}
                    {new Date(selectedBooking.endDate).toLocaleDateString()} ({selectedBooking.totalDays} Days)
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">Pickup Location</span>
                  <span className="font-bold text-slate-900">{selectedBooking.pickupLocation}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">Dropoff Location</span>
                  <span className="font-bold text-slate-900">{selectedBooking.dropoffLocation}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">Notes & Instructions</span>
                  <span className="font-medium text-slate-800">{selectedBooking.notes || 'None'}</span>
                </div>
              </div>

              {/* Uploaded Documents for this Reservation */}
              {selectedBooking.documents && (
                <div className="mb-6 pt-4 border-t border-slate-200">
                  <CustomerDocumentUploadModule
                    documents={selectedBooking.documents}
                    bookingId={selectedBooking.id}
                    userId={user?.id}
                    title="Reservation Driver Documents"
                    subtitle="Manage and update identity documents attached to this reservation."
                    onDocumentsChange={(updatedDocs) => {
                      setSelectedBooking((prev) => (prev ? { ...prev, documents: updatedDocs } : null));
                    }}
                  />
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                {selectedBooking.status === BookingStatus.CONFIRMED || selectedBooking.status === BookingStatus.PENDING ? (
                  <button
                    onClick={() => handleCancelBooking(selectedBooking.id)}
                    disabled={isCancelling}
                    className="px-4 py-2 rounded-xl bg-red-100 hover:bg-red-200 text-red-800 font-bold text-xs transition-all cursor-pointer"
                  >
                    {isCancelling ? 'Cancelling...' : 'Cancel Reservation'}
                  </button>
                ) : (
                  <div />
                )}

                <button
                  onClick={() => setSelectedBooking(null)}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer"
                >
                  Close Window
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Invoice Modal */}
        {showInvoiceModal && (
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative">
              <button
                onClick={() => setShowInvoiceModal(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 text-xl font-bold cursor-pointer"
              >
                ✕
              </button>

              <div className="text-center mb-6">
                <span className="text-2xl font-black tracking-tight text-blue-600">DRIVEX</span>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mt-0.5">Official Tax Receipt</p>
                <p className="font-mono text-xs font-bold text-slate-800 mt-2">Invoice #{showInvoiceModal.bookingNumber}</p>
              </div>

              <div className="space-y-3 text-xs border-y border-slate-200 py-4 mb-6">
                <div className="flex justify-between">
                  <span className="text-slate-500">Vehicle</span>
                  <span className="font-bold text-slate-900">{showInvoiceModal.vehicle?.title || 'Luxury Vehicle'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Daily Tariff</span>
                  <span className="font-medium text-slate-900">${showInvoiceModal.dailyRate} × {showInvoiceModal.totalDays} Days</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Subtotal</span>
                  <span className="font-medium text-slate-900">${showInvoiceModal.subTotal?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tax (9%)</span>
                  <span className="font-medium text-slate-900">${showInvoiceModal.taxAmount?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm font-black pt-2 border-t border-slate-100">
                  <span className="text-slate-900">Total Paid</span>
                  <span className="text-blue-600">${showInvoiceModal.totalAmount?.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={async () => {
                    const data: PdfDocumentData = {
                      bookingId: showInvoiceModal.id,
                      bookingNumber: showInvoiceModal.bookingNumber,
                      invoiceNumber: `INV-${showInvoiceModal.bookingNumber}`,
                      customerName: user?.profile ? `${user.profile.firstName} ${user.profile.lastName}` : 'Valued Client',
                      customerEmail: user?.email || 'customer@enterprise.com',
                      vehicleTitle: showInvoiceModal.vehicle?.title || 'Luxury Performance Model',
                      vehiclePlate: 'NY-VIP-88',
                      startDate: new Date(showInvoiceModal.startDate).toLocaleDateString(),
                      endDate: new Date(showInvoiceModal.endDate).toLocaleDateString(),
                      totalDays: showInvoiceModal.totalDays,
                      dailyRate: showInvoiceModal.dailyRate,
                      subTotal: showInvoiceModal.subTotal || showInvoiceModal.dailyRate * showInvoiceModal.totalDays,
                      taxAmount: showInvoiceModal.taxAmount || 45,
                      insuranceAmount: 45,
                      securityDeposit: 500,
                      totalAmount: showInvoiceModal.totalAmount,
                    };
                    await pdfService.generateInvoicePdf(data);
                  }}
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  Download PDF Invoice
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Document Viewer Modal */}
        {docViewerModal && (
          <DocumentViewerModal
            isOpen={!!docViewerModal}
            onClose={() => setDocViewerModal(null)}
            documentType={docViewerModal.type}
            documentData={docViewerModal.data}
          />
        )}
      </div>
    </CustomerLayout>
  );
};
