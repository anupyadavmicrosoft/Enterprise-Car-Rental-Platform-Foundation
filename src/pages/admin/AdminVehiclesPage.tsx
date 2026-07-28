import React, { useState, useEffect } from 'react';
import { Vehicle, VehicleCategory, VehicleStatus, TransmissionType, FuelType } from '../../types/vehicle';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { VehicleAvailabilityModal } from '../../components/admin/VehicleAvailabilityModal';

interface AdminVehiclesPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const AdminVehiclesPage: React.FC<AdminVehiclesPageProps> = ({ onNavigate }) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [categories, setCategories] = useState<VehicleCategory[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedTransmission, setSelectedTransmission] = useState<string>('ALL');
  const [selectedFuelType, setSelectedFuelType] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<string>('title_asc');

  // Availability Modal State
  const [selectedVehicleForAvail, setSelectedVehicleForAvail] = useState<Vehicle | null>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchVehicles();
  }, [page, searchQuery, selectedCategory, selectedStatus, selectedTransmission, selectedFuelType, sortBy]);

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/v1/categories');
      const json = await res.json();
      if (res.ok && json.success) {
        setCategories(json.data || []);
      }
    } catch (err) {
      console.error('Failed to load categories', err);
    }
  };

  const fetchVehicles = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', '8');
      if (searchQuery.trim()) params.set('searchQuery', searchQuery.trim());
      if (selectedCategory !== 'all') params.set('categoryId', selectedCategory);
      if (selectedStatus !== 'ALL') params.set('status', selectedStatus);
      if (selectedTransmission !== 'ALL') params.set('transmission', selectedTransmission);
      if (selectedFuelType !== 'ALL') params.set('fuelType', selectedFuelType);
      params.set('sortBy', sortBy);

      const res = await fetch(`/api/v1/vehicles?${params.toString()}`, {
        headers: { 'x-user-role': 'ADMIN' },
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to fetch vehicles');
      }

      const data = json.data;
      setVehicles(data.vehicles || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err: any) {
      setError(err.message || 'Error loading vehicles inventory.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusToggle = async (vehicleId: string, currentStatus: VehicleStatus) => {
    const nextStatus =
      currentStatus === VehicleStatus.AVAILABLE
        ? VehicleStatus.MAINTENANCE
        : currentStatus === VehicleStatus.MAINTENANCE
        ? VehicleStatus.OUT_OF_SERVICE
        : VehicleStatus.AVAILABLE;

    try {
      const res = await fetch(`/api/v1/vehicles/${vehicleId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': 'ADMIN',
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.ok) {
        fetchVehicles();
      }
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  const handleSoftDelete = async (vehicleId: string, title: string) => {
    if (!window.confirm(`Are you sure you want to soft delete '${title}'? It will be archived and hidden from public catalog.`)) {
      return;
    }

    try {
      const res = await fetch(`/api/v1/vehicles/${vehicleId}`, {
        method: 'DELETE',
        headers: { 'x-user-role': 'ADMIN' },
      });

      if (res.ok) {
        fetchVehicles();
      }
    } catch (err) {
      console.error('Failed to delete vehicle', err);
    }
  };

  const getStatusBadge = (status: VehicleStatus) => {
    switch (status) {
      case VehicleStatus.AVAILABLE:
        return <Badge variant="green">AVAILABLE</Badge>;
      case VehicleStatus.RENTED:
        return <Badge variant="blue">RENTED</Badge>;
      case VehicleStatus.MAINTENANCE:
        return <Badge variant="red">MAINTENANCE</Badge>;
      case VehicleStatus.RESERVED:
        return <Badge variant="purple">RESERVED</Badge>;
      case VehicleStatus.OUT_OF_SERVICE:
        return <Badge variant="outline">OUT OF SERVICE</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Quick Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 text-white p-6 rounded-2xl shadow-xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="purple">MODULE 3 ACTIVE</Badge>
            <span className="text-xs text-slate-400">ADMIN FLEET INVENTORY</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white">Vehicle Management & Inventory</h1>
          <p className="text-xs text-slate-300 mt-1">
            Production-ready inventory control with RBAC authorization, image optimization, availability schedules, and soft deletion.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="text-white border-slate-700 hover:bg-slate-800"
            onClick={() => onNavigate('admin-categories')}
          >
            📁 Categories ({categories.length})
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-white border-slate-700 hover:bg-slate-800"
            onClick={() => onNavigate('admin-features')}
          >
            ⚙️ Features
          </Button>
          <Button
            size="sm"
            variant="primary"
            onClick={() => onNavigate('admin-vehicles-add')}
          >
            ➕ Add New Vehicle
          </Button>
        </div>
      </div>

      {/* Search & Filters Bar */}
      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3">
            {/* Search */}
            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Search Fleet
              </label>
              <input
                type="text"
                placeholder="Search Title, Brand, License Plate, VIN..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Status */}
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Status
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => {
                  setSelectedStatus(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
              >
                <option value="ALL">All Statuses</option>
                {Object.values(VehicleStatus).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {/* Transmission */}
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Transmission
              </label>
              <select
                value={selectedTransmission}
                onChange={(e) => {
                  setSelectedTransmission(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
              >
                <option value="ALL">All Transmissions</option>
                {Object.values(TransmissionType).map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort By */}
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
              >
                <option value="title_asc">Title (A-Z)</option>
                <option value="price_asc">Rate: Low to High</option>
                <option value="price_desc">Rate: High to Low</option>
                <option value="year_desc">Year: Newest</option>
                <option value="created_desc">Recently Added</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Inventory Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div>
            <CardTitle>Fleet Vehicles ({total})</CardTitle>
            <CardDescription>Showing page {page} of {totalPages}</CardDescription>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              ← Previous
            </Button>
            <span className="text-xs font-bold text-slate-600 px-2">
              {page} / {totalPages}
            </span>
            <Button
              size="sm"
              variant="outline"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next →
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          {error && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold mb-4">
              ⚠️ {error}
            </div>
          )}

          {isLoading ? (
            <div className="py-12 text-center text-slate-500 text-xs font-semibold">
              Loading vehicle inventory...
            </div>
          ) : vehicles.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <span className="text-3xl block">🚘</span>
              <p className="text-sm font-bold text-slate-800">No vehicles match your query</p>
              <p className="text-xs text-slate-500">Try adjusting your filter parameters or search term.</p>
              <Button size="sm" variant="outline" onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedStatus('ALL');
                setSelectedTransmission('ALL');
                setSelectedFuelType('ALL');
              }}>
                Reset All Filters
              </Button>
            </div>
          ) : (
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="p-3">Vehicle Details</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Reg & VIN</th>
                    <th className="p-3">Daily Rate</th>
                    <th className="p-3">Specs</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {vehicles.map((v) => {
                    const primaryImg = v.images?.find((i) => i.isPrimary)?.url || v.imageUrls?.[0] || 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=400&q=80';

                    return (
                      <tr key={v.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="p-3">
                          <div className="flex items-center gap-3">
                            <div className="w-14 h-10 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden shrink-0">
                              <img
                                src={primaryImg}
                                alt={v.title}
                                className="w-[#100%] h-full object-cover"
                              />
                            </div>
                            <div>
                              <span className="font-bold text-slate-900 block text-xs">
                                {v.title} {v.isFeatured && <span className="text-amber-500">★</span>}
                              </span>
                              <span className="text-[11px] text-slate-500">
                                {v.brand} {v.model} ({v.year})
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="p-3">
                          <span className="font-semibold text-slate-700 block">
                            {v.category?.name || 'Unassigned'}
                          </span>
                        </td>

                        <td className="p-3 font-mono text-[11px]">
                          <span className="font-bold text-slate-900 block">{v.licensePlate}</span>
                          <span className="text-slate-400 block">{v.vin || 'N/A'}</span>
                        </td>

                        <td className="p-3 font-bold text-slate-900 text-sm">
                          ${v.dailyRate} <span className="text-[10px] font-normal text-slate-500">/day</span>
                        </td>

                        <td className="p-3 text-slate-600 text-[11px]">
                          <div>{v.transmission} • {v.fuelType}</div>
                          <div className="text-slate-400">{v.seats} Seats • {v.mileage} miles</div>
                        </td>

                        <td className="p-3">
                          <button
                            onClick={() => handleStatusToggle(v.id, v.status)}
                            title="Click to toggle status"
                            className="cursor-pointer"
                          >
                            {getStatusBadge(v.status)}
                          </button>
                        </td>

                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedVehicleForAvail(v)}
                              title="Manage Availability & Blackout Dates"
                            >
                              📅 Schedule
                            </Button>

                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onNavigate('admin-vehicles-edit', { id: v.id })}
                            >
                              ✏️ Edit
                            </Button>

                            <Button
                              size="sm"
                              variant="outline"
                              className="text-rose-600 hover:bg-rose-50 border-rose-200"
                              onClick={() => handleSoftDelete(v.id, v.title)}
                            >
                              🗑️
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Availability Schedule Modal */}
      {selectedVehicleForAvail && (
        <VehicleAvailabilityModal
          vehicle={selectedVehicleForAvail}
          isOpen={!!selectedVehicleForAvail}
          onClose={() => setSelectedVehicleForAvail(null)}
          onRefresh={fetchVehicles}
        />
      )}
    </div>
  );
};
