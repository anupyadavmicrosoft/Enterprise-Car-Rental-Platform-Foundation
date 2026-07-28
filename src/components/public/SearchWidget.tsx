import React, { useState } from 'react';
import { Calendar, MapPin, Car, Clock, Search, ArrowRightLeft } from 'lucide-react';

export interface SearchWidgetProps {
  onSearchSubmit?: (filters: {
    location: string;
    dropoffLocation: string;
    pickupDate: string;
    returnDate: string;
    category: string;
  }) => void;
  className?: string;
  compact?: boolean;
}

export const SearchWidget: React.FC<SearchWidgetProps> = ({
  onSearchSubmit,
  className = '',
  compact = false,
}) => {
  const [pickupLocation, setPickupLocation] = useState('New York (JFK Airport)');
  const [dropoffLocation, setDropoffLocation] = useState('New York (JFK Airport)');
  const [differentDropoff, setDifferentDropoff] = useState(false);
  const [pickupDate, setPickupDate] = useState('2026-08-01');
  const [returnDate, setReturnDate] = useState('2026-08-05');
  const [pickupTime, setPickupTime] = useState('10:00');
  const [category, setCategory] = useState('all');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearchSubmit) {
      onSearchSubmit({
        location: pickupLocation,
        dropoffLocation: differentDropoff ? dropoffLocation : pickupLocation,
        pickupDate: `${pickupDate} T${pickupTime}`,
        returnDate,
        category,
      });
    }
  };

  const locations = [
    'New York (JFK Airport)',
    'Los Angeles (LAX Airport)',
    'London (LHR Heathrow)',
    'Dubai (DXB International)',
    'Paris (CDG Charles de Gaulle)',
    'Tokyo (NRT Narita)',
    'Miami (MIA International)',
  ];

  return (
    <div className={`bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-slate-200/80 p-5 md:p-6 ${className}`}>
      {/* Header bar & tab options */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Car className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 tracking-tight">Reserve Enterprise Fleet</h3>
            <p className="text-[11px] text-slate-500">Instant real-time availability check</p>
          </div>
        </div>

        <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors">
          <input
            type="checkbox"
            checked={differentDropoff}
            onChange={(e) => setDifferentDropoff(e.target.checked)}
            className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500"
          />
          <ArrowRightLeft className="w-3.5 h-3.5 text-slate-400" />
          <span>Different Drop-off Location</span>
        </label>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className={`grid grid-cols-1 md:grid-cols-2 ${differentDropoff ? 'lg:grid-cols-5' : 'lg:grid-cols-4'} gap-3`}>
          {/* Pick-up Location */}
          <div className="space-y-1">
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <MapPin className="w-3 h-3 text-blue-600" /> Pick-up Location
            </label>
            <select
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all"
            >
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          {/* Drop-off Location if different */}
          {differentDropoff && (
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <MapPin className="w-3 h-3 text-amber-600" /> Return Location
              </label>
              <select
                value={dropoffLocation}
                onChange={(e) => setDropoffLocation(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all"
              >
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Pick-up Date & Time */}
          <div className="space-y-1">
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Calendar className="w-3 h-3 text-emerald-600" /> Pick-up Date & Time
            </label>
            <div className="flex gap-1.5">
              <input
                type="date"
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <select
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-2 py-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="09:00">09:00 AM</option>
                <option value="10:00">10:00 AM</option>
                <option value="12:00">12:00 PM</option>
                <option value="14:00">02:00 PM</option>
                <option value="18:00">06:00 PM</option>
              </select>
            </div>
          </div>

          {/* Return Date */}
          <div className="space-y-1">
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Calendar className="w-3 h-3 text-rose-600" /> Return Date
            </label>
            <input
              type="date"
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {/* Vehicle Class */}
          <div className="space-y-1">
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Car className="w-3 h-3 text-purple-600" /> Vehicle Class
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all"
            >
              <option value="all">All Vehicles & Supercars</option>
              <option value="cat-supercars">Supercars & Exotics</option>
              <option value="cat-suvs">Executive & VIP SUVs</option>
              <option value="cat-sedans">Luxury Sedans</option>
              <option value="cat-electric">EV & Hybrid Performance</option>
              <option value="cat-convertible">Open-Top Convertibles</option>
            </select>
          </div>
        </div>

        {/* Submit action */}
        <div className="flex justify-end pt-1">
          <button
            type="submit"
            className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white font-bold text-xs rounded-xl shadow-xl shadow-blue-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>Search Available Fleet</span>
          </button>
        </div>
      </form>
    </div>
  );
};
