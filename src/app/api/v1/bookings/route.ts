import { NextResponse } from 'next/server';
import { bookingService } from '../../../../services/booking.service';
import { buildSuccessResponse } from '../../../../utils/api-response';

export async function POST(req: Request) {
  const body = await req.json();
  const booking = await bookingService.createBooking('usr_customer', body);
  return NextResponse.json(buildSuccessResponse(booking, 'Booking created successfully'), { status: 201 });
}
