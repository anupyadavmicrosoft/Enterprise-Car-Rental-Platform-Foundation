import { NextResponse } from 'next/server';
import { authService } from '../../../../../services/auth.service';
import { buildSuccessResponse, buildErrorResponse } from '../../../../../utils/api-response';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const userAgent = req.headers.get('user-agent') || undefined;
    const ipAddress = req.headers.get('x-forwarded-for') || undefined;
    const session = await authService.login(body, userAgent, ipAddress);

    // Secure cookie headers configuration
    const headers = new Headers();
    const maxAge = body.rememberMe ? 30 * 24 * 3600 : 24 * 3600;
    const proto = req.headers.get('x-forwarded-proto');
    const isHttps = proto === 'https' || req.url.startsWith('https:');
    const secureFlag = isHttps ? '; Secure' : '';

    headers.append('Set-Cookie', `enterprise_auth_token=${session.token}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${secureFlag}`);
    if (session.refreshToken) {
      headers.append('Set-Cookie', `enterprise_refresh_token=${session.refreshToken}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${secureFlag}`);
    }
    if (session.user?.role) {
      headers.append('Set-Cookie', `enterprise_user_role=${session.user.role}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secureFlag}`);
    }

    return NextResponse.json(buildSuccessResponse(session, 'Authenticated successfully'), {
      status: 200,
      headers,
    });
  } catch (error: any) {
    return NextResponse.json(buildErrorResponse(error.message || 'Authentication failed', 401, 'UNAUTHORIZED'), { status: 401 });
  }
}
