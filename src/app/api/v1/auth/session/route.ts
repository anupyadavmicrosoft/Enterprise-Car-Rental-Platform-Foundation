import { NextResponse } from 'next/server';
import { authService } from '../../../../../services/auth.service';
import { buildSuccessResponse, buildErrorResponse } from '../../../../../utils/api-response';

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get('authorization') || '';
    let token = authHeader.replace('Bearer ', '').trim();
    if (!token) {
      const cookieHeader = req.headers.get('cookie') || '';
      const match = cookieHeader.match(/enterprise_auth_token=([^;]+)/);
      if (match) {
        token = match[1];
      }
    }
    if (!token) {
      return NextResponse.json(buildErrorResponse('No active session token provided', 401, 'UNAUTHORIZED'), { status: 401 });
    }
    const session = await authService.authenticateSession(token);
    return NextResponse.json(buildSuccessResponse(session, 'Session details retrieved'));
  } catch (error: any) {
    return NextResponse.json(buildErrorResponse(error.message || 'Session verification failed', 401, 'UNAUTHORIZED'), { status: 401 });
  }
}
