import { NextResponse } from 'next/server';
import { vehicleService } from '../../../../../services/vehicle.service';
import { buildSuccessResponse, buildErrorResponse } from '../../../../../utils/api-response';
import { enforceAdmin } from '../../../../../utils/auth-request';
import { updateVehicleSchema } from '../../../../../validation/vehicle.schema';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const vehicleId = params.id;
    const vehicle = await vehicleService.getVehicleById(vehicleId);
    return NextResponse.json(buildSuccessResponse(vehicle, 'Vehicle details retrieved successfully'));
  } catch (err: any) {
    return NextResponse.json(
      buildErrorResponse(err.message || 'Vehicle not found', 404, 'VEHICLE_NOT_FOUND'),
      { status: 404 }
    );
  }
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    enforceAdmin(req);
    const vehicleId = params.id;
    const body = await req.json();

    const parsed = updateVehicleSchema.parse(body);
    const updated = await vehicleService.updateVehicle(vehicleId, parsed as any);

    return NextResponse.json(buildSuccessResponse(updated, 'Vehicle updated successfully'));
  } catch (err: any) {
    const status = err.message?.includes('Forbidden') ? 403 : 400;
    return NextResponse.json(
      buildErrorResponse(err.message || 'Failed to update vehicle', status, 'VEHICLE_UPDATE_ERROR'),
      { status }
    );
  }
}

export async function PATCH(req: Request, context: { params: { id: string } }) {
  return PUT(req, context);
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    enforceAdmin(req);
    const vehicleId = params.id;
    await vehicleService.deleteVehicle(vehicleId);

    return NextResponse.json(buildSuccessResponse({ id: vehicleId }, 'Vehicle soft deleted successfully'));
  } catch (err: any) {
    const status = err.message?.includes('Forbidden') ? 403 : 400;
    return NextResponse.json(
      buildErrorResponse(err.message || 'Failed to delete vehicle', status, 'VEHICLE_DELETE_ERROR'),
      { status }
    );
  }
}
