import { z } from 'zod';

export const createBookingSchema = z.object({
  vehicleId: z.string().min(1, 'Vehicle ID is required'),
  startDate: z.string().refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid start date format' }),
  endDate: z.string().refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid end date format' }),
  pickupLocation: z.string().min(2, 'Pickup location is required'),
  dropoffLocation: z.string().min(2, 'Dropoff location is required'),
  notes: z.string().optional(),
}).refine((data) => new Date(data.endDate) > new Date(data.startDate), {
  message: 'End date must be after start date',
  path: ['endDate'],
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
