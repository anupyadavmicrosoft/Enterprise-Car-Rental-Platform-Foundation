import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { updateVehicleSchema, UpdateVehicleInput } from '../../validation/vehicle.schema';
import { VehicleCategory, VehicleFeature, VehicleStatus, TransmissionType, FuelType, VehicleImage } from '../../types/vehicle';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { VehicleImageUploader } from '../../components/admin/VehicleImageUploader';

interface AdminEditVehiclePageProps {
  vehicleId: string;
  onNavigate: (page: string, params?: any) => void;
}

export const AdminEditVehiclePage: React.FC<AdminEditVehiclePageProps> = ({ vehicleId, onNavigate }) => {
  const [categories, setCategories] = useState<VehicleCategory[]>([]);
  const [featuresList, setFeaturesList] = useState<VehicleFeature[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm<any>({
    resolver: zodResolver(updateVehicleSchema) as any,
  });

  useEffect(() => {
    fetchData();
  }, [vehicleId]);

  const fetchData = async () => {
    setIsLoading(true);
    setServerError(null);

    try {
      const [catRes, featRes, vehRes] = await Promise.all([
        fetch('/api/v1/categories'),
        fetch('/api/v1/features'),
        fetch(`/api/v1/vehicles/${vehicleId}`),
      ]);

      const catJson = await catRes.json();
      const featJson = await featRes.json();
      const vehJson = await vehRes.json();

      if (catRes.ok && catJson.success) setCategories(catJson.data || []);
      if (featRes.ok && featJson.success) setFeaturesList(featJson.data || []);

      if (!vehRes.ok || !vehJson.success) {
        throw new Error(vehJson.message || 'Vehicle not found');
      }

      const vehicle = vehJson.data;

      // Populate form values
      reset({
        title: vehicle.title,
        brand: vehicle.brand,
        model: vehicle.model,
        year: vehicle.year,
        licensePlate: vehicle.licensePlate,
        vin: vehicle.vin || '',
        categoryId: vehicle.categoryId || vehicle.category?.id || '',
        dailyRate: vehicle.dailyRate,
        transmission: vehicle.transmission,
        fuelType: vehicle.fuelType,
        seats: vehicle.seats,
        doors: vehicle.doors,
        mileage: vehicle.mileage,
        status: vehicle.status,
        isFeatured: vehicle.isFeatured,
        images: vehicle.images || [],
        imageUrls: vehicle.imageUrls || [],
        features: vehicle.features || [],
        description: vehicle.description || '',
        engine: vehicle.engine || '',
        horsepower: vehicle.horsepower || 0,
        acceleration: vehicle.acceleration || '',
        topSpeed: vehicle.topSpeed || '',
      });
    } catch (err: any) {
      setServerError(err.message || 'Error loading vehicle data for editing.');
    } finally {
      setIsLoading(false);
    }
  };

  const selectedFeatures = watch('features') || [];

  const handleFeatureToggle = (featureName: string) => {
    if (selectedFeatures.includes(featureName)) {
      setValue(
        'features',
        selectedFeatures.filter((f: string) => f !== featureName)
      );
    } else {
      setValue('features', [...selectedFeatures, featureName]);
    }
  };

  const onSubmit = async (data: UpdateVehicleInput) => {
    setIsSubmitting(true);
    setServerError(null);

    try {
      const res = await fetch(`/api/v1/vehicles/${vehicleId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': 'ADMIN',
        },
        body: JSON.stringify(data),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to update vehicle');
      }

      onNavigate('admin-vehicles');
    } catch (err: any) {
      setServerError(err.message || 'Error updating vehicle.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-20 text-center text-slate-500 font-semibold text-xs">
        Loading vehicle details for editing...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Button size="sm" variant="outline" onClick={() => onNavigate('admin-vehicles')}>
              ← Back to Fleet
            </Button>
            <Badge variant="purple">EDITING VEHICLE RECORD</Badge>
          </div>
          <h1 className="text-2xl font-black text-slate-900">Edit Vehicle Specification</h1>
          <p className="text-xs text-slate-500 font-mono">ID: {vehicleId}</p>
        </div>
      </div>

      {serverError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-bold">
          ⚠️ {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Core Specs */}
        <Card>
          <CardHeader>
            <CardTitle>1. Core Vehicle Identifiers</CardTitle>
            <CardDescription>Update model, registration, VIN, or vehicle title.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-3">
                <label className="block text-xs font-bold text-slate-700 mb-1">Title *</label>
                <input
                  type="text"
                  {...register('title')}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
                {errors.title && (
                  <p className="text-[11px] text-rose-600 mt-1">{String(errors.title.message)}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Brand *</label>
                <input
                  type="text"
                  {...register('brand')}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Model *</label>
                <input
                  type="text"
                  {...register('model')}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Year *</label>
                <input
                  type="number"
                  {...register('year', { valueAsNumber: true })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">License Plate *</label>
                <input
                  type="text"
                  {...register('licensePlate')}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold uppercase focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">VIN Number</label>
                <input
                  type="text"
                  {...register('vin')}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono uppercase focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Category *</label>
                <select
                  {...register('categoryId')}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
                >
                  <option value="">-- Select Category --</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pricing & Mechanical */}
        <Card>
          <CardHeader>
            <CardTitle>2. Pricing & Mechanical Specifications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Daily Rate ($)</label>
                <input
                  type="number"
                  {...register('dailyRate', { valueAsNumber: true })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-bold focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Transmission</label>
                <select
                  {...register('transmission')}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
                >
                  {Object.values(TransmissionType).map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Fuel Type</label>
                <select
                  {...register('fuelType')}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
                >
                  {Object.values(FuelType).map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
                <select
                  {...register('status')}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
                >
                  {Object.values(VehicleStatus).map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Overview / Notes</label>
              <textarea
                rows={3}
                {...register('description')}
                className="w-full p-3 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 outline-hidden"
              />
            </div>
          </CardContent>
        </Card>

        {/* Photos */}
        <Card>
          <CardHeader>
            <CardTitle>3. Photo Gallery</CardTitle>
          </CardHeader>
          <CardContent>
            <Controller
              name="images"
              control={control}
              render={({ field }) => (
                <VehicleImageUploader
                  images={field.value || []}
                  onChange={(imgs: VehicleImage[]) => {
                    field.onChange(imgs);
                    setValue(
                      'imageUrls',
                      imgs.map((i) => i.url)
                    );
                  }}
                />
              )}
            />
          </CardContent>
        </Card>

        {/* Features Checklist */}
        <Card>
          <CardHeader>
            <CardTitle>4. Included Features</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {featuresList.map((feat) => {
                const isSelected = selectedFeatures.includes(feat.name);
                return (
                  <button
                    key={feat.id}
                    type="button"
                    onClick={() => handleFeatureToggle(feat.name)}
                    className={`p-3 rounded-xl border text-left flex items-center justify-between text-xs transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50 border-blue-500 text-blue-900 font-bold'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <span className="block font-semibold">{feat.name}</span>
                      <span className="text-[10px] text-slate-400 block uppercase">{feat.category}</span>
                    </div>
                    <span>{isSelected ? '✓' : '＋'}</span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
          <Button type="button" variant="outline" onClick={() => onNavigate('admin-vehicles')}>
            Cancel
          </Button>
          <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : '💾 Update Vehicle'}
          </Button>
        </div>
      </form>
    </div>
  );
};
