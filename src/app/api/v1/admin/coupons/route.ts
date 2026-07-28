import { NextResponse } from 'next/server';
import { adminService } from '../../../../../services/admin.service';
import { buildSuccessResponse, buildErrorResponse } from '../../../../../utils/api-response';

export async function GET() {
  try {
    const coupons = await adminService.listCoupons();
    return NextResponse.json(buildSuccessResponse(coupons, 'Coupons retrieved successfully'));
  } catch (err: any) {
    return NextResponse.json(buildErrorResponse(err.message || 'Failed to list coupons', 500), { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const coupon = await adminService.createCoupon(body, 'usr_admin');
    return NextResponse.json(buildSuccessResponse(coupon, 'Coupon created successfully'), { status: 201 });
  } catch (err: any) {
    return NextResponse.json(buildErrorResponse(err.message || 'Failed to create coupon', 500), { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id } = body;
    if (!id) return NextResponse.json(buildErrorResponse('Coupon ID required', 400), { status: 400 });

    const updated = await adminService.toggleCoupon(id, 'usr_admin');
    return NextResponse.json(buildSuccessResponse(updated, 'Coupon status toggled successfully'));
  } catch (err: any) {
    return NextResponse.json(buildErrorResponse(err.message || 'Failed to toggle coupon', 500), { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json(buildErrorResponse('Coupon ID required', 400), { status: 400 });

    await adminService.deleteCoupon(id, 'usr_admin');
    return NextResponse.json(buildSuccessResponse({ id }, 'Coupon deleted successfully'));
  } catch (err: any) {
    return NextResponse.json(buildErrorResponse(err.message || 'Failed to delete coupon', 500), { status: 500 });
  }
}
