import { NextResponse } from 'next/server';
import { vehicleService } from '../../../../services/vehicle.service';
import { buildSuccessResponse, buildErrorResponse } from '../../../../utils/api-response';
import { enforceAdmin } from '../../../../utils/auth-request';
import { createCategorySchema } from '../../../../validation/vehicle.schema';

export async function GET() {
  try {
    const categories = await vehicleService.listCategories();
    return NextResponse.json(buildSuccessResponse(categories, 'Categories retrieved successfully'));
  } catch (err: any) {
    return NextResponse.json(
      buildErrorResponse(err.message || 'Failed to fetch categories', 500, 'CATEGORIES_FETCH_ERROR'),
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    enforceAdmin(req);
    const body = await req.json();

    const parsed = createCategorySchema.parse(body);
    const category = await vehicleService.createCategory(parsed as any);

    return NextResponse.json(
      buildSuccessResponse(category, 'Category created successfully'),
      { status: 201 }
    );
  } catch (err: any) {
    const status = err.message?.includes('Forbidden') ? 403 : 400;
    return NextResponse.json(
      buildErrorResponse(err.message || 'Failed to create category', status, 'CATEGORY_CREATE_ERROR'),
      { status }
    );
  }
}
