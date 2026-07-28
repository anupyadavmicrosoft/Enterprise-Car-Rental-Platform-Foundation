import { NextResponse } from 'next/server';
import { adminService } from '../../../../../services/admin.service';
import { buildSuccessResponse, buildErrorResponse } from '../../../../../utils/api-response';

export async function GET() {
  try {
    const notifications = await adminService.listNotifications();
    return NextResponse.json(buildSuccessResponse(notifications, 'Notifications retrieved successfully'));
  } catch (err: any) {
    return NextResponse.json(buildErrorResponse(err.message || 'Failed to list notifications', 500), { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id } = body;
    if (!id) return NextResponse.json(buildErrorResponse('Notification ID required', 400), { status: 400 });

    await adminService.markNotificationRead(id);
    return NextResponse.json(buildSuccessResponse({ id }, 'Notification marked as read'));
  } catch (err: any) {
    return NextResponse.json(buildErrorResponse(err.message || 'Failed to update notification', 500), { status: 500 });
  }
}
