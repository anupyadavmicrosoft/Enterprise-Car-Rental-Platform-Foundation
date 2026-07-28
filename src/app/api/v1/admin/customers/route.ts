import { NextResponse } from 'next/server';
import { userRepository } from '../../../../../repositories/user.repository';
import { buildSuccessResponse, buildErrorResponse } from '../../../../../utils/api-response';
import { AccountStatus } from '../../../../../types/user';
import { auditService } from '../../../../../services/audit.service';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('query') || undefined;
    const status = (searchParams.get('status') as AccountStatus) || undefined;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    const result = await userRepository.searchCustomers({ query, status, page, limit });
    return NextResponse.json(buildSuccessResponse(result, 'Customer directory fetched successfully'));
  } catch (err: any) {
    return NextResponse.json(buildErrorResponse(err.message || 'Failed to fetch customer directory', 500), { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, status, profile } = body;

    if (!id) {
      return NextResponse.json(buildErrorResponse('Customer ID is required', 400), { status: 400 });
    }

    let updated;
    if (status) {
      updated = await userRepository.toggleUserStatus(id, status);
      await auditService.recordAction('usr_admin', 'TOGGLE_CUSTOMER_STATUS', 'USER', { userId: id, status });
    }

    if (profile) {
      updated = await userRepository.updateProfile(id, profile);
      await auditService.recordAction('usr_admin', 'UPDATE_CUSTOMER_PROFILE', 'USER', { userId: id, profile });
    }

    return NextResponse.json(buildSuccessResponse(updated, 'Customer updated successfully'));
  } catch (err: any) {
    return NextResponse.json(buildErrorResponse(err.message || 'Failed to update customer', 500), { status: 500 });
  }
}
