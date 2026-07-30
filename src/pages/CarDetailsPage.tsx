import React, { useState, useEffect } from 'react';
import { Breadcrumb } from '../components/public/Breadcrumb';
import { VehicleCard } from '../components/public/VehicleCard';
import { SEOMetadata } from '../components/public/SEOMetadata';
import { SEED_VEHICLES, VehicleExtended } from '../data/mockVehicles';
import { vehicleRepository } from '../repositories/vehicle.repository';
import { CustomerBookingModal } from '../components/customer/CustomerBookingModal';
import {
  Star,
  Gauge,
  Fuel,
  Users,
  Calendar,
  ShieldCheck,
  Zap,
  CheckCircle,
  Phone,
  Clock,
  ArrowRight,
  ChevronRight,
  Info,
  Maximize2,
  Heart,
  Share2,
} from 'lucide-react';

export interface CarDetailsPageProps {
  vehicleId?: string;
  onNavigate?: (page: string, params?: any) => void;
  onSelectVehicle?: (vehicle: VehicleExtended) => void;
}

export const CarDetailsPage: React.FC<CarDetailsPageProps> = ({
  vehicleId = 'veh-porsche-911',
  onNavigate,
  onSelectVehicle,
}) => {
  const [vehicle, setVehicle] = useState<VehicleExtended>(
    () => SEED_VEHICLES.find((v) => v.id === vehicleId) || SEED_VEHICLES[0]
  );
  const [allVehicles, setAllVehicles] = useState<VehicleExtended[]>(SEED_VEHICLES);

  useEffect(() => {
    vehicleRepository.findById(vehicleId).then((found) => {
      if (found) setVehicle(found as VehicleExtended);
    }).catch(() => {});

    vehicleRepository.findMany({ limit: 20 }).then((res) => {
      setAllVehicles(res as VehicleExtended[]);
    }).catch(() => {});
  }, [vehicleId]);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [rentalDays, setRentalDays] = useState(3);
  const [pickupLocation, setPickupLocation] = useState('New York (JFK Airport)');
  const [isLiked, setIsLiked] = useState(false);
  const [showFullGallery, setShowFullGallery] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);

  // Discount calculation
  const isWeeklyDiscount = rentalDays >= 7;
  const isMonthlyDiscount = rentalDays >= 30;
  let discountPercent = 0;
  if (isMonthlyDiscount) discountPercent = vehicle.monthlyRateDiscountPercentage || 25;
  else if (isWeeklyDiscount) discountPercent = vehicle.weeklyRateDiscountPercentage || 12;

  const rawTotal = vehicle.dailyRate * rentalDays;
  const discountAmount = Math.round((rawTotal * discountPercent) / 100);
  const netTotal = rawTotal - discountAmount;

  const relatedVehicles = allVehicles.filter(
    (v) => v.categoryId === vehicle.categoryId && v.id !== vehicle.id
  ).slice(0, 3);

  const handleReserveClick = () => {
    setShowBookingModal(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      <SEOMetadata
        title={`${vehicle.title} (${vehicle.year}) - Rent Exotic`}
        description={`Rent the ${vehicle.title} with ${vehicle.horsepower} HP. Available from $${vehicle.dailyRate}/day with white-glove airport delivery.`}
        ogImage={vehicle.imageUrls[0]}
      />

      {/* Breadcrumb */}
      <Breadcrumb
        items={[
          { label: 'Fleet & Vehicles', href: 'cars' },
          { label: vehicle.title, active: true },
        ]}
        onNavigate={(href) => onNavigate && onNavigate(href)}
      />

      {/* Title & Top Quick Stats Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 text-[11px] font-black rounded-md border border-blue-200 uppercase tracking-widest">
              {vehicle.category?.name || vehicle.brand}
            </span>
            <span className="text-xs font-bold text-slate-400">• Year {vehicle.year}</span>
          </div>
          <h1 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight">
            {vehicle.title}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsLiked(!isLiked)}
            className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold ${
              isLiked
                ? 'bg-rose-500 text-white border-rose-500'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-white' : ''}`} />
            <span>{isLiked ? 'Saved' : 'Wishlist'}</span>
          </button>

          <button
            onClick={() => navigator.clipboard.writeText(window.location.href)}
            className="p-2.5 rounded-xl bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Share</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Gallery & Details vs Sticky Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (Specs, Gallery, Policies) */}
        <div className="lg:col-span-8 space-y-8">
          {/* Photo Gallery */}
          <div className="space-y-3">
            <div className="relative aspect-[16/10] bg-slate-950 rounded-2xl overflow-hidden shadow-xl border border-slate-200 group">
              <img
                src={vehicle.imageUrls[selectedImageIndex] || vehicle.imageUrls[0] || 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=800&q=80'}
                alt={vehicle.title}
                className="w-full h-full object-cover"
              />

              <button
                onClick={() => setShowFullGallery(true)}
                className="absolute bottom-4 right-4 bg-slate-950/80 hover:bg-slate-950 text-white px-3.5 py-2 rounded-xl text-xs font-bold backdrop-blur-md flex items-center gap-1.5 transition-all cursor-pointer border border-slate-700"
              >
                <Maximize2 className="w-4 h-4" />
                <span>Fullscreen Gallery</span>
              </button>
            </div>

            {/* Thumbnail Picker Row */}
            <div className="flex gap-3 overflow-x-auto pb-2">
              {vehicle.imageUrls.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`relative w-28 aspect-[16/10] rounded-xl overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                    selectedImageIndex === idx
                      ? 'border-blue-600 ring-2 ring-blue-600/30'
                      : 'border-slate-200 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img || 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=800&q=80'} alt={`Thumb ${idx}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Key Quick Specifications Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-200 text-slate-800">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 block flex items-center gap-1">
                <Gauge className="w-3.5 h-3.5 text-blue-600" /> Transmission
              </span>
              <span className="text-xs font-black">{vehicle.transmission}</span>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 block flex items-center gap-1">
                <Fuel className="w-3.5 h-3.5 text-emerald-600" /> Engine & Fuel
              </span>
              <span className="text-xs font-black">{vehicle.fuelType}</span>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 block flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-amber-500" /> Acceleration
              </span>
              <span className="text-xs font-black">{vehicle.acceleration || '0-60 in 3.2s'}</span>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 block flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-purple-600" /> Seating
              </span>
              <span className="text-xs font-black">{vehicle.seats} Passengers</span>
            </div>
          </div>

          {/* Vehicle Overview Narrative */}
          <div className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Vehicle Narrative & Overview</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {vehicle.description ||
                'Engineered to deliver breathless supercar performance combined with executive luxury. Maintained to zero-defect standards with daily multi-point inspection prior to delivery.'}
            </p>
          </div>

          {/* Comprehensive Specifications Table */}
          <div className="space-y-4">
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Performance Specifications</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between">
                <span className="text-slate-500 font-medium">Engine Configuration</span>
                <span className="font-bold text-slate-900">{vehicle.engine || 'V8 Twin-Turbo'}</span>
              </div>

              <div className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between">
                <span className="text-slate-500 font-medium">Horsepower Output</span>
                <span className="font-bold text-slate-900">{vehicle.horsepower} HP</span>
              </div>

              <div className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between">
                <span className="text-slate-500 font-medium">Top Speed</span>
                <span className="font-bold text-slate-900">{vehicle.topSpeed || '185 mph'}</span>
              </div>

              <div className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between">
                <span className="text-slate-500 font-medium">0–60 mph Sprint</span>
                <span className="font-bold text-slate-900">{vehicle.acceleration || '3.1s'}</span>
              </div>

              <div className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between">
                <span className="text-slate-500 font-medium">Luggage Capacity</span>
                <span className="font-bold text-slate-900">{vehicle.luggageCapacity || 300} Liters</span>
              </div>

              <div className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between">
                <span className="text-slate-500 font-medium">Minimum Driver Age</span>
                <span className="font-bold text-slate-900">{vehicle.minAge || 25} Years</span>
              </div>
            </div>
          </div>

          {/* Amenities & Included Features */}
          <div className="space-y-4">
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Amenities & Executive Perks</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {vehicle.amenities.map((amenity, idx) => (
                <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-2.5 font-medium text-slate-800">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Rental Policies */}
          <div className="p-6 bg-slate-900 text-white rounded-2xl border border-slate-800 space-y-4">
            <h2 className="text-sm font-black uppercase tracking-wider text-blue-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Rental & Insurance Terms
            </h2>

            <ul className="space-y-2.5 text-xs text-slate-300">
              {vehicle.rentalPolicies.map((pol, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-blue-400 font-bold">•</span>
                  <span>{pol}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Availability Calendar Dummy UI */}
          <div className="p-6 bg-white border border-slate-200 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                <span>Live Availability Calendar</span>
              </h2>
              <span className="text-xs text-emerald-600 font-bold bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                ✓ Available for Immediate Dispatch
              </span>
            </div>

            <p className="text-xs text-slate-500">
              Select your preferred reservation dates. Green dates indicate available dispatches.
            </p>

            {/* Simple Grid Calendar Simulation */}
            <div className="grid grid-cols-7 gap-1 text-center text-xs">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <div key={d} className="font-bold text-slate-400 py-1">
                  {d}
                </div>
              ))}
              {Array.from({ length: 31 }).map((_, i) => {
                const dayNum = i + 1;
                const isBooked = dayNum >= 12 && dayNum <= 14;
                return (
                  <div
                    key={i}
                    className={`p-2 rounded-lg font-bold text-xs ${
                      isBooked
                        ? 'bg-rose-100 text-rose-700 line-through opacity-60'
                        : 'bg-emerald-50 hover:bg-emerald-200 text-emerald-900 cursor-pointer'
                    }`}
                  >
                    {dayNum}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Sticky Summary Sidebar */}
        <aside className="lg:col-span-4 sticky top-20 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-6 space-y-6">
            <div className="pb-4 border-b border-slate-100">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Daily Rate</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-3xl font-black text-slate-900">${vehicle.dailyRate}</span>
                <span className="text-xs text-slate-500 font-semibold">/ day</span>
              </div>
            </div>

            {/* Configurator */}
            <div className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-700">Pick-up Terminal Location</label>
                <select
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900"
                >
                  <option value="New York (JFK Airport)">New York (JFK Private Aviation)</option>
                  <option value="Los Angeles (LAX Airport)">Los Angeles (LAX Executive Terminal)</option>
                  <option value="London (LHR Heathrow)">London (LHR Heathrow Jet Center)</option>
                  <option value="Dubai (DXB International)">Dubai (DXB VIP Terminal)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-slate-700">Rental Duration (Days)</label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRentalDays(Math.max(1, rentalDays - 1))}
                    className="w-10 h-10 rounded-xl bg-slate-100 font-black text-slate-800 hover:bg-slate-200"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={rentalDays}
                    onChange={(e) => setRentalDays(Math.max(1, Number(e.target.value)))}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-center text-sm font-black text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => setRentalDays(rentalDays + 1)}
                    className="w-10 h-10 rounded-xl bg-slate-100 font-black text-slate-800 hover:bg-slate-200"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Price Calculation Box */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="flex justify-between text-slate-600">
                  <span>${vehicle.dailyRate} × {rentalDays} days</span>
                  <span>${rawTotal}</span>
                </div>

                {discountPercent > 0 && (
                  <div className="flex justify-between text-emerald-600 font-bold">
                    <span>Duration Discount ({discountPercent}%)</span>
                    <span>-${discountAmount}</span>
                  </div>
                )}

                <div className="flex justify-between text-slate-600">
                  <span>Refundable Security Deposit</span>
                  <span>${vehicle.securityDeposit}</span>
                </div>

                <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-black text-slate-900">
                  <span>Net Estimated Total</span>
                  <span className="text-blue-600">${netTotal}</span>
                </div>
              </div>
            </div>

            {/* Action Button */}
            <button
              onClick={handleReserveClick}
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              <span>Reserve {vehicle.title}</span>
            </button>

            <p className="text-[11px] text-slate-400 text-center leading-normal">
              No credit card charged until reservation confirmation from concierge manager.
            </p>
          </div>
        </aside>
      </div>

      {/* Related Vehicles Section */}
      {relatedVehicles.length > 0 && (
        <section className="pt-8 border-t border-slate-200 space-y-6">
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Similar Fleet Models You May Enjoy</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedVehicles.map((rel) => (
              <VehicleCard
                key={rel.id}
                vehicle={rel}
                onSelect={(v) => onSelectVehicle && onSelectVehicle(v)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Full Multi-Step Booking Modal */}
      <CustomerBookingModal
        vehicle={vehicle}
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        onBookingCreated={(booking) => {
          if (onNavigate) {
            onNavigate('customer-reservations');
          }
        }}
      />
    </div>
  );
};
