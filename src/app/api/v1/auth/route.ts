import { NextResponse } from 'next/server';
import { buildSuccessResponse } from '../../../../utils/api-response';

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  return NextResponse.json(buildSuccessResponse({ token: 'mock_jwt_token', user: body }, 'Authenticated successfully'));
}
