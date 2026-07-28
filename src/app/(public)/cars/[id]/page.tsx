'use client';

import React from 'react';
import { CarDetailsPage } from '../../../../pages/CarDetailsPage';

export default function AppCarDetailsPage({ params }: { params: { id: string } }) {
  return <CarDetailsPage vehicleId={params?.id || 'veh-porsche-911'} />;
}
