import { NextResponse } from 'next/server';
import { adminService } from '../../../../../services/admin.service';
import { buildSuccessResponse, buildErrorResponse } from '../../../../../utils/api-response';

export async function GET() {
  try {
    const metrics = await adminService.getDashboardMetrics();
    return NextResponse.json(buildSuccessResponse(metrics, 'Dashboard metrics retrieved successfully'));
  } catch (err: any) {
    return NextResponse.json(buildErrorResponse(err.message || 'Failed to fetch dashboard metrics', 500), { status: 500 });
  }
}
