import { NextResponse } from 'next/server';
import { adminService } from '../../../../../services/admin.service';
import { buildSuccessResponse, buildErrorResponse } from '../../../../../utils/api-response';

export async function GET() {
  try {
    const agreements = await adminService.listAgreements();
    return NextResponse.json(buildSuccessResponse(agreements, 'Rental agreements retrieved successfully'));
  } catch (err: any) {
    return NextResponse.json(buildErrorResponse(err.message || 'Failed to list agreements', 500), { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json(buildErrorResponse('Agreement ID and status are required', 400), { status: 400 });
    }

    const updated = await adminService.updateAgreementStatus(id, status, 'usr_admin');
    return NextResponse.json(buildSuccessResponse(updated, 'Rental agreement updated successfully'));
  } catch (err: any) {
    return NextResponse.json(buildErrorResponse(err.message || 'Failed to update agreement', 500), { status: 500 });
  }
}
