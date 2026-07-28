import { NextResponse } from 'next/server';
import { bookingService } from '../../../../../services/booking.service';
import { buildSuccessResponse, buildErrorResponse } from '../../../../../utils/api-response';
import { BookingStatus } from '../../../../../types/booking';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('query') || undefined;
    const status = (searchParams.get('status') as BookingStatus) || undefined;
    const vehicleId = searchParams.get('vehicleId') || undefined;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    const data = await bookingService.listBookings({ query, status, vehicleId, page, limit });
    return NextResponse.json(buildSuccessResponse(data, 'Bookings retrieved successfully'));
  } catch (err: any) {
    return NextResponse.json(buildErrorResponse(err.message || 'Failed to list bookings', 500), { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, status, notes, vehicleId, startDate, endDate } = body;

    if (!id) {
      return NextResponse.json(buildErrorResponse('Booking ID is required', 400), { status: 400 });
    }

    const updates: any = {};
    if (status) updates.status = status;
    if (notes !== undefined) updates.notes = notes;
    if (vehicleId) updates.vehicleId = vehicleId;
    if (startDate) updates.startDate = new Date(startDate);
    if (endDate) updates.endDate = new Date(endDate);

    const updated = await bookingService.updateBooking(id, updates, 'usr_admin');
    return NextResponse.json(buildSuccessResponse(updated, 'Booking updated successfully'));
  } catch (err: any) {
    return NextResponse.json(buildErrorResponse(err.message || 'Failed to update booking', 500), { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(buildErrorResponse('Booking ID is required', 400), { status: 400 });
    }

    await bookingService.deleteBooking(id, 'usr_admin');
    return NextResponse.json(buildSuccessResponse({ id }, 'Booking cancelled/deleted successfully'));
  } catch (err: any) {
    return NextResponse.json(buildErrorResponse(err.message || 'Failed to delete booking', 500), { status: 500 });
  }
}
