import React, { useState } from 'react';
import { Heart, Star, Users, Gauge, Fuel, ShieldCheck, ArrowRight, Zap } from 'lucide-react';
import { VehicleExtended } from '../../data/mockVehicles';

export interface VehicleCardProps {
  vehicle: VehicleExtended;
  onSelect?: (vehicle: VehicleExtended) => void;
  className?: string;
}

export const VehicleCard: React.FC<VehicleCardProps> = ({ vehicle, onSelect, className = '' }) => {
  const [isLiked, setIsLiked] = useState(false);
  const mainImage = vehicle.imageUrls[0] || 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=800&q=80';

  return (
    <div
      className={`group bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-slate-300 transition-all duration-300 flex flex-col overflow-hidden relative ${className}`}
    >
      {/* Image Container */}
      <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden">
        <img
          src={mainImage}
          alt={vehicle.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />

        {/* Top Floating Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-1 bg-slate-900/85 backdrop-blur-md text-white text-[10px] font-extrabold rounded-lg tracking-wider uppercase border border-slate-700/50">
              {vehicle.category?.name || vehicle.brand}
            </span>
            {vehicle.isFeatured && (
              <span className="px-2.5 py-1 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 text-[10px] font-black rounded-lg tracking-wider uppercase shadow-md flex items-center gap-1">
                <Zap className="w-3 h-3 fill-slate-950" /> Featured
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsLiked(!isLiked)}
            className={`pointer-events-auto p-2 rounded-full backdrop-blur-md transition-all cursor-pointer ${
              isLiked
                ? 'bg-rose-500 text-white shadow-lg'
                : 'bg-slate-900/60 text-slate-300 hover:bg-slate-900 hover:text-white'
            }`}
            aria-label="Save to wishlist"
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-white' : ''}`} />
          </button>
        </div>

        {/* Bottom Specs Bar Overlay */}
        <div className="absolute bottom-2 left-3 right-3 bg-slate-950/80 backdrop-blur-md rounded-xl p-2 text-white text-[11px] font-medium flex items-center justify-between border border-slate-800/80">
          <div className="flex items-center gap-1 text-slate-300">
            <Gauge className="w-3.5 h-3.5 text-blue-400" />
            <span>{vehicle.transmission === 'AUTOMATIC' ? 'Auto' : 'Manual'}</span>
          </div>
          <div className="flex items-center gap-1 text-slate-300">
            <Fuel className="w-3.5 h-3.5 text-emerald-400" />
            <span>{vehicle.fuelType}</span>
          </div>
          <div className="flex items-center gap-1 text-slate-300">
            <Users className="w-3.5 h-3.5 text-amber-400" />
            <span>{vehicle.seats} Seats</span>
          </div>
        </div>
      </div>

      {/* Content Container */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
              {vehicle.brand} • {vehicle.year}
            </span>
            <div className="flex items-center gap-1 bg-amber-50 text-amber-900 px-2 py-0.5 rounded-md border border-amber-200 text-[11px] font-bold">
              <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
              <span>{vehicle.rating}</span>
              <span className="text-amber-600 font-normal">({vehicle.reviewCount})</span>
            </div>
          </div>

          <h3 className="text-base font-black text-slate-900 tracking-tight line-clamp-1 group-hover:text-blue-600 transition-colors">
            {vehicle.title}
          </h3>

          {vehicle.acceleration && (
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
              {vehicle.acceleration} | {vehicle.horsepower} HP
            </p>
          )}
        </div>

        {/* Price & Action */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <span className="text-xs text-slate-400 block font-medium">Daily Rate</span>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-black text-slate-900">${vehicle.dailyRate}</span>
              <span className="text-xs font-semibold text-slate-500">/ day</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelect && onSelect(vehicle)}
            className="px-4 py-2.5 bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <span>View Specs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
