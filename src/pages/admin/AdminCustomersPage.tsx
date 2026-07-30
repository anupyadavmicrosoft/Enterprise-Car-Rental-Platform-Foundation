import React, { useEffect, useState } from 'react';
import { userRepository } from '../../repositories/user.repository';
import { User, AccountStatus } from '../../types/user';
import { bookingRepository } from '../../repositories/booking.repository';
import { Booking } from '../../types/booking';

export const AdminCustomersPage: React.FC = () => {
  const [customers, setCustomers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Drawer / View Modal State
  const [selectedCustomer, setSelectedCustomer] = useState<User | null>(null);
  const [customerBookings, setCustomerBookings] = useState<Booking[]>([]);
  const [showModal, setShowModal] = useState(false);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const res = await userRepository.searchCustomers({
        query: searchQuery,
        status: statusFilter as any,
        limit: 100,
      });
      setCustomers(res.users);
    } catch (err) {
      console.error('Failed to load customer directory:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, [searchQuery, statusFilter]);

  const viewCustomerProfile = async (c: User) => {
    setSelectedCustomer(c);
    try {
      const b = await bookingRepository.findByUserId(c.id);
      setCustomerBookings(b);
    } catch (err) {
      console.error('Failed to load customer bookings:', err);
    }
    setShowModal(true);
  };

  const toggleStatus = async (userId: string, currentStatus: AccountStatus) => {
    const nextStatus = currentStatus === AccountStatus.ACTIVE ? AccountStatus.SUSPENDED : AccountStatus.ACTIVE;
    try {
      await userRepository.toggleUserStatus(userId, nextStatus);
      loadCustomers();
      if (selectedCustomer?.id === userId) {
        setSelectedCustomer((prev) => (prev ? { ...prev, status: nextStatus } : null));
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update account status');
    }
  };

  const exportCSV = () => {
    const headers = ['User ID', 'Name', 'Email', 'Phone', 'License No', 'Status', 'Joined Date'];
    const rows = customers.map((c) => [
      c.id,
      c.profile ? `${c.profile.firstName} ${c.profile.lastName}` : 'N/A',
      c.email,
      c.profile?.phoneNumber || 'N/A',
      c.profile?.licenseNo || 'N/A',
      c.status,
      new Date(c.createdAt).toLocaleDateString(),
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `customer_directory_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <span className="text-xs font-black uppercase tracking-widest text-blue-600">Client Management</span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-0.5">Customer Directory</h1>
          <p className="text-xs text-slate-500 mt-1">
            Access VIP customer profiles, driver license statuses, booking records, and account controls.
          </p>
        </div>
        <div>
          <button
            onClick={exportCSV}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-300 transition-all cursor-pointer"
          >
            📥 Export Customer CSV
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="w-full md:w-80">
          <input
            type="text"
            placeholder="Search name, email, phone, license..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 font-bold text-slate-700 focus:outline-none"
          >
            <option value="ALL">All Account Statuses</option>
            <option value="ACTIVE">Active Clients</option>
            <option value="PENDING">Pending Verification</option>
            <option value="SUSPENDED">Suspended / Inactive</option>
          </select>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500 text-xs font-bold">Loading customer profiles...</div>
        ) : customers.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs font-bold">No customers found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-black tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Driver License</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        {c.profile?.avatarUrl && c.profile.avatarUrl.trim() !== '' ? (
                          <img
                            src={c.profile.avatarUrl}
                            alt="Avatar"
                            className="w-8 h-8 rounded-full object-cover border border-slate-200"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80';
                            }}
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-black flex items-center justify-center text-xs">
                            {c.profile?.firstName?.[0] || 'U'}
                          </div>
                        )}
                        <div>
                          <div className="font-bold text-slate-900">
                            {c.profile ? `${c.profile.firstName} ${c.profile.lastName}` : 'Unregistered Profile'}
                          </div>
                          <div className="text-[10px] text-slate-400">ID: {c.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">{c.email}</div>
                      <div className="text-[10px] text-slate-400">{c.profile?.phoneNumber || 'No phone'}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-700">
                      {c.profile?.licenseNo ? (
                        <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px] font-bold">{c.profile.licenseNo}</span>
                      ) : (
                        <span className="text-amber-600 font-bold">Unverified</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {c.profile?.city && c.profile?.country ? `${c.profile.city}, ${c.profile.country}` : 'N/A'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-lg font-black text-[10px] uppercase ${
                          c.status === AccountStatus.ACTIVE
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : c.status === AccountStatus.PENDING
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => viewCustomerProfile(c)}
                        className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-lg cursor-pointer"
                      >
                        View Profile
                      </button>
                      <button
                        onClick={() => toggleStatus(c.id, c.status)}
                        className={`px-2.5 py-1 font-bold rounded-lg cursor-pointer ${
                          c.status === AccountStatus.ACTIVE
                            ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        {c.status === AccountStatus.ACTIVE ? 'Deactivate' : 'Reactivate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Customer Profile Modal */}
      {showModal && selectedCustomer && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-5 shadow-2xl border border-slate-200">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-black flex items-center justify-center text-sm shadow-md">
                  {selectedCustomer.profile?.firstName?.[0] || 'U'}
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    {selectedCustomer.profile
                      ? `${selectedCustomer.profile.firstName} ${selectedCustomer.profile.lastName}`
                      : 'Client Profile'}
                  </h3>
                  <p className="text-xs text-slate-400">{selectedCustomer.email}</p>
                </div>
              </div>
              <button onClick={() => setShowModal(false)} className="text-slate-400 text-lg font-bold">
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl text-xs">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Phone Number</span>
                <span className="font-bold text-slate-800">{selectedCustomer.profile?.phoneNumber || 'Not provided'}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Driver License</span>
                <span className="font-mono font-bold text-slate-800">{selectedCustomer.profile?.licenseNo || 'Not uploaded'}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Residential Address</span>
                <span className="font-medium text-slate-700">{selectedCustomer.profile?.address || 'N/A'}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Account Status</span>
                <span className="font-black text-emerald-600">{selectedCustomer.status}</span>
              </div>
            </div>

            {/* Customer Booking History */}
            <div>
              <h4 className="text-xs font-black uppercase text-slate-900 tracking-wider mb-2">Reservation History</h4>
              {customerBookings.length === 0 ? (
                <div className="p-4 bg-slate-50 text-center text-slate-400 text-xs rounded-xl">No prior bookings recorded.</div>
              ) : (
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {customerBookings.map((b) => (
                    <div key={b.id} className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl text-xs">
                      <div>
                        <span className="font-bold text-slate-900">{b.bookingNumber}</span>
                        <span className="text-slate-500 block text-[10px]">{b.vehicle?.title || b.vehicleId}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-black text-slate-900 block">${b.totalAmount}</span>
                        <span className="text-[10px] font-bold text-blue-600">{b.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => toggleStatus(selectedCustomer.id, selectedCustomer.status)}
                className={`px-3 py-1.5 font-bold text-xs rounded-xl cursor-pointer ${
                  selectedCustomer.status === AccountStatus.ACTIVE
                    ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                    : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                }`}
              >
                {selectedCustomer.status === AccountStatus.ACTIVE ? 'Suspend Account' : 'Activate Account'}
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="px-3 py-1.5 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
