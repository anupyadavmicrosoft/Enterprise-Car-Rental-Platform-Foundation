import { NextResponse } from 'next/server';
import { paymentService } from '../../../../services/payment.service';
import { buildSuccessResponse } from '../../../../utils/api-response';

export async function POST(req: Request) {
  const body = await req.json();
  const intent = await paymentService.createPaymentIntent(body);
  return NextResponse.json(buildSuccessResponse(intent, 'Payment intent generated'));
}
