import { NextResponse } from 'next/server';
import { vehicleService } from '../../../../../services/vehicle.service';
import { buildSuccessResponse, buildErrorResponse } from '../../../../../utils/api-response';
import { enforceAdmin } from '../../../../../utils/auth-request';
import { updateCategorySchema } from '../../../../../validation/vehicle.schema';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const category = await vehicleService.getCategoryById(params.id);
    return NextResponse.json(buildSuccessResponse(category, 'Category retrieved successfully'));
  } catch (err: any) {
    return NextResponse.json(
      buildErrorResponse(err.message || 'Category not found', 404, 'CATEGORY_NOT_FOUND'),
      { status: 404 }
    );
  }
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    enforceAdmin(req);
    const body = await req.json();

    const parsed = updateCategorySchema.parse(body);
    const updated = await vehicleService.updateCategory(params.id, parsed as any);

    return NextResponse.json(buildSuccessResponse(updated, 'Category updated successfully'));
  } catch (err: any) {
    const status = err.message?.includes('Forbidden') ? 403 : 400;
    return NextResponse.json(
      buildErrorResponse(err.message || 'Failed to update category', status, 'CATEGORY_UPDATE_ERROR'),
      { status }
    );
  }
}

export async function PATCH(req: Request, context: { params: { id: string } }) {
  return PUT(req, context);
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    enforceAdmin(req);
    await vehicleService.deleteCategory(params.id);

    return NextResponse.json(buildSuccessResponse({ id: params.id }, 'Category deleted successfully'));
  } catch (err: any) {
    const status = err.message?.includes('Forbidden') ? 403 : 400;
    return NextResponse.json(
      buildErrorResponse(err.message || 'Failed to delete category', status, 'CATEGORY_DELETE_ERROR'),
      { status }
    );
  }
}
