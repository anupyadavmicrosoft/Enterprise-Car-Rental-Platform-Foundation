import { NextResponse } from 'next/server';
import { adminService } from '../../../../../services/admin.service';
import { buildSuccessResponse, buildErrorResponse } from '../../../../../utils/api-response';

export async function GET() {
  try {
    const settings = await adminService.getSettings();
    return NextResponse.json(buildSuccessResponse(settings, 'Platform settings retrieved successfully'));
  } catch (err: any) {
    return NextResponse.json(buildErrorResponse(err.message || 'Failed to get settings', 500), { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const updated = await adminService.updateSettings(body, 'usr_admin');
    return NextResponse.json(buildSuccessResponse(updated, 'Platform settings updated successfully'));
  } catch (err: any) {
    return NextResponse.json(buildErrorResponse(err.message || 'Failed to update settings', 500), { status: 500 });
  }
}
