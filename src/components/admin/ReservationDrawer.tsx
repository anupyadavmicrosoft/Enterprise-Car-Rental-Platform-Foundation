import React, { useState } from 'react';
import { Booking, BookingStatus } from '../../types/booking';
import { DriverDocuments } from './DriverDocuments';
import { BookingTimeline } from './BookingTimeline';
import { PaymentSummary } from './PaymentSummary';
import {
  X,
  User as UserIcon,
  Car,
  Calendar,
  CreditCard,
  FileCheck,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
  Download,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  AlertCircle,
  Edit,
} from 'lucide-react';

export interface ReservationDrawerProps {
  booking: Booking | null;
  onClose: () => void;
  onApprove?: (booking: Booking) => void;
  onReject?: (booking: Booking) => void;
  onRequestDocs?: (booking: Booking) => void;
  onRequestPayment?: (booking: Booking) => void;
  onVerifyDoc?: (
    docKey: 'licenseFront' | 'licenseBack' | 'governmentId' | 'passport' | 'selfie' | 'addressProof' | 'all',
    status: 'APPROVED' | 'REJECTED' | 'REQUESTED_MORE'
  ) => void;
  onDownloadPdf?: (booking: Booking) => void;
  onEdit?: (booking: Booking) => void;
}

export const ReservationDrawer: React.FC<ReservationDrawerProps> = ({
  booking,
  onClose,
  onApprove,
  onReject,
  onRequestDocs,
  onRequestPayment,
  onVerifyDoc,
  onDownloadPdf,
  onEdit,
}) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'CUSTOMER' | 'VEHICLE' | 'DOCUMENTS' | 'PAYMENT' | 'TIMELINE'>('OVERVIEW');

  if (!booking) return null;

  const renderStatusBadge = (status: BookingStatus) => {
    switch (status) {
      case BookingStatus.CONFIRMED:
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">CONFIRMED</span>;
      case BookingStatus.PENDING:
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">PENDING REVIEW</span>;
      case BookingStatus.PENDING_DOCUMENTS:
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30">NEEDS DOCUMENTS</span>;
      case BookingStatus.IN_PROGRESS:
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30">ACTIVE TRIP</span>;
      case BookingStatus.COMPLETED:
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-zinc-500/15 text-zinc-600 dark:text-zinc-400 border border-zinc-500/30">COMPLETED</span>;
      case BookingStatus.CANCELLED:
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30">CANCELLED</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-secondary text-foreground border border-border">{status}</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-in fade-in duration-150">
      {/* Backdrop */}
      <div onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-2xs transition-opacity" />

      {/* Drawer Panel */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-3xl bg-card text-card-foreground border-l border-border shadow-2xl flex flex-col justify-between">
          
          {/* Drawer Top Header */}
          <div className="p-5 border-b border-border flex items-center justify-between bg-secondary/30 shrink-0">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black text-foreground tracking-tight">
                  Reservation #{booking.bookingNumber}
                </h2>
                {renderStatusBadge(booking.status)}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Created on {new Date(booking.createdAt).toLocaleString()}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {onEdit && (
                <button
                  onClick={() => onEdit(booking)}
                  className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
                  title="Edit Booking Details"
                >
                  <Edit className="w-4 h-4" />
                </button>
              )}
              {onDownloadPdf && (
                <button
                  onClick={() => onDownloadPdf(booking)}
                  className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
                  title="Download Voucher PDF"
                >
                  <Download className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Drawer Tab Navigation */}
          <div className="px-5 pt-3 border-b border-border bg-card flex items-center gap-1 overflow-x-auto shrink-0">
            {[
              { id: 'OVERVIEW', label: 'Summary', icon: Calendar },
              { id: 'CUSTOMER', label: 'Customer & Driver', icon: UserIcon },
              { id: 'VEHICLE', label: 'Vehicle Details', icon: Car },
              { id: 'DOCUMENTS', label: 'Driver Documents', icon: FileCheck },
              { id: 'PAYMENT', label: 'Payment', icon: CreditCard },
              { id: 'TIMELINE', label: 'Timeline & Audit', icon: Clock },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-3 py-2 text-xs font-bold rounded-t-xl border-b-2 flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
                    isActive
                      ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Drawer Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
            {/* OVERVIEW TAB */}
            {activeTab === 'OVERVIEW' && (
              <div className="space-y-6">
                <div className="p-4 rounded-2xl bg-secondary/50 border border-border space-y-4">
                  <div className="flex justify-between items-center border-b border-border pb-2">
                    <h3 className="font-extrabold text-foreground text-sm flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-emerald-500" /> Booking Reservation Summary
                    </h3>
                    {renderStatusBadge(booking.status)}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <span className="text-muted-foreground text-[10px] uppercase font-bold block">Booking Reference</span>
                      <span className="font-mono font-black text-foreground text-sm">#{booking.bookingNumber}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-[10px] uppercase font-bold block">Rental Duration</span>
                      <span className="font-black text-blue-600 dark:text-blue-400">{booking.totalDays} Days</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-[10px] uppercase font-bold block">Total Amount</span>
                      <span className="font-black text-emerald-600 dark:text-emerald-400 text-sm">${booking.totalAmount}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-[10px] uppercase font-bold block">Advance Paid</span>
                      <span className="font-bold text-foreground">${booking.advancePaid || 0}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border">
                    <div>
                      <span className="text-muted-foreground text-[10px] uppercase font-bold block flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-emerald-500" /> Pickup Location & Date
                      </span>
                      <span className="font-extrabold text-foreground block">
                        {new Date(booking.startDate).toLocaleDateString()} @ {booking.pickupTime || '10:00 AM'}
                      </span>
                      <span className="text-muted-foreground block italic">{booking.pickupLocation}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-[10px] uppercase font-bold block flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-rose-500" /> Dropoff Location & Date
                      </span>
                      <span className="font-extrabold text-foreground block">
                        {new Date(booking.endDate).toLocaleDateString()} @ {booking.returnTime || '10:00 AM'}
                      </span>
                      <span className="text-muted-foreground block italic">{booking.dropoffLocation}</span>
                    </div>
                  </div>
                </div>

                {/* Quick Vehicle & Driver Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-card border border-border space-y-2">
                    <span className="text-muted-foreground text-[10px] uppercase font-bold block">Vehicle</span>
                    <span className="font-black text-foreground text-sm block">{booking.vehicle?.title || 'Executive Fleet'}</span>
                    <span className="text-muted-foreground font-mono block text-[11px]">{booking.vehicle?.licensePlate || 'ABC-9821'}</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-card border border-border space-y-2">
                    <span className="text-muted-foreground text-[10px] uppercase font-bold block">Customer / Driver</span>
                    <span className="font-black text-foreground text-sm block">
                      {booking.driverInfo ? `${booking.driverInfo.firstName} ${booking.driverInfo.lastName}` : booking.userId}
                    </span>
                    <span className="text-muted-foreground block text-[11px]">{booking.driverInfo?.phone || booking.user?.email || 'N/A'}</span>
                  </div>
                </div>
              </div>
            )}

            {/* CUSTOMER TAB */}
            {activeTab === 'CUSTOMER' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-card border border-border space-y-4">
                  <h3 className="font-extrabold text-foreground text-sm flex items-center gap-1.5 border-b border-border pb-2">
                    <UserIcon className="w-4 h-4 text-emerald-500" /> Driver & Customer Profile
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <span className="text-muted-foreground text-[10px] uppercase font-bold block">Driver Name</span>
                      <span className="font-black text-foreground">
                        {booking.driverInfo ? `${booking.driverInfo.firstName} ${booking.driverInfo.lastName}` : booking.userId}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-[10px] uppercase font-bold block">Email</span>
                      <span className="font-bold text-foreground">{booking.driverInfo?.email || booking.user?.email || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-[10px] uppercase font-bold block">Phone</span>
                      <span className="font-bold text-foreground">{booking.driverInfo?.phone || 'N/A'}</span>
                    </div>
                  </div>

                  {booking.driverInfo && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-border">
                      <div>
                        <span className="text-muted-foreground text-[10px] uppercase font-bold block">License #</span>
                        <span className="font-mono font-extrabold text-foreground">{booking.driverInfo.licenseNumber}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground text-[10px] uppercase font-bold block">License Expiry</span>
                        <span className="font-bold text-foreground">{booking.driverInfo.licenseExpiry}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground text-[10px] uppercase font-bold block">Date of Birth</span>
                        <span className="font-bold text-foreground">{booking.driverInfo.dateOfBirth}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* VEHICLE TAB */}
            {activeTab === 'VEHICLE' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-card border border-border space-y-4">
                  <div className="flex justify-between items-center border-b border-border pb-2">
                    <h3 className="font-extrabold text-foreground text-sm flex items-center gap-1.5">
                      <Car className="w-4 h-4 text-emerald-500" /> Fleet Vehicle Information
                    </h3>
                  </div>

                  {booking.vehicle?.images?.[0] && (
                    <div className="h-44 rounded-xl overflow-hidden bg-zinc-950 border border-border">
                      <img
                        src={typeof booking.vehicle.images[0] === 'string' ? booking.vehicle.images[0] : (booking.vehicle.images[0] as any)?.url || ''}
                        alt="Vehicle"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <span className="text-muted-foreground text-[10px] uppercase font-bold block">Title</span>
                      <span className="font-black text-foreground">{booking.vehicle?.title || 'Executive Fleet'}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-[10px] uppercase font-bold block">Plate Number</span>
                      <span className="font-mono font-bold text-foreground">{booking.vehicle?.licensePlate || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-[10px] uppercase font-bold block">Daily Rate</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">${booking.dailyRate}/day</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-[10px] uppercase font-bold block">Transmission</span>
                      <span className="font-bold text-foreground">{booking.vehicle?.transmission || 'Automatic'}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* DOCUMENTS TAB */}
            {activeTab === 'DOCUMENTS' && (
              <DriverDocuments booking={booking} onVerifyDoc={onVerifyDoc} />
            )}

            {/* PAYMENT TAB */}
            {activeTab === 'PAYMENT' && (
              <PaymentSummary booking={booking} onRequestPayment={() => onRequestPayment?.(booking)} />
            )}

            {/* TIMELINE TAB */}
            {activeTab === 'TIMELINE' && (
              <BookingTimeline booking={booking} />
            )}
          </div>

          {/* Drawer Footer Actions */}
          <div className="p-4 bg-secondary/80 border-t border-border flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2">
              {onDownloadPdf && (
                <button
                  onClick={() => onDownloadPdf(booking)}
                  className="px-3 py-2 bg-card border border-border hover:bg-secondary text-foreground font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> PDF Voucher
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {onRequestDocs && (
                <button
                  onClick={() => onRequestDocs(booking)}
                  className="px-3.5 py-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 dark:text-purple-400 border border-purple-500/30 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" /> Request Docs
                </button>
              )}
              {onReject && booking.status !== BookingStatus.CANCELLED && (
                <button
                  onClick={() => onReject(booking)}
                  className="px-3.5 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <XCircle className="w-3.5 h-3.5" /> Reject
                </button>
              )}
              {onApprove && booking.status === BookingStatus.PENDING && (
                <button
                  onClick={() => onApprove(booking)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-md transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" /> Approve Booking
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
