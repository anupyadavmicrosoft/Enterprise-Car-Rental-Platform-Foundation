import { NextResponse } from 'next/server';
import { vehicleService } from '../../../../services/vehicle.service';
import { buildSuccessResponse, buildErrorResponse } from '../../../../utils/api-response';
import { getRoleFromRequest, enforceAdmin } from '../../../../utils/auth-request';
import { createVehicleSchema } from '../../../../validation/vehicle.schema';
import { USER_ROLES } from '../../../../constants/roles';
import { VehicleStatus, TransmissionType, FuelType } from '../../../../types/vehicle';

export async function GET(req: Request) {
  try {
    const role = getRoleFromRequest(req);
    const url = new URL(req.url);

    const searchQuery = url.searchParams.get('searchQuery') || url.searchParams.get('q') || undefined;
    const categoryId = url.searchParams.get('categoryId') || undefined;
    const brand = url.searchParams.get('brand') || undefined;
    const statusParam = url.searchParams.get('status') as VehicleStatus | undefined;
    const transmission = url.searchParams.get('transmission') as TransmissionType | undefined;
    const fuelType = url.searchParams.get('fuelType') as FuelType | undefined;
    const minPrice = url.searchParams.get('minPrice') ? Number(url.searchParams.get('minPrice')) : undefined;
    const maxPrice = url.searchParams.get('maxPrice') ? Number(url.searchParams.get('maxPrice')) : undefined;
    const seats = url.searchParams.get('seats') ? Number(url.searchParams.get('seats')) : undefined;
    const isFeatured = url.searchParams.get('isFeatured') === 'true' ? true : undefined;
    const sortBy = (url.searchParams.get('sortBy') as any) || 'title_asc';
    const page = url.searchParams.get('page') ? Number(url.searchParams.get('page')) : 1;
    const limit = url.searchParams.get('limit') ? Number(url.searchParams.get('limit')) : 10;
    const includeDeleted = role === USER_ROLES.ADMIN && url.searchParams.get('includeDeleted') === 'true';

    // Role access enforcement for default filters
    let status = statusParam;
    if (role === USER_ROLES.CUSTOMER && !statusParam) {
      status = VehicleStatus.AVAILABLE;
    }

    const paginatedResult = await vehicleService.listPaginatedVehicles({
      searchQuery,
      categoryId,
      brand,
      status,
      transmission,
      fuelType,
      minPrice,
      maxPrice,
      seats,
      isFeatured,
      sortBy,
      page,
      limit,
      includeDeleted,
    });

    return NextResponse.json(
      buildSuccessResponse(paginatedResult, 'Vehicles retrieved successfully')
    );
  } catch (err: any) {
    return NextResponse.json(
      buildErrorResponse(err.message || 'Failed to fetch vehicles', 500, 'VEHICLE_FETCH_ERROR'),
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    enforceAdmin(req);
    const body = await req.json();

    const parsed = createVehicleSchema.parse(body);

    const vehicle = await vehicleService.createVehicle(parsed as any);

    return NextResponse.json(
      buildSuccessResponse(vehicle, 'Vehicle created successfully'),
      { status: 201 }
    );
  } catch (err: any) {
    const status = err.message?.includes('Forbidden') ? 403 : 400;
    return NextResponse.json(
      buildErrorResponse(err.message || 'Failed to create vehicle', status, 'VEHICLE_CREATE_ERROR'),
      { status }
    );
  }
}
