import React from 'react';
import { Vehicle } from '../../types/vehicle';
import { Users, Fuel, ShieldCheck, Star, ArrowRight } from 'lucide-react';

export interface VehicleCardsProps {
  vehicles: Vehicle[];
  onSelectVehicle?: (vehicle: Vehicle) => void;
  onEditVehicle?: (vehicle: Vehicle) => void;
}

export const VehicleCards: React.FC<VehicleCardsProps> = ({
  vehicles,
  onSelectVehicle,
  onEditVehicle,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {vehicles.map((v) => (
        <div
          key={v.id}
          className="group bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 shadow-xs hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between"
        >
          {/* Card Image Header */}
          <div className="relative h-48 bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
            <img
              src={v.imageUrls?.[0] || 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=800&q=80'}
              alt={v.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute top-3 left-3">
              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-zinc-950/80 text-white backdrop-blur-md border border-white/20">
                {v.category?.name || 'Executive'}
              </span>
            </div>
            <div className="absolute top-3 right-3">
              <span
                className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider backdrop-blur-md ${
                  v.status === 'AVAILABLE'
                    ? 'bg-emerald-500/90 text-white'
                    : v.status === 'RENTED'
                    ? 'bg-blue-500/90 text-white'
                    : 'bg-amber-500/90 text-white'
                }`}
              >
                {v.status || 'AVAILABLE'}
              </span>
            </div>
          </div>

          {/* Card Body */}
          <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-black text-zinc-900 dark:text-white tracking-tight">
                  {v.title}
                </h3>
                <div className="flex items-center gap-1 text-xs font-black text-amber-500">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>4.9</span>
                </div>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono mt-0.5">
                License Plate: {v.licensePlate || 'N/A'}
              </p>
            </div>

            {/* Spec Badges */}
            <div className="grid grid-cols-3 gap-2 py-2 border-y border-zinc-100 dark:border-zinc-800 text-[11px] font-bold text-zinc-600 dark:text-zinc-300">
              <div className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-zinc-400" />
                <span>{v.seats || 5} Seats</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Fuel className="w-3.5 h-3.5 text-zinc-400" />
                <span>{v.fuelType || 'Hybrid'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>Verified</span>
              </div>
            </div>

            {/* Price & Action */}
            <div className="flex items-center justify-between pt-1">
              <div>
                <span className="text-[10px] font-bold text-zinc-400 uppercase block leading-none">Daily Rate</span>
                <span className="text-lg font-black text-zinc-900 dark:text-emerald-400 font-mono">
                  ${v.dailyRate.toLocaleString()}
                  <span className="text-xs text-zinc-400 font-normal">/day</span>
                </span>
              </div>

              <div className="flex items-center gap-2">
                {onEditVehicle && (
                  <button
                    onClick={() => onEditVehicle(v)}
                    className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Edit
                  </button>
                )}
                {onSelectVehicle && (
                  <button
                    onClick={() => onSelectVehicle(v)}
                    className="px-3.5 py-2 rounded-xl bg-zinc-900 dark:bg-emerald-500 hover:bg-zinc-800 dark:hover:bg-emerald-600 text-white dark:text-zinc-950 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    Details <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
