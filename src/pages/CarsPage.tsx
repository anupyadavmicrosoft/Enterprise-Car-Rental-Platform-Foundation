import React, { useState, useMemo, useEffect } from 'react';
import { VehicleCard } from '../components/public/VehicleCard';
import { Pagination } from '../components/public/Pagination';
import { Breadcrumb } from '../components/public/Breadcrumb';
import { SEOMetadata } from '../components/public/SEOMetadata';
import { SEED_CATEGORIES, VehicleExtended } from '../data/mockVehicles';
import { vehicleRepository } from '../repositories/vehicle.repository';
import { Search, Filter, SlidersHorizontal, RotateCcw, LayoutGrid, List, Sparkles, X, Car } from 'lucide-react';

export interface CarsPageProps {
  initialCategoryId?: string;
  onSelectVehicle?: (vehicle: VehicleExtended) => void;
  onNavigate?: (page: string, params?: any) => void;
}

export const CarsPage: React.FC<CarsPageProps> = ({
  initialCategoryId = 'all',
  onSelectVehicle,
  onNavigate,
}) => {
  const [vehiclesList, setVehiclesList] = useState<VehicleExtended[]>([]);

  useEffect(() => {
    vehicleRepository.findMany({ limit: 100 }).then((res) => {
      setVehiclesList(res as VehicleExtended[]);
    }).catch(() => {});
  }, []);

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategoryId);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [selectedTransmission, setSelectedTransmission] = useState('all');
  const [selectedFuel, setSelectedFuel] = useState('all');
  const [maxPrice, setMaxPrice] = useState<number>(2000);
  const [minSeats, setMinSeats] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'price-asc' | 'price-desc' | 'rating' | 'year'>('rating');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  const brands = useMemo(() => {
    return Array.from(new Set(vehiclesList.map((v) => v.brand)));
  }, [vehiclesList]);

  // Filter Logic
  const filteredVehicles = useMemo(() => {
    return vehiclesList.filter((vehicle) => {
      // Category match
      if (selectedCategory !== 'all' && vehicle.categoryId !== selectedCategory) {
        return false;
      }
      // Brand match
      if (selectedBrand !== 'all' && vehicle.brand.toLowerCase() !== selectedBrand.toLowerCase()) {
        return false;
      }
      // Transmission match
      if (selectedTransmission !== 'all' && vehicle.transmission !== selectedTransmission) {
        return false;
      }
      // Fuel match
      if (selectedFuel !== 'all' && vehicle.fuelType !== selectedFuel) {
        return false;
      }
      // Max price
      if (vehicle.dailyRate > maxPrice) {
        return false;
      }
      // Seats
      if (minSeats > 0 && vehicle.seats < minSeats) {
        return false;
      }
      // Search query match
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = vehicle.title.toLowerCase().includes(query);
        const matchesBrand = vehicle.brand.toLowerCase().includes(query);
        const matchesModel = vehicle.model.toLowerCase().includes(query);
        if (!matchesTitle && !matchesBrand && !matchesModel) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.dailyRate - b.dailyRate;
      if (sortBy === 'price-desc') return b.dailyRate - a.dailyRate;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'year') return b.year - a.year;
      return 0;
    });
  }, [
    selectedCategory,
    selectedBrand,
    selectedTransmission,
    selectedFuel,
    maxPrice,
    minSeats,
    searchQuery,
    sortBy,
  ]);

  // Pagination slicing
  const totalItems = filteredVehicles.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedVehicles = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredVehicles.slice(start, start + pageSize);
  }, [filteredVehicles, currentPage, pageSize]);

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setSelectedBrand('all');
    setSelectedTransmission('all');
    setSelectedFuel('all');
    setMaxPrice(2000);
    setMinSeats(0);
    setSortBy('rating');
    setCurrentPage(1);
  };

  const handleSelectVehicle = (vehicle: VehicleExtended) => {
    if (onSelectVehicle) {
      onSelectVehicle(vehicle);
    } else if (onNavigate) {
      onNavigate('car-details', { vehicleId: vehicle.id });
    }
  };

  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedBrand !== 'all' ? 1 : 0) +
    (selectedTransmission !== 'all' ? 1 : 0) +
    (selectedFuel !== 'all' ? 1 : 0) +
    (maxPrice < 2000 ? 1 : 0) +
    (minSeats > 0 ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      <SEOMetadata
        title="Fleet & Supercars - Reserve Luxury Vehicles"
        description="Browse our complete fleet of Porsche, Ferrari, Maybach, Range Rover, and Rolls-Royce exotics. Search by category, price, transmission, and features."
      />

      <Breadcrumb
        items={[
          { label: 'Fleet & Vehicles', active: true }
        ]}
        onNavigate={(href) => onNavigate && onNavigate(href)}
      />

      {/* Page Title Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block mb-1">
            WORLD-CLASS FLEET SELECTION
          </span>
          <h1 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight">
            Explore Exotic & Luxury Fleet
          </h1>
          <p className="text-xs md:text-sm text-slate-500 mt-1">
            Filter through supercar performance, VIP SUVs, and chauffeured executive sedans.
          </p>
        </div>

        {/* View Toggle & Filter Mobile Button */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFiltersMobile(!showFiltersMobile)}
            className="lg:hidden px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl flex items-center gap-2"
          >
            <Filter className="w-4 h-4" />
            <span>Filters ({activeFilterCount})</span>
          </button>

          <div className="bg-slate-100 p-1 rounded-xl flex items-center border border-slate-200">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'grid' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'list' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Filters Column */}
        <aside
          className={`lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-5 space-y-6 shadow-sm ${
            showFiltersMobile ? 'block fixed inset-0 z-50 bg-white p-6 overflow-y-auto' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-black text-slate-900 tracking-tight flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-blue-600" />
              <span>Filter Vehicles</span>
            </h3>

            {activeFilterCount > 0 && (
              <button
                onClick={handleResetFilters}
                className="text-[11px] font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            )}

            {showFiltersMobile && (
              <button
                onClick={() => setShowFiltersMobile(false)}
                className="lg:hidden p-1 rounded-lg text-slate-500 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Search Text */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">Search Model or Brand</label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="e.g. Porsche, Maybach..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {/* Category Dropdown */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">Category Class</label>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="all">All Fleet Categories</option>
              {SEED_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Brand Filter */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">Manufacturer Brand</label>
            <select
              value={selectedBrand}
              onChange={(e) => {
                setSelectedBrand(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="all">All Brands</option>
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          {/* Max Daily Price Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-700">Max Daily Rate</span>
              <span className="text-blue-600">${maxPrice} / day</span>
            </div>
            <input
              type="range"
              min={300}
              max={2000}
              step={50}
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          {/* Transmission Type */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">Transmission</label>
            <div className="grid grid-cols-3 gap-1 text-xs">
              {['all', 'AUTOMATIC', 'MANUAL'].map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    setSelectedTransmission(t);
                    setCurrentPage(1);
                  }}
                  className={`py-1.5 rounded-lg font-bold border transition-all cursor-pointer capitalize ${
                    selectedTransmission === t
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {t === 'all' ? 'Any' : t.toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Fuel Type */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">Fuel Engine</label>
            <select
              value={selectedFuel}
              onChange={(e) => {
                setSelectedFuel(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="all">Any Engine Type</option>
              <option value="PETROL">Petrol (Internal Combustion)</option>
              <option value="ELECTRIC">Electric (EV)</option>
              <option value="HYBRID">Hybrid</option>
            </select>
          </div>

          {/* Minimum Seats */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">Seats Capacity</label>
            <div className="flex gap-1">
              {[0, 2, 4, 5].map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setMinSeats(s);
                    setCurrentPage(1);
                  }}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                    minSeats === s
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {s === 0 ? 'Any' : `${s}+`}
                </button>
              ))}
            </div>
          </div>

          {showFiltersMobile && (
            <button
              onClick={() => setShowFiltersMobile(false)}
              className="w-full py-3 bg-blue-600 text-white font-bold text-xs rounded-xl"
            >
              Apply Filters ({filteredVehicles.length} vehicles found)
            </button>
          )}
        </aside>

        {/* Main Vehicle Grid / List Column */}
        <main className="lg:col-span-9 space-y-6">
          {/* Top Control Bar (Sorting & Active Chips) */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <span className="font-bold text-slate-900">{filteredVehicles.length}</span>
              <span>vehicles match your parameters</span>
            </div>

            {/* Sort Select */}
            <div className="flex items-center gap-2 text-xs w-full sm:w-auto">
              <span className="text-slate-500 font-semibold shrink-0">Sort By:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full sm:w-auto bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="rating">Top Client Rating ★</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="year">Newest Model Year</option>
              </select>
            </div>
          </div>

          {/* Active Chips Bar if filters applied */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-bold text-slate-500">Active Filters:</span>
              {selectedCategory !== 'all' && (
                <span className="px-2.5 py-1 bg-blue-50 text-blue-700 font-bold text-[11px] rounded-lg border border-blue-200 flex items-center gap-1">
                  Category: {SEED_CATEGORIES.find((c) => c.id === selectedCategory)?.name}
                  <X
                    className="w-3 h-3 cursor-pointer hover:text-blue-900"
                    onClick={() => setSelectedCategory('all')}
                  />
                </span>
              )}
              {selectedBrand !== 'all' && (
                <span className="px-2.5 py-1 bg-blue-50 text-blue-700 font-bold text-[11px] rounded-lg border border-blue-200 flex items-center gap-1">
                  Brand: {selectedBrand}
                  <X
                    className="w-3 h-3 cursor-pointer hover:text-blue-900"
                    onClick={() => setSelectedBrand('all')}
                  />
                </span>
              )}
              {searchQuery && (
                <span className="px-2.5 py-1 bg-blue-50 text-blue-700 font-bold text-[11px] rounded-lg border border-blue-200 flex items-center gap-1">
                  Query: "{searchQuery}"
                  <X
                    className="w-3 h-3 cursor-pointer hover:text-blue-900"
                    onClick={() => setSearchQuery('')}
                  />
                </span>
              )}
              <button
                onClick={handleResetFilters}
                className="text-xs font-bold text-rose-600 hover:underline ml-2"
              >
                Clear All
              </button>
            </div>
          )}

          {/* Grid / List Render */}
          {paginatedVehicles.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-dashed border-slate-300 space-y-3">
              <Car className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-lg font-black text-slate-900">No Vehicles Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No fleet models match your current filter parameters. Try widening your price range or resetting filters.
              </p>
              <button
                onClick={handleResetFilters}
                className="px-5 py-2.5 bg-slate-900 text-white font-bold text-xs rounded-xl shadow-md"
              >
                Reset All Filters
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedVehicles.map((vehicle) => (
                <VehicleCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  onSelect={handleSelectVehicle}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {paginatedVehicles.map((vehicle) => (
                <div
                  key={vehicle.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-5 items-center hover:shadow-lg transition-all"
                >
                  <img
                    src={vehicle.imageUrls?.[0] || 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=800&q=80'}
                    alt={vehicle.title}
                    className="w-full sm:w-56 h-36 object-cover rounded-xl shrink-0"
                  />
                  <div className="flex-1 space-y-2 text-left">
                    <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">
                      {vehicle.brand} • {vehicle.year}
                    </span>
                    <h3 className="text-lg font-black text-slate-900">{vehicle.title}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2">{vehicle.description}</p>
                    <div className="flex items-center gap-3 text-xs text-slate-600 font-medium">
                      <span>⚡ {vehicle.horsepower} HP</span>
                      <span>•</span>
                      <span>⚙ {vehicle.transmission}</span>
                      <span>•</span>
                      <span>⛽ {vehicle.fuelType}</span>
                    </div>
                  </div>
                  <div className="sm:text-right shrink-0 w-full sm:w-auto flex sm:flex-col justify-between items-center sm:items-end gap-2 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-medium">Daily Rate</span>
                      <span className="text-xl font-black text-slate-900">${vehicle.dailyRate}/day</span>
                    </div>
                    <button
                      onClick={() => handleSelectVehicle(vehicle)}
                      className="px-4 py-2 bg-slate-900 hover:bg-blue-600 text-white font-bold text-xs rounded-xl shadow-md transition-all"
                    >
                      View Specs
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination Component */}
          {totalItems > 0 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              pageSize={pageSize}
              onPageChange={(p) => setCurrentPage(p)}
              onPageSizeChange={(ps) => {
                setPageSize(ps);
                setCurrentPage(1);
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
};
