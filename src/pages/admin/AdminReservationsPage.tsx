import React, { useState, useEffect } from 'react';
import { Booking, BookingStatus } from '../../types/booking';
import { bookingService } from '../../services/booking.service';
import { ReservationTable } from '../../components/admin/ReservationTable';
import { ReservationDrawer } from '../../components/admin/ReservationDrawer';
import { PageHeader } from '../../components/common/PageHeader';
import { StatsCard } from '../../components/common/StatsCard';
import {
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
  Search,
  Plus,
  Filter,
  RefreshCw,
  Download,
  DollarSign,
  Car,
  AlertCircle,
  X,
  FileCheck,
} from 'lucide-react';

export const AdminReservationsPage: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Sorting
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortField, setSortField] = useState<string>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Selected Booking Drawer
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  // Action Modals
  const [rejectModalBooking, setRejectModalBooking] = useState<Booking | null>(null);
  const [rejectionReason, setRejectionReason] = useState<string>('');

  const [requestDocsBooking, setRequestDocsBooking] = useState<Booking | null>(null);
  const [requestDocsNotes, setRequestDocsNotes] = useState<string>('');

  const [editModalBooking, setEditModalBooking] = useState<Booking | null>(null);
  const [editStatus, setEditStatus] = useState<BookingStatus>(BookingStatus.PENDING);
  const [editPickup, setEditPickup] = useState<string>('');
  const [editDropoff, setEditDropoff] = useState<string>('');

  const loadBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await bookingService.listBookings({ limit: 100 });
      setBookings(res.data || []);
    } catch (err: any) {
      console.error('Failed to load bookings:', err);
      setError(err.message || 'Failed to load reservations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  // Filtered & Sorted Bookings
  const filteredBookings = bookings.filter((b) => {
    // Status Filter
    if (statusFilter !== 'ALL') {
      if (statusFilter === 'NEEDS_DOCS' && b.status !== BookingStatus.PENDING_DOCUMENTS) return false;
      if (statusFilter === 'REJECTED' && b.status !== BookingStatus.CANCELLED) return false;
      if (statusFilter !== 'NEEDS_DOCS' && statusFilter !== 'REJECTED' && b.status !== statusFilter) return false;
    }

    // Search Term
    if (searchTerm.trim() !== '') {
      const q = searchTerm.toLowerCase();
      const numMatch = b.bookingNumber.toLowerCase().includes(q);
      const custMatch =
        (b.driverInfo ? `${b.driverInfo.firstName} ${b.driverInfo.lastName}` : b.userId)
          .toLowerCase()
          .includes(q) || (b.driverInfo?.email || b.user?.email || '').toLowerCase().includes(q);
      const vehicleMatch = (b.vehicle?.title || '').toLowerCase().includes(q);
      const locMatch = (b.pickupLocation || '').toLowerCase().includes(q) || (b.dropoffLocation || '').toLowerCase().includes(q);

      return numMatch || custMatch || vehicleMatch || locMatch;
    }

    return true;
  });

  const sortedBookings = [...filteredBookings].sort((a, b) => {
    let aVal: any = (a as any)[sortField];
    let bVal: any = (b as any)[sortField];

    if (sortField === 'createdAt' || sortField === 'startDate') {
      aVal = new Date(aVal).getTime();
      bVal = new Date(bVal).getTime();
    }

    if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  // KPI Calculations
  const totalBookingsCount = bookings.length;
  const pendingApprovalsCount = bookings.filter((b) => b.status === BookingStatus.PENDING).length;
  const needsDocsCount = bookings.filter((b) => b.status === BookingStatus.PENDING_DOCUMENTS).length;
  const totalConfirmedRevenue = bookings
    .filter((b) => b.status === BookingStatus.CONFIRMED || b.status === BookingStatus.COMPLETED)
    .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

  // Approval Action
  const handleApprove = async (booking: Booking) => {
    try {
      const updated = await bookingService.approveBooking(booking.id, 'usr_admin', 'Verified and approved from admin console.');
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      if (selectedBooking?.id === updated.id) {
        setSelectedBooking(updated);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to approve booking.');
    }
  };

  // Reject Action
  const handleConfirmReject = async () => {
    if (!rejectModalBooking) return;
    try {
      const updated = await bookingService.rejectBooking(
        rejectModalBooking.id,
        rejectionReason || 'Failed operational clearance requirements.',
        'usr_admin'
      );
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      if (selectedBooking?.id === updated.id) {
        setSelectedBooking(updated);
      }
      setRejectModalBooking(null);
      setRejectionReason('');
    } catch (err: any) {
      alert(err.message || 'Failed to reject booking.');
    }
  };

  // Request Docs Action
  const handleConfirmRequestDocs = async () => {
    if (!requestDocsBooking) return;
    try {
      const updated = await bookingService.requestMoreDocs(
        requestDocsBooking.id,
        requestDocsNotes || 'Please upload clear driver identification.',
        'usr_admin'
      );
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      if (selectedBooking?.id === updated.id) {
        setSelectedBooking(updated);
      }
      setRequestDocsBooking(null);
      setRequestDocsNotes('');
    } catch (err: any) {
      alert(err.message || 'Failed to request documents.');
    }
  };

  // Request Payment Action
  const handleRequestPayment = async (booking: Booking) => {
    try {
      const updated = await bookingService.requestPayment(booking.id, 'Please complete payment clearance.', 'usr_admin');
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      if (selectedBooking?.id === updated.id) {
        setSelectedBooking(updated);
      }
      alert(`Payment request sent for Booking #${booking.bookingNumber}`);
    } catch (err: any) {
      alert(err.message || 'Failed to request payment.');
    }
  };

  // Verify Document Action
  const handleVerifyDoc = async (
    docKey: 'licenseFront' | 'licenseBack' | 'governmentId' | 'passport' | 'selfie' | 'addressProof' | 'all',
    status: 'APPROVED' | 'REJECTED' | 'REQUESTED_MORE'
  ) => {
    if (!selectedBooking) return;
    try {
      const updated = await bookingService.updateDocumentStatus(selectedBooking.id, docKey, status, undefined, 'usr_admin');
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      setSelectedBooking(updated);
    } catch (err: any) {
      alert(err.message || 'Failed to update document status.');
    }
  };

  // Save Edit Details Action
  const handleSaveEdit = async () => {
    if (!editModalBooking) return;
    try {
      const updated = await bookingService.updateBooking(editModalBooking.id, {
        status: editStatus,
        pickupLocation: editPickup,
        dropoffLocation: editDropoff,
      });
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      if (selectedBooking?.id === updated.id) {
        setSelectedBooking(updated);
      }
      setEditModalBooking(null);
    } catch (err: any) {
      alert(err.message || 'Failed to edit booking details.');
    }
  };

  // Download PDF Action
  const handleDownloadPdf = (booking: Booking) => {
    const content = `
==================================================
ENTERPRISE CAR RENTAL PLATFORM - RESERVATION VOUCHER
==================================================

BOOKING REFERENCE: BK-${booking.bookingNumber}
CREATED AT: ${new Date(booking.createdAt).toLocaleString()}
STATUS: ${booking.status}

CUSTOMER DETAILS:
Name: ${booking.driverInfo ? `${booking.driverInfo.firstName} ${booking.driverInfo.lastName}` : booking.userId}
Email: ${booking.driverInfo?.email || booking.user?.email || 'N/A'}
Phone: ${booking.driverInfo?.phone || 'N/A'}

VEHICLE INFORMATION:
Model: ${booking.vehicle?.title || 'Executive Fleet'}
License Plate: ${booking.vehicle?.licensePlate || 'N/A'}
Daily Rate: $${booking.dailyRate}

RENTAL SCHEDULE:
Pickup: ${new Date(booking.startDate).toLocaleDateString()} @ ${booking.pickupTime || '10:00 AM'}
Pickup Location: ${booking.pickupLocation}

Return: ${new Date(booking.endDate).toLocaleDateString()} @ ${booking.returnTime || '10:00 AM'}
Return Location: ${booking.dropoffLocation}

FINANCIAL CLEARANCE:
Total Amount: $${booking.totalAmount}
Advance Paid: $${booking.advancePaid || 0}
Payment Status: ${booking.payment?.paymentStatus || 'COMPLETED'}

==================================================
Thank you for choosing our Enterprise Service.
==================================================
    `;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Reservation_${booking.bookingNumber}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Page Header */}
      <PageHeader
        title="Reservation Management Center"
        description="Review customer bookings, audit driver identification documents, manage approvals, and issue keys."
        action={
          <button
            onClick={loadBookings}
            className="px-3.5 py-2 bg-secondary hover:bg-secondary/80 text-foreground font-bold text-xs rounded-xl border border-border transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh List
          </button>
        }
      />

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Reservations"
          value={totalBookingsCount}
          icon={<Calendar className="w-4 h-4 text-emerald-500" />}
          subtitle="All recorded bookings"
        />
        <StatsCard
          title="Pending Approvals"
          value={pendingApprovalsCount}
          icon={<Clock className="w-4 h-4 text-amber-500" />}
          subtitle="Awaiting admin action"
        />
        <StatsCard
          title="Needs Documents"
          value={needsDocsCount}
          icon={<FileCheck className="w-4 h-4 text-purple-500" />}
          subtitle="Driver re-upload pending"
        />
        <StatsCard
          title="Confirmed Revenue"
          value={`$${totalConfirmedRevenue.toLocaleString()}`}
          icon={<DollarSign className="w-4 h-4 text-blue-500" />}
          subtitle="Cleared booking value"
        />
      </div>

      {/* Filter and Search Toolbar */}
      <div className="p-4 rounded-2xl bg-card border border-border shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by Booking ID, Customer Name, Vehicle, or Location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-secondary/60 text-foreground border border-border rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Quick Filter Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 shrink-0">
            {[
              { id: 'ALL', label: 'All Bookings' },
              { id: BookingStatus.PENDING, label: 'Pending' },
              { id: BookingStatus.CONFIRMED, label: 'Confirmed' },
              { id: 'NEEDS_DOCS', label: 'Needs Docs' },
              { id: BookingStatus.IN_PROGRESS, label: 'Active Trip' },
              { id: BookingStatus.COMPLETED, label: 'Completed' },
              { id: 'REJECTED', label: 'Cancelled' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setStatusFilter(f.id)}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                  statusFilter === f.id
                    ? 'bg-primary text-primary-foreground border-primary shadow-2xs'
                    : 'bg-card text-muted-foreground border-border hover:bg-secondary hover:text-foreground'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Reservation Table */}
      <ReservationTable
        bookings={sortedBookings}
        loading={loading}
        selectedBookingId={selectedBooking?.id}
        onSelectBooking={(booking) => setSelectedBooking(booking)}
        onApproveBooking={handleApprove}
        onRejectBooking={(booking) => setRejectModalBooking(booking)}
        onRequestDocs={(booking) => setRequestDocsBooking(booking)}
        onDownloadPdf={handleDownloadPdf}
        sortField={sortField}
        sortDirection={sortDirection}
        onSort={(field) => {
          if (sortField === field) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
          } else {
            setSortField(field);
            setSortDirection('asc');
          }
        }}
      />

      {/* Slide-over Review Drawer */}
      {selectedBooking && (
        <ReservationDrawer
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
          onApprove={handleApprove}
          onReject={(b) => setRejectModalBooking(b)}
          onRequestDocs={(b) => setRequestDocsBooking(b)}
          onRequestPayment={handleRequestPayment}
          onVerifyDoc={handleVerifyDoc}
          onDownloadPdf={handleDownloadPdf}
          onEdit={(b) => {
            setEditModalBooking(b);
            setEditStatus(b.status);
            setEditPickup(b.pickupLocation || '');
            setEditDropoff(b.dropoffLocation || '');
          }}
        />
      )}

      {/* Reject Modal */}
      {rejectModalBooking && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-2xs flex items-center justify-center z-50 p-4">
          <div className="bg-card text-card-foreground border border-border rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-black text-foreground">Reject Reservation #{rejectModalBooking.bookingNumber}</h3>
            <p className="text-xs text-muted-foreground">
              Provide a reason for declining this booking. The customer will receive an automated notification.
            </p>
            <textarea
              rows={3}
              placeholder="e.g. Expired driver license, failed verification check, or vehicle maintenance schedule..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full text-xs p-3 bg-secondary text-foreground border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setRejectModalBooking(null)}
                className="px-4 py-2 bg-secondary text-foreground font-bold text-xs rounded-xl cursor-pointer hover:bg-secondary/80"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                className="px-4 py-2 bg-rose-600 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer hover:bg-rose-500"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Request Docs Modal */}
      {requestDocsBooking && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-2xs flex items-center justify-center z-50 p-4">
          <div className="bg-card text-card-foreground border border-border rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-black text-foreground">Request Document Reupload #{requestDocsBooking.bookingNumber}</h3>
            <p className="text-xs text-muted-foreground">
              Specify what documents or updates are required from the customer.
            </p>
            <textarea
              rows={3}
              placeholder="e.g. Please re-upload a clear copy of driver license back side with readable expiry date..."
              value={requestDocsNotes}
              onChange={(e) => setRequestDocsNotes(e.target.value)}
              className="w-full text-xs p-3 bg-secondary text-foreground border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setRequestDocsBooking(null)}
                className="px-4 py-2 bg-secondary text-foreground font-bold text-xs rounded-xl cursor-pointer hover:bg-secondary/80"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRequestDocs}
                className="px-4 py-2 bg-purple-600 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer hover:bg-purple-500"
              >
                Send Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Details Modal */}
      {editModalBooking && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-2xs flex items-center justify-center z-50 p-4">
          <div className="bg-card text-card-foreground border border-border rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-black text-foreground">Edit Reservation #{editModalBooking.bookingNumber}</h3>
            
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-muted-foreground block mb-1">Reservation Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as BookingStatus)}
                  className="w-full p-2.5 bg-secondary text-foreground border border-border rounded-xl font-medium"
                >
                  <option value={BookingStatus.PENDING}>PENDING</option>
                  <option value={BookingStatus.PENDING_DOCUMENTS}>PENDING_DOCUMENTS</option>
                  <option value={BookingStatus.CONFIRMED}>CONFIRMED</option>
                  <option value={BookingStatus.IN_PROGRESS}>IN_PROGRESS</option>
                  <option value={BookingStatus.COMPLETED}>COMPLETED</option>
                  <option value={BookingStatus.CANCELLED}>CANCELLED</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-muted-foreground block mb-1">Pickup Location</label>
                <input
                  type="text"
                  value={editPickup}
                  onChange={(e) => setEditPickup(e.target.value)}
                  className="w-full p-2.5 bg-secondary text-foreground border border-border rounded-xl font-medium"
                />
              </div>

              <div>
                <label className="font-bold text-muted-foreground block mb-1">Dropoff Location</label>
                <input
                  type="text"
                  value={editDropoff}
                  onChange={(e) => setEditDropoff(e.target.value)}
                  className="w-full p-2.5 bg-secondary text-foreground border border-border rounded-xl font-medium"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setEditModalBooking(null)}
                className="px-4 py-2 bg-secondary text-foreground font-bold text-xs rounded-xl cursor-pointer hover:bg-secondary/80"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-4 py-2 bg-primary text-primary-foreground font-bold text-xs rounded-xl shadow-xs cursor-pointer hover:bg-primary/90"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
