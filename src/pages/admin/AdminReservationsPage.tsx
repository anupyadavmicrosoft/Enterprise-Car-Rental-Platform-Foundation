import React, { useEffect, useState } from 'react';
import { bookingService } from '../../services/booking.service';
import { Booking, BookingStatus } from '../../types/booking';
import { vehicleRepository } from '../../repositories/vehicle.repository';
import { Vehicle } from '../../types/vehicle';
import { userRepository } from '../../repositories/user.repository';
import { User } from '../../types/user';

export const AdminReservationsPage: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [customers, setCustomers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [vehicleFilter, setVehicleFilter] = useState<string>('ALL');

  // Modals state
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Edit Form State
  const [editStatus, setEditStatus] = useState<BookingStatus>(BookingStatus.PENDING);
  const [editPickup, setEditPickup] = useState('');
  const [editDropoff, setEditDropoff] = useState('');
  const [editNotes, setEditNotes] = useState('');

  // Create Form State
  const [createCustomerId, setCreateCustomerId] = useState('');
  const [createVehicleId, setCreateVehicleId] = useState('');
  const [createStartDate, setCreateStartDate] = useState('2026-08-15');
  const [createEndDate, setCreateEndDate] = useState('2026-08-18');
  const [createPickup, setCreatePickup] = useState('JFK International Airport VIP Terminal');
  const [createDropoff, setCreateDropoff] = useState('JFK International Airport VIP Terminal');
  const [createNotes, setCreateNotes] = useState('');
  const [actionError, setActionError] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await bookingService.listBookings({
        query: searchQuery,
        status: statusFilter as any,
        vehicleId: vehicleFilter,
        limit: 100,
      });
      setBookings(res.bookings);

      const vList = await vehicleRepository.findMany({ limit: 100 });
      setVehicles(vList);

      const cList = await userRepository.searchCustomers({ limit: 100 });
      setCustomers(cList.users);
    } catch (err) {
      console.error('Failed to load reservations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [searchQuery, statusFilter, vehicleFilter]);

  const handleStatusUpdate = async (id: string, status: BookingStatus) => {
    try {
      await bookingService.updateBookingStatus(id, status, 'usr_admin');
      loadData();
      if (showDetailModal && selectedBooking?.id === id) {
        setSelectedBooking((prev) => (prev ? { ...prev, status } : null));
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update status');
    }
  };

  const openEditModal = (b: Booking) => {
    setSelectedBooking(b);
    setEditStatus(b.status);
    setEditPickup(b.pickupLocation);
    setEditDropoff(b.dropoffLocation);
    setEditNotes(b.notes || '');
    setShowEditModal(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedBooking) return;
    try {
      await bookingService.updateBooking(
        selectedBooking.id,
        {
          status: editStatus,
          pickupLocation: editPickup,
          dropoffLocation: editDropoff,
          notes: editNotes,
        },
        'usr_admin'
      );
      setShowEditModal(false);
      loadData();
    } catch (err: any) {
      setActionError(err.message || 'Failed to save changes');
    }
  };

  const handleCreateBooking = async () => {
    setActionError('');
    if (!createCustomerId || !createVehicleId) {
      setActionError('Please select both a customer and a vehicle');
      return;
    }

    try {
      await bookingService.createBooking(createCustomerId, {
        vehicleId: createVehicleId,
        startDate: createStartDate,
        endDate: createEndDate,
        pickupLocation: createPickup,
        dropoffLocation: createDropoff,
        notes: createNotes,
      });
      setShowCreateModal(false);
      loadData();
    } catch (err: any) {
      setActionError(err.message || 'Failed to create reservation');
    }
  };

  const exportCSV = () => {
    const headers = ['Booking Number', 'Customer', 'Vehicle', 'Start Date', 'End Date', 'Total ($)', 'Status'];
    const rows = bookings.map((b) => [
      b.bookingNumber,
      b.user?.profile ? `${b.user.profile.firstName} ${b.user.profile.lastName}` : b.userId,
      b.vehicle?.title || b.vehicleId,
      new Date(b.startDate).toLocaleDateString(),
      new Date(b.endDate).toLocaleDateString(),
      b.totalAmount,
      b.status,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `reservations_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <span className="text-xs font-black uppercase tracking-widest text-blue-600">Admin Operations</span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-0.5">Reservations & Bookings</h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage reservation lifecycles, approve VIP bookings, assign vehicles, and update schedules.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={exportCSV}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-300 transition-all cursor-pointer"
          >
            📥 Export CSV
          </button>
          <button
            onClick={() => {
              if (customers.length > 0) setCreateCustomerId(customers[0].id);
              if (vehicles.length > 0) setCreateVehicleId(vehicles[0].id);
              setShowCreateModal(true);
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
          >
            + Create Reservation
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="w-full md:w-80">
          <input
            type="text"
            placeholder="Search booking #, customer, location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 font-bold text-slate-700 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending Approval</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <select
            value={vehicleFilter}
            onChange={(e) => setVehicleFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 font-bold text-slate-700 focus:outline-none"
          >
            <option value="ALL">All Vehicles</option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.title} ({v.licensePlate})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500 text-xs font-bold">Loading reservations...</div>
        ) : bookings.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs font-bold">No reservations match filter criteria.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-black tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Booking #</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Vehicle</th>
                  <th className="py-3 px-4">Dates</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-4 font-black text-slate-900">{b.bookingNumber}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">
                        {b.user?.profile ? `${b.user.profile.firstName} ${b.user.profile.lastName}` : b.userId}
                      </div>
                      <div className="text-[10px] text-slate-400">{b.user?.email}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">{b.vehicle?.title || 'Unassigned'}</div>
                      <div className="text-[10px] text-slate-400">{b.vehicle?.licensePlate}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      <div>{new Date(b.startDate).toLocaleDateString()}</div>
                      <div className="text-[10px] text-slate-400">to {new Date(b.endDate).toLocaleDateString()}</div>
                    </td>
                    <td className="py-3.5 px-4 font-black text-slate-900">${b.totalAmount}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-lg font-black text-[10px] tracking-wider uppercase ${
                          b.status === BookingStatus.CONFIRMED
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : b.status === BookingStatus.IN_PROGRESS
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : b.status === BookingStatus.PENDING
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : b.status === BookingStatus.COMPLETED
                            ? 'bg-purple-50 text-purple-700 border border-purple-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => {
                          setSelectedBooking(b);
                          setShowDetailModal(true);
                        }}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
                      >
                        View
                      </button>

                      {b.status === BookingStatus.PENDING && (
                        <button
                          onClick={() => handleStatusUpdate(b.id, BookingStatus.CONFIRMED)}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg shadow-sm cursor-pointer"
                        >
                          Approve
                        </button>
                      )}

                      <button
                        onClick={() => openEditModal(b)}
                        className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-lg cursor-pointer"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedBooking && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-blue-600">Reservation Details</span>
                <h3 className="text-lg font-black text-slate-900">{selectedBooking.bookingNumber}</h3>
              </div>
              <button onClick={() => setShowDetailModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Customer</span>
                  <span className="font-bold text-slate-800">
                    {selectedBooking.user?.profile
                      ? `${selectedBooking.user.profile.firstName} ${selectedBooking.user.profile.lastName}`
                      : selectedBooking.userId}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Vehicle</span>
                  <span className="font-bold text-slate-800">{selectedBooking.vehicle?.title || 'Unassigned'}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Pickup Location</span>
                  <span className="text-slate-700 font-medium">{selectedBooking.pickupLocation}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Dropoff Location</span>
                  <span className="text-slate-700 font-medium">{selectedBooking.dropoffLocation}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-xl text-center">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Daily Rate</span>
                  <span className="font-black text-slate-900">${selectedBooking.dailyRate}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Total Days</span>
                  <span className="font-black text-slate-900">{selectedBooking.totalDays} Days</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Total Amount</span>
                  <span className="font-black text-emerald-600">${selectedBooking.totalAmount}</span>
                </div>
              </div>

              {selectedBooking.notes && (
                <div className="bg-amber-50/50 border border-amber-200/60 p-3 rounded-xl">
                  <span className="text-[10px] font-bold uppercase text-amber-700 block">Customer Notes</span>
                  <p className="text-slate-600 italic">{selectedBooking.notes}</p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              {selectedBooking.status !== BookingStatus.CANCELLED && (
                <button
                  onClick={() => handleStatusUpdate(selectedBooking.id, BookingStatus.CANCELLED)}
                  className="px-3 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold text-xs rounded-xl cursor-pointer"
                >
                  Cancel Booking
                </button>
              )}
              {selectedBooking.status === BookingStatus.CONFIRMED && (
                <button
                  onClick={() => handleStatusUpdate(selectedBooking.id, BookingStatus.IN_PROGRESS)}
                  className="px-3 py-1.5 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-500 cursor-pointer"
                >
                  Mark In-Progress
                </button>
              )}
              {selectedBooking.status === BookingStatus.IN_PROGRESS && (
                <button
                  onClick={() => handleStatusUpdate(selectedBooking.id, BookingStatus.COMPLETED)}
                  className="px-3 py-1.5 bg-purple-600 text-white font-bold text-xs rounded-xl hover:bg-purple-500 cursor-pointer"
                >
                  Mark Completed
                </button>
              )}
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-3 py-1.5 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedBooking && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">Edit Reservation #{selectedBooking.bookingNumber}</h3>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 text-lg">
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as BookingStatus)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold text-slate-800"
                >
                  <option value={BookingStatus.PENDING}>PENDING</option>
                  <option value={BookingStatus.CONFIRMED}>CONFIRMED</option>
                  <option value={BookingStatus.IN_PROGRESS}>IN_PROGRESS</option>
                  <option value={BookingStatus.COMPLETED}>COMPLETED</option>
                  <option value={BookingStatus.CANCELLED}>CANCELLED</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Pickup Location</label>
                <input
                  type="text"
                  value={editPickup}
                  onChange={(e) => setEditPickup(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Dropoff Location</label>
                <input
                  type="text"
                  value={editDropoff}
                  onChange={(e) => setEditDropoff(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Admin Notes</label>
                <textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => setShowEditModal(false)}
                className="px-3 py-2 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">Create Admin Reservation</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 text-lg">
                ✕
              </button>
            </div>

            {actionError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-bold">
                {actionError}
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Customer</label>
                <select
                  value={createCustomerId}
                  onChange={(e) => setCreateCustomerId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold text-slate-800"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.profile ? `${c.profile.firstName} ${c.profile.lastName}` : c.email} ({c.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Vehicle</label>
                <select
                  value={createVehicleId}
                  onChange={(e) => setCreateVehicleId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold text-slate-800"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.title} (${v.dailyRate}/day - {v.licensePlate})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Start Date</label>
                  <input
                    type="date"
                    value={createStartDate}
                    onChange={(e) => setCreateStartDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">End Date</label>
                  <input
                    type="date"
                    value={createEndDate}
                    onChange={(e) => setCreateEndDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Pickup Location</label>
                <input
                  type="text"
                  value={createPickup}
                  onChange={(e) => setCreatePickup(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Dropoff Location</label>
                <input
                  type="text"
                  value={createDropoff}
                  onChange={(e) => setCreateDropoff(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-3 py-2 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateBooking}
                className="px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
              >
                Create Reservation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
