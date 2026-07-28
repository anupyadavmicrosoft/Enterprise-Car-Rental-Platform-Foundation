import { NextResponse } from 'next/server';
import { vehicleService } from '../../../../services/vehicle.service';
import { buildSuccessResponse, buildErrorResponse } from '../../../../utils/api-response';
import { enforceAdmin } from '../../../../utils/auth-request';
import { createFeatureSchema } from '../../../../validation/vehicle.schema';

export async function GET() {
  try {
    const features = await vehicleService.listFeatures();
    return NextResponse.json(buildSuccessResponse(features, 'Features retrieved successfully'));
  } catch (err: any) {
    return NextResponse.json(
      buildErrorResponse(err.message || 'Failed to fetch features', 500, 'FEATURES_FETCH_ERROR'),
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    enforceAdmin(req);
    const body = await req.json();

    const parsed = createFeatureSchema.parse(body);
    const feature = await vehicleService.createFeature(parsed as any);

    return NextResponse.json(
      buildSuccessResponse(feature, 'Feature created successfully'),
      { status: 201 }
    );
  } catch (err: any) {
    const status = err.message?.includes('Forbidden') ? 403 : 400;
    return NextResponse.json(
      buildErrorResponse(err.message || 'Failed to create feature', status, 'FEATURE_CREATE_ERROR'),
      { status }
    );
  }
}
