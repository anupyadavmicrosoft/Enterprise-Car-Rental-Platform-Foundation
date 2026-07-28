import React, { useState, useEffect } from 'react';
import { CustomerLayout } from '../../components/layouts/CustomerLayout';
import { useAuth } from '../../hooks/useAuth';
import { customerService } from '../../services/customer.service';
import { WishlistItem } from '../../types/customer';

export const CustomerWishlistPage: React.FC<{ onNavigate?: (s: string) => void }> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadWishlist = async () => {
    if (!user?.id) return;
    setIsLoading(true);
    try {
      const items = await customerService.getWishlist(user.id);
      setWishlist(items);
    } catch (e) {
      console.error('Failed to load wishlist:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadWishlist();
  }, [user?.id]);

  const handleRemove = async (vehicleId: string) => {
    if (!user?.id) return;
    await customerService.removeFromWishlist(user.id, vehicleId);
    setWishlist(wishlist.filter((w) => w.vehicleId !== vehicleId));
  };

  return (
    <CustomerLayout activeSection="customer-wishlist" onNavigate={onNavigate}>
      <div className="space-y-6 pb-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div>
            <h1 className="text-2xl font-black text-slate-900">Saved Wishlist & Favorites</h1>
            <p className="text-xs text-slate-500 mt-1">
              Bookmark luxury vehicles for quick future reservations and priority access.
            </p>
          </div>
          <button
            onClick={() => onNavigate?.('customer-catalog')}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md shadow-blue-600/20 transition-all cursor-pointer self-start sm:self-auto"
          >
            Explore Catalog
          </button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2].map((i) => (
              <div key={i} className="h-72 bg-slate-200 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : wishlist.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
            <span className="text-4xl block mb-2">❤️</span>
            <h3 className="font-bold text-slate-800 text-base">Your Wishlist is Empty</h3>
            <p className="text-xs text-slate-500 mt-1">Save your dream luxury cars while browsing our fleet catalog.</p>
            <button
              onClick={() => onNavigate?.('customer-catalog')}
              className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-500 transition-all cursor-pointer"
            >
              Browse Fleet
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlist.map((item) => {
              const v = item.vehicle;
              if (!v) return null;
              const catName = typeof v.category === 'object' && v.category?.name ? v.category.name : String(v.category || v.categoryId || 'Luxury');
              const imgUrl = v.imageUrls?.[0] || v.images?.[0]?.url || 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80';

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col justify-between"
                >
                  <div className="relative h-48 bg-slate-900">
                    <img
                      src={imgUrl}
                      alt={v.title}
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => handleRemove(v.id)}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-900/80 hover:bg-red-600 text-white flex items-center justify-center text-xs transition-all cursor-pointer"
                      title="Remove from Wishlist"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400">{catName}</span>
                      <h3 className="font-bold text-slate-900 text-base mt-0.5">{v.title}</h3>
                      <p className="text-xs text-slate-500 mt-1">${v.dailyRate} / day • Premium Tier</p>
                    </div>

                    <div className="flex gap-2 pt-3 border-t border-slate-100">
                      <button
                        onClick={() => handleRemove(v.id)}
                        className="flex-1 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 cursor-pointer"
                      >
                        Remove
                      </button>
                      <button
                        onClick={() => onNavigate?.('customer-catalog')}
                        className="flex-1 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md shadow-blue-600/20 cursor-pointer"
                      >
                        Reserve
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </CustomerLayout>
  );
};
