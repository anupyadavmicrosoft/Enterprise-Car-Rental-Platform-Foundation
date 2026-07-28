import { NextResponse } from 'next/server';
import { authService } from '../../../../../services/auth.service';
import { authenticateRequest } from '../../../../../middleware/auth.middleware';
import { buildSuccessResponse, buildErrorResponse } from '../../../../../utils/api-response';

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('authorization') || '';
    const session = await authenticateRequest({ authorization: authHeader });
    const body = await req.json();
    const result = await authService.changePassword(session.user.id, body);
    return NextResponse.json(buildSuccessResponse(result, result.message));
  } catch (error: any) {
    return NextResponse.json(buildErrorResponse(error.message || 'Change password failed', 400, 'BAD_REQUEST'), { status: 400 });
  }
}
