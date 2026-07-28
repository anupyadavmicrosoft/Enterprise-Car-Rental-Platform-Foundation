import { NextResponse } from 'next/server';
import { auditService } from '../../../../services/audit.service';
import { buildSuccessResponse } from '../../../../utils/api-response';

export async function GET() {
  await auditService.recordAction('admin_user', 'VIEW_ADMIN_METRICS', 'system');
  return NextResponse.json(buildSuccessResponse({ status: 'admin_active', metrics: { fleetSize: 42, totalRevenue: 125400 } }));
}
