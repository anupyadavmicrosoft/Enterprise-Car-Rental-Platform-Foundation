import React, { useState, useEffect } from 'react';
import { CustomerLayout } from '../../components/layouts/CustomerLayout';
import { useAuth } from '../../hooks/useAuth';
import { vehicleService } from '../../services/vehicle.service';
import { bookingService } from '../../services/booking.service';
import { customerService } from '../../services/customer.service';
import { VehicleExtended } from '../../data/mockVehicles';
import { CustomerBookingModal } from '../../components/customer/CustomerBookingModal';

const getCategoryName = (v: VehicleExtended): string => {
  if (typeof v.category === 'object' && v.category?.name) return v.category.name;
  return String(v.category || v.categoryId || 'Luxury');
};

const getVehicleImage = (v: VehicleExtended): string => {
  if (v.imageUrls && v.imageUrls.length > 0) return v.imageUrls[0];
  if (v.images && v.images.length > 0) return v.images[0].url;
  return 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80';
};

export const CustomerCatalogPage: React.FC<{ onNavigate?: (s: string) => void }> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState<VehicleExtended[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [maxPrice, setMaxPrice] = useState<number>(2000);
  const [sortBy, setSortBy] = useState<'price_asc' | 'price_desc' | 'title_asc' | 'rating'>('price_asc');

  // Reservation Modal
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleExtended | null>(null);
  const [startDate, setStartDate] = useState('2026-08-15');
  const [endDate, setEndDate] = useState('2026-08-18');
  const [pickupLoc, setPickupLoc] = useState('JFK Executive Terminal');
  const [dropoffLoc, setDropoffLoc] = useState('JFK Executive Terminal');
  const [notes, setNotes] = useState('');
  const [isReserving, setIsReserving] = useState(false);
  const [reserveSuccess, setReserveSuccess] = useState<string | null>(null);
  const [reserveError, setReserveError] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const list = (await vehicleService.listVehicles()) as VehicleExtended[];
      setVehicles(list);

      const catNames = Array.from(new Set(list.map((v) => getCategoryName(v)))).filter(Boolean);
      setCategories(catNames);

      if (user?.id) {
        const wish = await customerService.getWishlist(user.id);
        setWishlistIds(wish.map((w) => w.vehicleId));
      }
    } catch (e) {
      console.error('Error loading catalog:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const toggleWishlist = async (vehicleId: string) => {
    if (!user?.id) return;
    const isWish = wishlistIds.includes(vehicleId);
    if (isWish) {
      await customerService.removeFromWishlist(user.id, vehicleId);
      setWishlistIds(wishlistIds.filter((id) => id !== vehicleId));
    } else {
      await customerService.addToWishlist(user.id, vehicleId);
      setWishlistIds([...wishlistIds, vehicleId]);
    }
  };

  // Filter logic
  const filteredVehicles = vehicles
    .filter((v) => {
      const catName = getCategoryName(v);
      if (selectedCategory !== 'ALL' && catName !== selectedCategory) return false;
      if (v.dailyRate > maxPrice) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          v.title.toLowerCase().includes(q) ||
          v.brand?.toLowerCase().includes(q) ||
          v.model?.toLowerCase().includes(q) ||
          catName.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'price_asc') return a.dailyRate - b.dailyRate;
      if (sortBy === 'price_desc') return b.dailyRate - a.dailyRate;
      if (sortBy === 'title_asc') return a.title.localeCompare(b.title);
      if (sortBy === 'rating') return (b.rating || 5) - (a.rating || 5);
      return 0;
    });

  const handleCreateReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicle || !user?.id) return;

    setIsReserving(true);
    setReserveError(null);
    setReserveSuccess(null);

    try {
      const newBk = await bookingService.createBooking(user.id, {
        vehicleId: selectedVehicle.id,
        startDate,
        endDate,
        pickupLocation: pickupLoc,
        dropoffLocation: dropoffLoc,
        notes,
      });

      setReserveSuccess(`Reservation ${newBk.bookingNumber} successfully created!`);
      setTimeout(() => {
        setSelectedVehicle(null);
        setReserveSuccess(null);
        onNavigate?.('customer-reservations');
      }, 1800);
    } catch (err: any) {
      setReserveError(err.message || 'Failed to create reservation');
    } finally {
      setIsReserving(false);
    }
  };

  return (
    <CustomerLayout activeSection="customer-catalog" onNavigate={onNavigate}>
      <div className="space-y-6 pb-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div>
            <h1 className="text-2xl font-black text-slate-900">Vehicle Fleet Catalog</h1>
            <p className="text-xs text-slate-500 mt-1">
              Select from our curated suite of high-performance luxury and executive vehicles.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-xl">
              {filteredVehicles.length} Models Available
            </span>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Search Keywords</label>
              <input
                type="text"
                placeholder="Search model, brand, category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
              >
                <option value="ALL">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                Max Daily Rate: <span className="text-blue-600 font-extrabold">${maxPrice}/day</span>
              </label>
              <input
                type="range"
                min="100"
                max="2500"
                step="50"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer mt-2"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
              >
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="title_asc">Name: A to Z</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Vehicles Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-80 bg-slate-200 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : filteredVehicles.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
            <span className="text-4xl block mb-2">🚗</span>
            <h3 className="font-bold text-slate-800 text-base">No vehicles matched your filters</h3>
            <p className="text-xs text-slate-500 mt-1">Try clearing keywords or adjusting the maximum price slider.</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('ALL');
                setMaxPrice(2000);
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-all cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVehicles.map((v) => {
              const isWish = wishlistIds.includes(v.id);
              const catName = getCategoryName(v);
              const imgUrl = getVehicleImage(v);

              return (
                <div
                  key={v.id}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between group"
                >
                  <div className="relative h-48 bg-slate-900 overflow-hidden">
                    <img
                      src={imgUrl}
                      alt={v.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase text-white border border-white/20">
                      {catName}
                    </div>

                    <button
                      onClick={() => toggleWishlist(v.id)}
                      className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                        isWish ? 'bg-red-500 text-white shadow-lg' : 'bg-slate-900/70 hover:bg-slate-900 text-white'
                      }`}
                      title={isWish ? 'Remove from Wishlist' : 'Add to Wishlist'}
                    >
                      ❤️
                    </button>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-bold uppercase text-slate-400">{v.brand || 'Luxury'}</span>
                        <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                          ⭐ {v.rating || '5.0'}
                        </div>
                      </div>
                      <h3 className="font-bold text-slate-900 text-base">{v.title}</h3>

                      {/* Spec Badges */}
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium">
                          ⚡ {v.horsepower || 500} HP
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium">
                          ⚙️ {v.transmission || 'Automatic'}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium">
                          👥 {v.seats || 4} Seats
                        </span>
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-xs text-slate-400 font-medium">Daily Rate</span>
                        <p className="text-xl font-black text-slate-900">${v.dailyRate}</p>
                      </div>

                      <button
                        onClick={() => setSelectedVehicle(v)}
                        className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md shadow-blue-600/20 transition-all cursor-pointer"
                      >
                        Reserve Now
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Customer Multi-Step Booking Modal */}
        {selectedVehicle && (
          <CustomerBookingModal
            vehicle={selectedVehicle}
            isOpen={!!selectedVehicle}
            onClose={() => setSelectedVehicle(null)}
            onBookingCreated={() => {
              setSelectedVehicle(null);
              if (onNavigate) onNavigate('customer-reservations');
            }}
          />
        )}
      </div>
    </CustomerLayout>
  );
};
