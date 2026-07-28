import { NextResponse } from 'next/server';
import { vehicleService } from '../../../../../services/vehicle.service';
import { buildSuccessResponse, buildErrorResponse } from '../../../../../utils/api-response';
import { enforceAdmin } from '../../../../../utils/auth-request';
import { updateFeatureSchema } from '../../../../../validation/vehicle.schema';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const feature = await vehicleService.getFeatureById(params.id);
    return NextResponse.json(buildSuccessResponse(feature, 'Feature retrieved successfully'));
  } catch (err: any) {
    return NextResponse.json(
      buildErrorResponse(err.message || 'Feature not found', 404, 'FEATURE_NOT_FOUND'),
      { status: 404 }
    );
  }
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    enforceAdmin(req);
    const body = await req.json();

    const parsed = updateFeatureSchema.parse(body);
    const updated = await vehicleService.updateFeature(params.id, parsed as any);

    return NextResponse.json(buildSuccessResponse(updated, 'Feature updated successfully'));
  } catch (err: any) {
    const status = err.message?.includes('Forbidden') ? 403 : 400;
    return NextResponse.json(
      buildErrorResponse(err.message || 'Failed to update feature', status, 'FEATURE_UPDATE_ERROR'),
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
    await vehicleService.deleteFeature(params.id);

    return NextResponse.json(buildSuccessResponse({ id: params.id }, 'Feature deleted successfully'));
  } catch (err: any) {
    const status = err.message?.includes('Forbidden') ? 403 : 400;
    return NextResponse.json(
      buildErrorResponse(err.message || 'Failed to delete feature', status, 'FEATURE_DELETE_ERROR'),
      { status }
    );
  }
}
