import React from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { VehicleCategory } from '../../types/vehicle';

export interface CategoryCardProps {
  category: VehicleCategory & { startingPrice?: number; vehicleCount?: number; bgImage?: string };
  onSelect?: (categoryId: string) => void;
  className?: string;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({ category, onSelect, className = '' }) => {
  const bgImg =
    category.bgImage ||
    'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=800&q=80';

  return (
    <div
      onClick={() => onSelect && onSelect(category.id)}
      className={`group relative rounded-2xl overflow-hidden aspect-[4/3] border border-slate-800 bg-slate-950 shadow-lg cursor-pointer transition-all duration-300 hover:shadow-2xl hover:border-slate-700 ${className}`}
    >
      {/* Background image with overlay gradient */}
      <img
        src={bgImg}
        alt={category.name}
        loading="lazy"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover opacity-60 group-hover:opacity-40 group-hover:scale-110 transition-all duration-500 ease-out"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

      {/* Top Tag */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
        <span className="px-2.5 py-1 bg-white/10 backdrop-blur-md text-white text-[10px] font-bold rounded-lg uppercase tracking-widest border border-white/20 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-400" />
          {category.vehicleCount || 6}+ Fleet Vehicles
        </span>

        <div className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-md text-white flex items-center justify-center group-hover:bg-blue-600 group-hover:scale-110 transition-all">
          <ArrowUpRight className="w-4 h-4" />
        </div>
      </div>

      {/* Bottom Content */}
      <div className="absolute bottom-4 left-4 right-4 text-white">
        <span className="text-[11px] font-bold text-blue-400 uppercase tracking-widest block mb-0.5">
          From ${category.startingPrice || 620} / day
        </span>
        <h3 className="text-lg font-black tracking-tight group-hover:text-blue-300 transition-colors">
          {category.name}
        </h3>
        {category.description && (
          <p className="text-xs text-slate-300 line-clamp-2 mt-1 font-normal leading-relaxed">
            {category.description}
          </p>
        )}
      </div>
    </div>
  );
};
