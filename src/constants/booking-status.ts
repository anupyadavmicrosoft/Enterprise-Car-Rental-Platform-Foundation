import { BookingStatus } from '../types/booking';

export const BOOKING_STATUS_CONFIG: Record<BookingStatus, { label: string; badgeColor: string }> = {
  [BookingStatus.PENDING]: { label: 'Pending Approval', badgeColor: 'yellow' },
  [BookingStatus.PENDING_DOCUMENTS]: { label: 'Pending Documents', badgeColor: 'amber' },
  [BookingStatus.CONFIRMED]: { label: 'Confirmed', badgeColor: 'blue' },
  [BookingStatus.IN_PROGRESS]: { label: 'In Progress', badgeColor: 'indigo' },
  [BookingStatus.COMPLETED]: { label: 'Completed', badgeColor: 'green' },
  [BookingStatus.CANCELLED]: { label: 'Cancelled', badgeColor: 'red' },
  [BookingStatus.REFUNDED]: { label: 'Refunded', badgeColor: 'purple' },
};
