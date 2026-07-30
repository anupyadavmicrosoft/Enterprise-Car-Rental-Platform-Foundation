import React, { useState } from 'react';
import { Booking } from '../../types/booking';
import {
  X,
  User as UserIcon,
  Car,
  Calendar,
  CreditCard,
  FileCheck,
  ShieldCheck,
  Clock,
  ZoomIn,
  Phone,
} from 'lucide-react';

export interface ReservationDrawerProps {
  booking: Booking | null;
  onClose: () => void;
  onApprove?: () => void;
  onReject?: () => void;
  onRequestDocs?: () => void;
  onRequestPayment?: () => void;
  onVerifyDoc?: (
    docKey: 'licenseFront' | 'licenseBack' | 'governmentId' | 'passport' | 'selfie' | 'addressProof' | 'all',
    status: 'APPROVED' | 'REJECTED' | 'REQUESTED_MORE'
  ) => void;
}

export const ReservationDrawer: React.FC<ReservationDrawerProps> = ({
  booking,
  onClose,
  onApprove,
  onReject,
  onVerifyDoc,
}) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'CUSTOMER' | 'DOCUMENTS' | 'PAYMENT' | 'TIMELINE'>('OVERVIEW');
  const [zoomedDoc, setZoomedDoc] = useState<{ title: string; url: string } | null>(null);

  if (!booking) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fadeIn">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-zinc-950/60 backdrop-blur-xs transition-opacity"
      />

      {/* Slide-over Drawer Panel */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-2xl bg-white dark:bg-zinc-900 border-l border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col justify-between">
          {/* Drawer Top Header */}
          <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-800/50">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black text-zinc-900 dark:text-white tracking-tight">
                  Reservation #{booking.bookingNumber}
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                  {booking.status}
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Created on {new Date(booking.createdAt).toLocaleDateString()}
              </p>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Tab Navigation */}
          <div className="px-5 pt-3 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center gap-1 overflow-x-auto">
            {[
              { id: 'OVERVIEW', label: 'Booking', icon: Calendar },
              { id: 'CUSTOMER', label: 'Customer & Driver', icon: UserIcon },
              { id: 'DOCUMENTS', label: 'Documents & Verification', icon: FileCheck },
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
                      ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30'
                      : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Drawer Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {activeTab === 'OVERVIEW' && (
              <div className="space-y-6">
                {/* Vehicle Quick Card */}
                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-zinc-900 text-white flex items-center justify-center shrink-0">
                    <Car className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-zinc-900 dark:text-white">
                      {booking.vehicle?.title || 'Selected Fleet Car'}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono mt-0.5">
                      Plate: {booking.vehicle?.licensePlate || 'ABC-9821'} | Category: Luxury Executive
                    </p>
                  </div>
                </div>

                {/* Rental Period */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                    <span className="text-[10px] font-bold uppercase text-zinc-400 block mb-1">Pick-up Date</span>
                    <span className="text-xs font-extrabold text-zinc-900 dark:text-white block">{new Date(booking.startDate).toLocaleDateString()}</span>
                    <span className="text-[10px] text-zinc-400">{booking.pickupLocation || 'Main Airport Hub'}</span>
                  </div>
                  <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                    <span className="text-[10px] font-bold uppercase text-zinc-400 block mb-1">Return Date</span>
                    <span className="text-xs font-extrabold text-zinc-900 dark:text-white block">{new Date(booking.endDate).toLocaleDateString()}</span>
                    <span className="text-[10px] text-zinc-400">{booking.dropoffLocation || 'Main Airport Hub'}</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'CUSTOMER' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-3">
                  <h3 className="text-xs font-black uppercase text-zinc-400 tracking-wider">Primary Driver</h3>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-zinc-900 text-white flex items-center justify-center font-bold text-xs">
                      {booking.driverInfo?.firstName?.substring(0, 1) || 'U'}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-zinc-900 dark:text-white">
                        {booking.driverInfo ? `${booking.driverInfo.firstName} ${booking.driverInfo.lastName}` : 'Authorized Driver'}
                      </div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400">{booking.user?.email || booking.driverInfo?.email}</div>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs space-y-1.5 text-zinc-600 dark:text-zinc-300 font-medium">
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-zinc-400" />
                      <span>{booking.driverInfo?.phone || '+1 (555) 019-2831'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                      <span>License #{booking.driverInfo?.licenseNumber || 'DL-9920184'}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'DOCUMENTS' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase text-zinc-400 tracking-wider">Driver Identity Documents</h3>
                  {onVerifyDoc && (
                    <button
                      onClick={() => onVerifyDoc('all', 'APPROVED')}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500 text-white text-xs font-bold hover:bg-emerald-600 transition-colors cursor-pointer"
                    >
                      Approve All
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    { title: 'Driver License Front', key: 'licenseFront', url: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=400&q=80' },
                    { title: 'Driver License Back', key: 'licenseBack', url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=400&q=80' },
                  ].map((doc) => (
                    <div key={doc.key} className="p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/40 space-y-2">
                      <div className="text-[11px] font-bold text-zinc-900 dark:text-white">{doc.title}</div>
                      <div className="relative group overflow-hidden rounded-xl h-28 bg-zinc-200 dark:bg-zinc-700">
                        <img src={doc.url} alt={doc.title} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-zinc-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <button
                            onClick={() => setZoomedDoc({ title: doc.title, url: doc.url })}
                            className="p-1.5 rounded-lg bg-white/90 text-zinc-900 hover:bg-white cursor-pointer"
                          >
                            <ZoomIn className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      {onVerifyDoc && (
                        <div className="flex items-center gap-1.5 pt-1">
                          <button
                            onClick={() => onVerifyDoc(doc.key as any, 'APPROVED')}
                            className="flex-1 py-1 rounded-lg bg-emerald-500 text-white text-[10px] font-bold cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => onVerifyDoc(doc.key as any, 'REJECTED')}
                            className="flex-1 py-1 rounded-lg bg-rose-500 text-white text-[10px] font-bold cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'PAYMENT' && (
              <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-3">
                <h3 className="text-xs font-black uppercase text-zinc-400 tracking-wider">Financial Breakdown</h3>
                <div className="space-y-2 text-xs font-medium text-zinc-600 dark:text-zinc-300">
                  <div className="flex justify-between">
                    <span>Base Vehicle Rental</span>
                    <span className="font-mono font-bold">${(booking.totalAmount * 0.85).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Taxes & Airport Surcharges</span>
                    <span className="font-mono font-bold">${(booking.totalAmount * 0.15).toFixed(2)}</span>
                  </div>
                  <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 flex justify-between text-sm font-black text-zinc-900 dark:text-white">
                    <span>Total Clearance Amount</span>
                    <span className="font-mono text-emerald-600 dark:text-emerald-400">${booking.totalAmount.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'TIMELINE' && (
              <div className="space-y-3 text-xs">
                {[
                  { time: 'Today 10:15 AM', label: 'Reservation created by customer', user: 'System' },
                  { time: 'Today 10:18 AM', label: 'Driver license documents submitted', user: 'Customer' },
                  { time: 'Today 10:20 AM', label: 'Payment hold authorized via Stripe', user: 'Stripe Gateway' },
                ].map((item, i) => (
                  <div key={i} className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800">
                    <div className="font-bold text-zinc-900 dark:text-white">{item.label}</div>
                    <div className="text-[10px] text-zinc-400 mt-0.5">{item.time} • By {item.user}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Drawer Bottom Action Panel */}
          <div className="p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-800/80 flex items-center justify-end gap-2">
            {onReject && (
              <button
                onClick={onReject}
                className="px-4 py-2.5 rounded-xl border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold transition-colors cursor-pointer"
              >
                Reject Booking
              </button>
            )}
            {onApprove && (
              <button
                onClick={onApprove}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
              >
                Approve & Issue Key
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Lightbox Modal for Document Zoom */}
      {zoomedDoc && (
        <div className="fixed inset-0 z-60 bg-zinc-950/90 flex items-center justify-center p-4">
          <div className="relative max-w-3xl w-full bg-zinc-900 rounded-2xl overflow-hidden p-2 space-y-2">
            <div className="flex items-center justify-between px-3 py-2 text-white font-bold text-xs">
              <span>{zoomedDoc.title}</span>
              <button onClick={() => setZoomedDoc(null)} className="p-1 hover:bg-zinc-800 rounded cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <img src={zoomedDoc.url} alt={zoomedDoc.title} className="w-full max-h-[70vh] object-contain rounded-xl" />
          </div>
        </div>
      )}
    </div>
  );
};
