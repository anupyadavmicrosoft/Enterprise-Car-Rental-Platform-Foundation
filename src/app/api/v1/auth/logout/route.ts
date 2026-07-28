import { NextResponse } from 'next/server';
import { authService } from '../../../../../services/auth.service';
import { buildSuccessResponse } from '../../../../../utils/api-response';

export async function POST(req: Request) {
  const authHeader = req.headers.get('authorization') || '';
  const token = authHeader.replace('Bearer ', '').trim();
  const result = await authService.logout(token);

  const headers = new Headers();
  headers.append('Set-Cookie', 'enterprise_auth_token=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax; Secure');
  headers.append('Set-Cookie', 'enterprise_refresh_token=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax; Secure');

  return NextResponse.json(buildSuccessResponse(null, result.message), {
    status: 200,
    headers,
  });
}
