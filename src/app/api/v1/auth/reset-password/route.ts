import { NextResponse } from 'next/server';
import { authService } from '../../../../../services/auth.service';
import { buildSuccessResponse, buildErrorResponse } from '../../../../../utils/api-response';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = await authService.resetPassword(body);
    return NextResponse.json(buildSuccessResponse(result, result.message));
  } catch (error: any) {
    return NextResponse.json(buildErrorResponse(error.message || 'Password reset failed', 400, 'BAD_REQUEST'), { status: 400 });
  }
}
