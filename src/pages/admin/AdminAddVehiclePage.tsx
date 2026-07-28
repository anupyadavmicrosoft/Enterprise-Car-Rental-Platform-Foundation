import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createVehicleSchema, CreateVehicleInput } from '../../validation/vehicle.schema';
import { VehicleCategory, VehicleFeature, VehicleStatus, TransmissionType, FuelType, VehicleImage } from '../../types/vehicle';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { VehicleImageUploader } from '../../components/admin/VehicleImageUploader';

interface AdminAddVehiclePageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const AdminAddVehiclePage: React.FC<AdminAddVehiclePageProps> = ({ onNavigate }) => {
  const [categories, setCategories] = useState<VehicleCategory[]>([]);
  const [featuresList, setFeaturesList] = useState<VehicleFeature[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    fetchMetadata();
  }, []);

  const fetchMetadata = async () => {
    try {
      const [catRes, featRes] = await Promise.all([
        fetch('/api/v1/categories'),
        fetch('/api/v1/features'),
      ]);

      const catJson = await catRes.json();
      const featJson = await featRes.json();

      if (catRes.ok && catJson.success) setCategories(catJson.data || []);
      if (featRes.ok && featJson.success) setFeaturesList(featJson.data || []);
    } catch (err) {
      console.error('Failed to load categories or features', err);
    }
  };

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors },
  } = useForm<any>({
    resolver: zodResolver(createVehicleSchema) as any,
    defaultValues: {
      title: '',
      brand: '',
      model: '',
      year: new Date().getFullYear(),
      licensePlate: '',
      vin: '',
      categoryId: '',
      dailyRate: 500,
      transmission: TransmissionType.AUTOMATIC,
      fuelType: FuelType.PETROL,
      seats: 5,
      doors: 4,
      mileage: 0,
      status: VehicleStatus.AVAILABLE,
      isFeatured: false,
      images: [],
      imageUrls: [],
      features: [],
      description: '',
      engine: '',
      horsepower: 400,
      acceleration: '',
      topSpeed: '',
    },
  });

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

  const onSubmit = async (data: CreateVehicleInput) => {
    setIsSubmitting(true);
    setServerError(null);

    try {
      const res = await fetch('/api/v1/vehicles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': 'ADMIN',
        },
        body: JSON.stringify(data),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to create vehicle');
      }

      onNavigate('admin-vehicles');
    } catch (err: any) {
      setServerError(err.message || 'Error adding new vehicle.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Title Bar */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onNavigate('admin-vehicles')}
            >
              ← Back to Fleet
            </Button>
            <Badge variant="blue">ADMIN FLEET CREATOR</Badge>
          </div>
          <h1 className="text-2xl font-black text-slate-900">Add New Vehicle to Inventory</h1>
          <p className="text-xs text-slate-500">
            Create a production vehicle listing with full specifications, images, and feature tags.
          </p>
        </div>
      </div>

      {serverError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-bold">
          ⚠️ {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Core Vehicle Information */}
        <Card>
          <CardHeader>
            <CardTitle>1. General Vehicle Details</CardTitle>
            <CardDescription>Primary vehicle title, brand, model, registration & VIN identifiers.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Title */}
              <div className="md:col-span-3">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Vehicle Listing Title *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Porsche 911 GT3 RS"
                  {...register('title')}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
                {errors.title && (
                  <p className="text-[11px] text-rose-600 mt-1 font-semibold">{String(errors.title.message)}</p>
                )}
              </div>

              {/* Brand */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Brand / Make *</label>
                <input
                  type="text"
                  placeholder="e.g. Porsche"
                  {...register('brand')}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
                {errors.brand && (
                  <p className="text-[11px] text-rose-600 mt-1 font-semibold">{String(errors.brand.message)}</p>
                )}
              </div>

              {/* Model */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Model *</label>
                <input
                  type="text"
                  placeholder="e.g. 911 GT3 RS"
                  {...register('model')}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
                {errors.model && (
                  <p className="text-[11px] text-rose-600 mt-1 font-semibold">{String(errors.model.message)}</p>
                )}
              </div>

              {/* Model Year */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Model Year *</label>
                <input
                  type="number"
                  {...register('year', { valueAsNumber: true })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
                {errors.year && (
                  <p className="text-[11px] text-rose-600 mt-1 font-semibold">{String(errors.year.message)}</p>
                )}
              </div>

              {/* Registration Number / License Plate */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Registration / License Plate (Unique) *
                </label>
                <input
                  type="text"
                  placeholder="e.g. LUX-911-RS"
                  {...register('licensePlate')}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold uppercase focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
                {errors.licensePlate && (
                  <p className="text-[11px] text-rose-600 mt-1 font-semibold">{String(errors.licensePlate.message)}</p>
                )}
              </div>

              {/* VIN */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  VIN (Vehicle Identification No)
                </label>
                <input
                  type="text"
                  placeholder="e.g. WP0ZZZ99ZLS123456"
                  {...register('vin')}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono uppercase focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
                {errors.vin && (
                  <p className="text-[11px] text-rose-600 mt-1 font-semibold">{String(errors.vin.message)}</p>
                )}
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Vehicle Category *</label>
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
                {errors.categoryId && (
                  <p className="text-[11px] text-rose-600 mt-1 font-semibold">{String(errors.categoryId.message)}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Rates & Specifications */}
        <Card>
          <CardHeader>
            <CardTitle>2. Pricing & Mechanical Specifications</CardTitle>
            <CardDescription>Daily rate ($/day), transmission, fuel type, seating capacity, and engine specs.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {/* Daily Rate */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Daily Rental Rate ($ USD) *
                </label>
                <input
                  type="number"
                  step="1"
                  placeholder="e.g. 950"
                  {...register('dailyRate', { valueAsNumber: true })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
                {errors.dailyRate && (
                  <p className="text-[11px] text-rose-600 mt-1 font-semibold">{String(errors.dailyRate.message)}</p>
                )}
              </div>

              {/* Transmission */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Transmission *</label>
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

              {/* Fuel Type */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Fuel Type *</label>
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

              {/* Initial Status */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Initial Fleet Status *</label>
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

              {/* Seats */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Passenger Seats</label>
                <input
                  type="number"
                  {...register('seats', { valueAsNumber: true })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
              </div>

              {/* Doors */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Doors</label>
                <input
                  type="number"
                  {...register('doors', { valueAsNumber: true })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
              </div>

              {/* Mileage */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Current Odometer Mileage</label>
                <input
                  type="number"
                  {...register('mileage', { valueAsNumber: true })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
              </div>

              {/* Featured Checkbox */}
              <div className="flex items-center pt-5">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-800">
                  <input
                    type="checkbox"
                    {...register('isFeatured')}
                    className="w-4 h-4 text-blue-600 rounded-xs border-slate-300 focus:ring-blue-500 cursor-pointer"
                  />
                  <span>★ Feature on Homepage Showcase</span>
                </label>
              </div>
            </div>

            {/* Performance Extended Specs */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Engine Specs</label>
                <input
                  type="text"
                  placeholder="e.g. 4.0L Flat-6"
                  {...register('engine')}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Horsepower (HP)</label>
                <input
                  type="number"
                  placeholder="518"
                  {...register('horsepower', { valueAsNumber: true })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Acceleration (0-60)</label>
                <input
                  type="text"
                  placeholder="e.g. 3.0s"
                  {...register('acceleration')}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Top Speed</label>
                <input
                  type="text"
                  placeholder="e.g. 184 mph"
                  {...register('topSpeed')}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Vehicle Description / Executive Overview
              </label>
              <textarea
                rows={3}
                placeholder="Provide a compelling executive overview of performance, aerodynamics, or luxury cabin features..."
                {...register('description')}
                className="w-full p-3 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 outline-hidden"
              />
            </div>
          </CardContent>
        </Card>

        {/* Photos & Gallery */}
        <Card>
          <CardHeader>
            <CardTitle>3. Vehicle Photos & Image Management</CardTitle>
            <CardDescription>Upload multiple high-resolution photos, adjust sequence, and pick primary thumbnail.</CardDescription>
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

        {/* Vehicle Features Checklist */}
        <Card>
          <CardHeader>
            <CardTitle>4. Included Features & Amenities</CardTitle>
            <CardDescription>Select luxury, safety, and tech options equipped on this vehicle.</CardDescription>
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

        {/* Form Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
          <Button
            type="button"
            variant="outline"
            onClick={() => onNavigate('admin-vehicles')}
          >
            Cancel
          </Button>
          <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting ? 'Saving Vehicle...' : '✓ Create Vehicle Entry'}
          </Button>
        </div>
      </form>
    </div>
  );
};
