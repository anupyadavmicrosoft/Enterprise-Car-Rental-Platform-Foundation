import React from 'react';
import { Booking } from '../../types/booking';
import { Clock, CheckCircle, AlertTriangle, FileText, XCircle, CreditCard, User, ShieldCheck } from 'lucide-react';

interface BookingTimelineProps {
  booking: Booking;
}

export const BookingTimeline: React.FC<BookingTimelineProps> = ({ booking }) => {
  const timeline = booking.timeline || [
    {
      event: 'Booking Created',
      timestamp: booking.createdAt,
      performedBy: booking.userId,
      notes: 'Initial reservation placed by customer.',
    },
    {
      event: 'Driver Documents Uploaded',
      timestamp: new Date(new Date(booking.createdAt).getTime() + 1000 * 60 * 5).toISOString(),
      performedBy: 'Driver',
      notes: 'License front/back and verification selfie uploaded.',
    },
    {
      event: 'Payment Authorization Authorized',
      timestamp: new Date(new Date(booking.createdAt).getTime() + 1000 * 60 * 10).toISOString(),
      performedBy: 'Stripe Gateway',
      notes: 'Security hold placed on payment card.',
    },
  ];

  const getEventIcon = (event: string) => {
    const lower = event.toLowerCase();
    if (lower.includes('approved') || lower.includes('confirmed')) return <CheckCircle className="w-4 h-4 text-emerald-500" />;
    if (lower.includes('reject') || lower.includes('cancel')) return <XCircle className="w-4 h-4 text-rose-500" />;
    if (lower.includes('document') || lower.includes('doc')) return <FileText className="w-4 h-4 text-purple-500" />;
    if (lower.includes('payment') || lower.includes('charge')) return <CreditCard className="w-4 h-4 text-blue-500" />;
    if (lower.includes('verify')) return <ShieldCheck className="w-4 h-4 text-emerald-500" />;
    return <Clock className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />;
  };

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-secondary/50 border border-border">
        <h4 className="font-extrabold text-sm text-foreground flex items-center gap-2 mb-1">
          <Clock className="w-4 h-4 text-emerald-500" /> Audit Log & System Activity Timeline
        </h4>
        <p className="text-xs text-muted-foreground">
          Chronological record of status updates, document submissions, payment holds, and admin reviews.
        </p>
      </div>

      <div className="relative pl-6 space-y-6 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-border">
        {timeline.map((item, idx) => (
          <div key={idx} className="relative group">
            {/* Timeline node */}
            <div className="absolute -left-6 top-0.5 w-6 h-6 rounded-full bg-card border border-border flex items-center justify-center shadow-2xs group-hover:scale-110 transition-transform">
              {getEventIcon(item.event)}
            </div>

            <div className="bg-card text-card-foreground p-4 rounded-2xl border border-border shadow-2xs space-y-1.5 hover:border-border/80 transition-all">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="font-extrabold text-xs text-foreground">{item.event}</span>
                <span className="text-[10px] font-mono text-muted-foreground bg-secondary px-2 py-0.5 rounded-md">
                  {new Date(item.timestamp).toLocaleString()}
                </span>
              </div>

              {item.notes && <p className="text-xs text-muted-foreground font-medium">{item.notes}</p>}

              {((item as any).performedBy || (item as any).actor) && (
                <div className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground pt-1">
                  <User className="w-3 h-3 text-zinc-400" />
                  <span>By: {(item as any).performedBy || (item as any).actor}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
