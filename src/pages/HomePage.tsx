import React, { useEffect, useState } from 'react';
import { HeroSection } from '../components/public/HeroSection';
import { CategoryCard } from '../components/public/CategoryCard';
import { VehicleCard } from '../components/public/VehicleCard';
import { ReviewCarousel } from '../components/public/ReviewCarousel';
import { Newsletter } from '../components/public/Newsletter';
import { SEOMetadata } from '../components/public/SEOMetadata';
import { SEED_CATEGORIES, VehicleExtended } from '../data/mockVehicles';
import { vehicleRepository } from '../repositories/vehicle.repository';
import { ShieldCheck, Award, Zap, Phone, ArrowRight, Sparkles, Smartphone, CheckCircle, Clock } from 'lucide-react';

export interface HomePageProps {
  onNavigate?: (page: string, params?: any) => void;
  onSelectVehicle?: (vehicle: VehicleExtended) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onSelectVehicle }) => {
  const [vehicles, setVehicles] = useState<VehicleExtended[]>([]);

  useEffect(() => {
    vehicleRepository.findMany({ limit: 10 }).then((res) => {
      setVehicles(res as VehicleExtended[]);
    }).catch(() => {});
  }, []);

  const featuredVehicles = vehicles.filter((v) => v.isFeatured).length > 0
    ? vehicles.filter((v) => v.isFeatured)
    : vehicles.slice(0, 3);

  const handleCategorySelect = (categoryId: string) => {
    if (onNavigate) {
      onNavigate('cars', { categoryId });
    }
  };

  const handleVehicleSelect = (vehicle: VehicleExtended) => {
    if (onSelectVehicle) {
      onSelectVehicle(vehicle);
    } else if (onNavigate) {
      onNavigate('car-details', { vehicleId: vehicle.id });
    }
  };

  return (
    <div className="space-y-16 pb-12">
      <SEOMetadata
        title="Home - Premium Luxury Car Rental & Exotic Fleet"
        description="Book luxury sedans, supercars, and executive SUVs with Enterprise Luxury. White-glove airport delivery, zero hidden fees, and 24/7 VIP concierge support."
      />

      {/* Hero Banner with Integrated Search */}
      <HeroSection
        onSearchSubmit={(filters) => onNavigate && onNavigate('cars', filters)}
        onExploreFleet={() => onNavigate && onNavigate('cars')}
      />

      {/* Vehicle Categories Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block mb-1">
              CURATED VEHICLE CLASSES
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
              Explore Our Exquisite Fleet Categories
            </h2>
          </div>
          <button
            onClick={() => onNavigate && onNavigate('cars')}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1.5 cursor-pointer self-start md:self-auto"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {SEED_CATEGORIES.slice(0, 3).map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              onSelect={handleCategorySelect}
            />
          ))}
        </div>
      </section>

      {/* Featured Fleet Vehicles Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200 rounded-full text-amber-800 text-[11px] font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>HANDPICKED FOR DISTINGUISHED DRIVERS</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
              Featured Flagship Vehicles
            </h2>
          </div>

          <button
            onClick={() => onNavigate && onNavigate('cars')}
            className="px-4 py-2 bg-slate-900 hover:bg-blue-600 text-white font-bold text-xs rounded-xl transition-all flex items-center gap-2 cursor-pointer self-start md:self-auto shadow-md"
          >
            <span>Explore All Vehicles</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredVehicles.map((vehicle) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              onSelect={handleVehicleSelect}
            />
          ))}
        </div>
      </section>

      {/* Why Choose Us & Statistics */}
      <section className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold text-blue-400 uppercase tracking-widest block">
              THE ENTERPRISE DIFFERENCE
            </span>
            <h2 className="text-2xl md:text-4xl font-black tracking-tight text-white">
              Why Discerning Clients Choose Enterprise Luxury
            </h2>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
              We combine uncompromised vehicle condition, absolute model guarantees, and bespoke airport concierge logistics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/40 text-blue-400 flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-black text-white">Guaranteed Exact Model</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Unlike traditional car rentals with "or similar" clauses, we guarantee the exact model, colorway, and specifications you reserve.
              </p>
            </div>

            <div className="p-6 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-600/20 border border-amber-500/40 text-amber-400 flex items-center justify-center font-bold">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-black text-white">White-Glove Airport Concierge</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Complimentary delivery directly to private aviation terminals, tarmac handoffs, and luxury hotel doorsteps worldwide.
              </p>
            </div>

            <div className="p-6 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-bold">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-black text-white">Zero Hidden Charges</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Transparent daily rates inclusive of generous mileage allowances, standard insurance coverage, and 24/7 dedicated roadside support.
              </p>
            </div>
          </div>

          {/* Key Statistics Bar */}
          <div className="p-8 bg-gradient-to-r from-blue-950 via-slate-950 to-indigo-950 rounded-2xl border border-blue-900/50 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div>
              <span className="text-3xl md:text-4xl font-black text-blue-400 block tracking-tight">500+</span>
              <span className="text-xs text-slate-300 font-semibold mt-1 block">Luxury Vehicles</span>
            </div>
            <div>
              <span className="text-3xl md:text-4xl font-black text-emerald-400 block tracking-tight">15+</span>
              <span className="text-xs text-slate-300 font-semibold mt-1 block">Global Airport Hubs</span>
            </div>
            <div>
              <span className="text-3xl md:text-4xl font-black text-amber-400 block tracking-tight">99.8%</span>
              <span className="text-xs text-slate-300 font-semibold mt-1 block">On-Time Terminal Delivery</span>
            </div>
            <div>
              <span className="text-3xl md:text-4xl font-black text-purple-400 block tracking-tight">24/7</span>
              <span className="text-xs text-slate-300 font-semibold mt-1 block">Dedicated VIP Concierge</span>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Review Carousel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ReviewCarousel />
      </section>

      {/* Download App Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-slate-900 to-slate-950 text-white rounded-3xl p-8 md:p-12 border border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-xl">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-bold text-blue-400 uppercase tracking-widest block">
              MOBILE CONCIERGE ACCESS
            </span>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white">
              Control Your Luxury Fleet Experience On The Go
            </h2>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
              Download the Enterprise VIP app to unlock keyless vehicle access, real-time chauffeur tracking, instant airport drop-off requests, and direct concierge chat.
            </p>

            <div className="space-y-2 pt-2 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Instant keyless vehicle unlock via encrypted Bluetooth</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Real-time GPS tracking for flight arrival synchronization</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>1-Tap extension or swap request with dedicated manager</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-4">
              <button className="px-5 py-3 bg-white text-slate-900 hover:bg-slate-100 font-bold text-xs rounded-xl shadow-lg flex items-center gap-2 transition-all cursor-pointer">
                <Smartphone className="w-4 h-4 text-blue-600" />
                <span>App Store (iOS)</span>
              </button>
              <button className="px-5 py-3 bg-slate-800 text-white hover:bg-slate-700 border border-slate-700 font-bold text-xs rounded-xl shadow-lg flex items-center gap-2 transition-all cursor-pointer">
                <Smartphone className="w-4 h-4 text-emerald-400" />
                <span>Google Play (Android)</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-64 h-80 bg-slate-900 border-4 border-slate-700 rounded-3xl shadow-2xl p-4 flex flex-col justify-between overflow-hidden">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold">
                  <span>ENTERPRISE VIP APP</span>
                  <span className="text-emerald-400">● Live Connection</span>
                </div>
                <div className="p-3 bg-slate-800 rounded-xl text-xs space-y-1">
                  <span className="text-[10px] text-blue-400 font-bold uppercase block">Current Reservation</span>
                  <p className="font-bold text-white text-sm">Porsche 911 GT3 RS</p>
                  <p className="text-[10px] text-slate-400">JFK Terminal 4 Private Jet Center</p>
                </div>
              </div>
              <div className="py-3 px-4 bg-blue-600 text-white font-bold text-xs text-center rounded-xl shadow-lg">
                🔓 Unlock Vehicle Doors
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Newsletter />
      </section>
    </div>
  );
};
