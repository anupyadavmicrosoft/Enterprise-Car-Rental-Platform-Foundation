import { NextResponse } from 'next/server';
import { adminService } from '../../../../../services/admin.service';
import { buildSuccessResponse, buildErrorResponse } from '../../../../../utils/api-response';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || undefined;
    const licenses = await adminService.listLicenses(status);
    return NextResponse.json(buildSuccessResponse(licenses, 'Driver licenses retrieved successfully'));
  } catch (err: any) {
    return NextResponse.json(buildErrorResponse(err.message || 'Failed to list driver licenses', 500), { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, approve, rejectionReason } = body;

    if (!id) {
      return NextResponse.json(buildErrorResponse('License ID is required', 400), { status: 400 });
    }

    const updated = await adminService.verifyLicense(id, approve, rejectionReason, 'usr_admin');
    return NextResponse.json(buildSuccessResponse(updated, 'License verification updated successfully'));
  } catch (err: any) {
    return NextResponse.json(buildErrorResponse(err.message || 'Failed to verify license', 500), { status: 500 });
  }
}
