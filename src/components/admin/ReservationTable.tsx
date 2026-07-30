import React from 'react';
import { Booking, BookingStatus } from '../../types/booking';
import {
  Eye,
  CheckCircle2,
  XCircle,
  FileText,
  Download,
  Calendar,
  Car,
  User,
  CreditCard,
  ShieldCheck,
  ShieldAlert,
  Clock,
  MoreVertical,
  ChevronRight,
  ArrowUpDown,
} from 'lucide-react';

interface ReservationTableProps {
  bookings: Booking[];
  loading?: boolean;
  selectedBookingId?: string;
  onSelectBooking: (booking: Booking) => void;
  onApproveBooking: (booking: Booking) => void;
  onRejectBooking: (booking: Booking) => void;
  onRequestDocs: (booking: Booking) => void;
  onDownloadPdf?: (booking: Booking) => void;
  sortField?: string;
  sortDirection?: 'asc' | 'desc';
  onSort?: (field: string) => void;
}

export const ReservationTable: React.FC<ReservationTableProps> = ({
  bookings,
  loading = false,
  selectedBookingId,
  onSelectBooking,
  onApproveBooking,
  onRejectBooking,
  onRequestDocs,
  onDownloadPdf,
  sortField = 'createdAt',
  sortDirection = 'desc',
  onSort,
}) => {
  const getStatusBadge = (status: BookingStatus) => {
    switch (status) {
      case BookingStatus.CONFIRMED:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-3 h-3" /> Confirmed
          </span>
        );
      case BookingStatus.PENDING:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            <Clock className="w-3 h-3" /> Pending Review
          </span>
        );
      case BookingStatus.PENDING_DOCUMENTS:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
            <FileText className="w-3 h-3" /> Needs Docs
          </span>
        );
      case BookingStatus.IN_PROGRESS:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
            <Car className="w-3 h-3" /> Active Trip
          </span>
        );
      case BookingStatus.COMPLETED:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border border-zinc-500/20">
            Completed
          </span>
        );
      case BookingStatus.CANCELLED:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
            <XCircle className="w-3 h-3" /> Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase bg-secondary text-foreground border border-border">
            {status}
          </span>
        );
    }
  };

  const getPaymentBadge = (booking: Booking) => {
    const status = booking.payment?.paymentStatus || ((booking.advancePaid || 0) >= booking.totalAmount ? 'PAID' : 'PENDING');
    if (status === 'PAID') {
      return (
        <span className="text-emerald-600 dark:text-emerald-400 font-extrabold text-xs flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Paid
        </span>
      );
    }
    if (status === 'PARTIALLY_PAID') {
      return (
        <span className="text-amber-600 dark:text-amber-400 font-extrabold text-xs flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Partial (${booking.advancePaid || 0})
        </span>
      );
    }
    return (
      <span className="text-rose-600 dark:text-rose-400 font-extrabold text-xs flex items-center gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Unpaid
      </span>
    );
  };

  const getVerificationBadge = (booking: Booking) => {
    const vStatus = booking.documents?.verificationStatus || 'PENDING';
    if (vStatus === 'APPROVED') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
          <ShieldCheck className="w-3.5 h-3.5" /> Cleared
        </span>
      );
    }
    if (vStatus === 'REJECTED') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-400">
          <ShieldAlert className="w-3.5 h-3.5" /> Failed
        </span>
      );
    }
    if (vStatus === 'REQUESTED_MORE') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-600 dark:text-purple-400">
          <FileText className="w-3.5 h-3.5" /> Re-upload
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400">
        <Clock className="w-3.5 h-3.5" /> Pending Audit
      </span>
    );
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-muted-foreground bg-card border border-border rounded-2xl">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-xs font-semibold">Loading reservations repository...</p>
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="p-12 text-center text-muted-foreground bg-card border border-border rounded-2xl space-y-2">
        <Calendar className="w-10 h-10 mx-auto text-muted-foreground/60" />
        <h3 className="font-extrabold text-sm text-foreground">No reservations found</h3>
        <p className="text-xs text-muted-foreground">Try adjusting your search terms or status filters above.</p>
      </div>
    );
  }

  return (
    <div className="bg-card text-card-foreground border border-border rounded-2xl shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-secondary/60 text-muted-foreground border-b border-border uppercase font-black tracking-wider text-[10px]">
              <th className="py-3.5 px-4 cursor-pointer hover:text-foreground" onClick={() => onSort?.('bookingNumber')}>
                <div className="flex items-center gap-1">
                  <span>Booking ID</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-foreground" onClick={() => onSort?.('createdAt')}>
                <div className="flex items-center gap-1">
                  <span>Booking Date</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3.5 px-4">Customer</th>
              <th className="py-3.5 px-4">Vehicle</th>
              <th className="py-3.5 px-4">Pickup</th>
              <th className="py-3.5 px-4">Return</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Payment</th>
              <th className="py-3.5 px-4">Driver Verification</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {bookings.map((booking) => {
              const isSelected = booking.id === selectedBookingId;
              const customerName = booking.driverInfo
                ? `${booking.driverInfo.firstName} ${booking.driverInfo.lastName}`
                : booking.userId;
              const customerEmail = booking.driverInfo?.email || booking.user?.email || 'N/A';

              return (
                <tr
                  key={booking.id}
                  className={`hover:bg-secondary/40 transition-colors cursor-pointer ${
                    isSelected ? 'bg-emerald-500/5 dark:bg-emerald-500/10 font-medium' : ''
                  }`}
                  onClick={() => onSelectBooking(booking)}
                >
                  {/* Booking ID */}
                  <td className="py-3.5 px-4 font-mono font-black text-foreground text-xs whitespace-nowrap">
                    #{booking.bookingNumber}
                  </td>

                  {/* Booking Date */}
                  <td className="py-3.5 px-4 text-muted-foreground whitespace-nowrap font-medium text-[11px]">
                    {new Date(booking.createdAt).toLocaleDateString()}
                  </td>

                  {/* Customer */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2 max-w-[180px]">
                      <div className="w-7 h-7 rounded-full bg-secondary text-foreground border border-border flex items-center justify-center font-bold text-[10px] shrink-0">
                        {customerName.charAt(0).toUpperCase()}
                      </div>
                      <div className="truncate">
                        <span className="font-extrabold text-foreground block truncate">{customerName}</span>
                        <span className="text-[10px] text-muted-foreground block truncate">{customerEmail}</span>
                      </div>
                    </div>
                  </td>

                  {/* Vehicle */}
                  <td className="py-3.5 px-4">
                    <div className="max-w-[170px]">
                      <span className="font-extrabold text-foreground block truncate">
                        {booking.vehicle?.title || 'Fleet Car'}
                      </span>
                      <span className="text-[10px] font-mono text-muted-foreground block">
                        {booking.vehicle?.licensePlate || 'N/A'} • ${booking.dailyRate}/d
                      </span>
                    </div>
                  </td>

                  {/* Pickup */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="font-bold text-foreground block">
                      {new Date(booking.startDate).toLocaleDateString()}
                    </span>
                    <span className="text-[10px] text-muted-foreground block truncate max-w-[120px]">
                      {booking.pickupLocation || 'Main Hub'}
                    </span>
                  </td>

                  {/* Return */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="font-bold text-foreground block">
                      {new Date(booking.endDate).toLocaleDateString()}
                    </span>
                    <span className="text-[10px] text-muted-foreground block truncate max-w-[120px]">
                      {booking.dropoffLocation || 'Main Hub'}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="py-3.5 px-4 whitespace-nowrap">{getStatusBadge(booking.status)}</td>

                  {/* Payment */}
                  <td className="py-3.5 px-4 whitespace-nowrap">{getPaymentBadge(booking)}</td>

                  {/* Driver Verification */}
                  <td className="py-3.5 px-4 whitespace-nowrap">{getVerificationBadge(booking)}</td>

                  {/* Actions */}
                  <td className="py-3.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => onSelectBooking(booking)}
                        className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg transition-colors cursor-pointer"
                        title="View & Review Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {booking.status === BookingStatus.PENDING && (
                        <>
                          <button
                            onClick={() => onApproveBooking(booking)}
                            className="p-1.5 text-emerald-600 hover:bg-emerald-500/10 rounded-lg transition-colors cursor-pointer"
                            title="Approve Reservation"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onRejectBooking(booking)}
                            className="p-1.5 text-rose-600 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                            title="Reject Reservation"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </>
                      )}

                      <button
                        onClick={() => onRequestDocs(booking)}
                        className="p-1.5 text-purple-600 hover:bg-purple-500/10 rounded-lg transition-colors cursor-pointer"
                        title="Request Documents"
                      >
                        <FileText className="w-4 h-4" />
                      </button>

                      {onDownloadPdf && (
                        <button
                          onClick={() => onDownloadPdf(booking)}
                          className="p-1.5 text-blue-600 hover:bg-blue-500/10 rounded-lg transition-colors cursor-pointer"
                          title="Download Reservation Voucher PDF"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
