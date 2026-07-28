import { NextResponse } from 'next/server';
import { auditService } from '../../../../../services/audit.service';
import { buildSuccessResponse, buildErrorResponse } from '../../../../../utils/api-response';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('query') || undefined;
    const action = searchParams.get('action') || undefined;
    const resource = searchParams.get('resource') || undefined;
    const status = searchParams.get('status') || undefined;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '15', 10);

    const data = await auditService.searchLogs({ query, action, resource, status, page, limit });
    return NextResponse.json(buildSuccessResponse(data, 'Audit logs retrieved successfully'));
  } catch (err: any) {
    return NextResponse.json(buildErrorResponse(err.message || 'Failed to retrieve audit logs', 500), { status: 500 });
  }
}
