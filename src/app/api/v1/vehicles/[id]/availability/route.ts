import { NextResponse } from 'next/server';
import { vehicleService } from '../../../../../../services/vehicle.service';
import { buildSuccessResponse, buildErrorResponse } from '../../../../../../utils/api-response';
import { enforceAdmin } from '../../../../../../utils/auth-request';
import { createAvailabilitySchema } from '../../../../../../validation/vehicle.schema';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const vehicleId = params.id;
    const availabilities = await vehicleService.listAvailability(vehicleId);
    return NextResponse.json(
      buildSuccessResponse(availabilities, 'Vehicle availability schedule retrieved successfully')
    );
  } catch (err: any) {
    return NextResponse.json(
      buildErrorResponse(err.message || 'Failed to retrieve availability', 500, 'AVAILABILITY_FETCH_ERROR'),
      { status: 500 }
    );
  }
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    enforceAdmin(req);
    const vehicleId = params.id;
    const body = await req.json();

    const parsed = createAvailabilitySchema.parse({ ...body, vehicleId });
    const created = await vehicleService.createAvailability(parsed as any);

    return NextResponse.json(
      buildSuccessResponse(created, 'Availability block created successfully'),
      { status: 201 }
    );
  } catch (err: any) {
    const status = err.message?.includes('Forbidden') ? 403 : 400;
    return NextResponse.json(
      buildErrorResponse(err.message || 'Failed to create availability', status, 'AVAILABILITY_CREATE_ERROR'),
      { status }
    );
  }
}
