import { NextResponse } from 'next/server';
import { authService } from '../../../../../services/auth.service';
import { buildSuccessResponse, buildErrorResponse } from '../../../../../utils/api-response';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const session = await authService.refreshSession(body.refreshToken);

    const headers = new Headers();
    const maxAge = 24 * 3600;
    headers.append('Set-Cookie', `enterprise_auth_token=${session.token}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax; Secure`);
    if (session.refreshToken) {
      headers.append('Set-Cookie', `enterprise_refresh_token=${session.refreshToken}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax; Secure`);
    }

    return NextResponse.json(buildSuccessResponse(session, 'Session refreshed successfully'), {
      status: 200,
      headers,
    });
  } catch (error: any) {
    return NextResponse.json(buildErrorResponse(error.message || 'Session refresh failed', 401, 'UNAUTHORIZED'), { status: 401 });
  }
}
