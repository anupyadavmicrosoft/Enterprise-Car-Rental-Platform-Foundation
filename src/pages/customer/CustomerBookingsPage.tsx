import React from 'react';
import { CustomerReservationsPage } from './CustomerReservationsPage';

export const CustomerBookingsPage: React.FC<{ onNavigate?: (s: string) => void }> = (props) => {
  return <CustomerReservationsPage {...props} />;
};

export default CustomerBookingsPage;
