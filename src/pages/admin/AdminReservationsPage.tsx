import React, { useEffect, useState } from 'react';
import { bookingService } from '../../services/booking.service';
import { Booking, BookingStatus } from '../../types/booking';
import { vehicleRepository } from '../../repositories/vehicle.repository';
import { Vehicle } from '../../types/vehicle';
import { userRepository } from '../../repositories/user.repository';
import { User } from '../../types/user';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  Eye,
  Download,
  ExternalLink,
  ZoomIn,
  ShieldCheck,
  FileText,
  User as UserIcon,
  Car,
  Calendar,
  DollarSign,
  Clock,
  Send,
  Search,
  X,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  Building,
  RefreshCw,
  Plus,
  Info,
  SlidersHorizontal,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  Check,
  Shield,
  FileCheck,
  AlertTriangle,
  Lock,
} from 'lucide-react';

export const AdminReservationsPage: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [customers, setCustomers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [vehicleFilter, setVehicleFilter] = useState<string>('ALL');

  // Sorting and Selection State
  const [sortField, setSortField] = useState<'createdAt' | 'startDate' | 'totalAmount' | 'bookingNumber'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Column visibility
  const [visibleColumns, setVisibleColumns] = useState({
    ref: true,
    date: true,
    customer: true,
    vehicle: true,
    dates: true,
    payment: true,
    status: true,
    action: true,
  });
  const [showColumnToggle, setShowColumnToggle] = useState(false);

  // Active Reservation Review Drawer
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'CUSTOMER' | 'DOCUMENTS' | 'PAYMENT' | 'TIMELINE'>('OVERVIEW');

  // Sub-modals
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showRequestDocsModal, setShowRequestDocsModal] = useState(false);
  const [showRequestPaymentModal, setShowRequestPaymentModal] = useState(false);

  // Zoom / Lightbox State for Documents
  const [zoomedDoc, setZoomedDoc] = useState<{ title: string; url: string } | null>(null);

  // Inputs for action modals
  const [rejectionReason, setRejectionReason] = useState('');
  const [requestDocsNotes, setRequestDocsNotes] = useState('');
  const [requestPaymentNotes, setRequestPaymentNotes] = useState('');
  const [docRemark, setDocRemark] = useState('');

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
  const [actionSuccess, setActionSuccess] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await bookingService.listBookings({
        query: searchQuery,
        status: statusFilter as any,
        vehicleId: vehicleFilter,
        limit: 200,
      });
      setBookings(res.bookings);

      if (selectedBooking) {
        const refreshed = res.bookings.find((b) => b.id === selectedBooking.id);
        if (refreshed) setSelectedBooking(refreshed);
      }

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

  const handleSort = (field: 'createdAt' | 'startDate' | 'totalAmount' | 'bookingNumber') => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const sortedBookings = [...bookings].sort((a, b) => {
    let valA: any = a[sortField];
    let valB: any = b[sortField];
    if (sortField === 'createdAt' || sortField === 'startDate') {
      valA = new Date(valA).getTime();
      valB = new Date(valB).getTime();
    }
    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const paginatedBookings = sortedBookings.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(sortedBookings.length / itemsPerPage) || 1;

  const toggleSelectAll = () => {
    if (selectedIds.length === paginatedBookings.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedBookings.map((b) => b.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((i) => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // Status Handlers
  const handleStatusUpdate = async (id: string, status: BookingStatus) => {
    try {
      const updated = await bookingService.updateBookingStatus(id, status, 'usr_admin');
      setActionSuccess(`Booking ${updated.bookingNumber} status set to ${status}`);
      loadData();
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to update status');
    }
  };

  const handleApproveBooking = async () => {
    if (!selectedBooking) return;
    try {
      const updated = await bookingService.approveBooking(selectedBooking.id, 'usr_admin', docRemark || 'All verification checks passed.');
      setSelectedBooking(updated);
      setActionSuccess(`Reservation #${updated.bookingNumber} approved successfully!`);
      loadData();
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to approve booking');
    }
  };

  const handleConfirmRejectBooking = async () => {
    if (!selectedBooking) return;
    if (!rejectionReason.trim()) {
      alert('Please provide a reason for rejecting this reservation.');
      return;
    }
    try {
      const updated = await bookingService.rejectBooking(selectedBooking.id, rejectionReason, 'usr_admin');
      setSelectedBooking(updated);
      setShowRejectModal(false);
      setRejectionReason('');
      setActionSuccess(`Reservation #${updated.bookingNumber} rejected.`);
      loadData();
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to reject booking');
    }
  };

  const handleConfirmRequestDocs = async () => {
    if (!selectedBooking) return;
    if (!requestDocsNotes.trim()) {
      alert('Please specify the documents or information required from the customer.');
      return;
    }
    try {
      const updated = await bookingService.requestMoreDocs(selectedBooking.id, requestDocsNotes, 'usr_admin');
      setSelectedBooking(updated);
      setShowRequestDocsModal(false);
      setRequestDocsNotes('');
      setActionSuccess(`Requested updated documents for #${updated.bookingNumber}. Customer notified.`);
      loadData();
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to request documents');
    }
  };

  const handleConfirmRequestPayment = async () => {
    if (!selectedBooking) return;
    try {
      const updated = await bookingService.requestPayment(selectedBooking.id, requestPaymentNotes, 'usr_admin');
      setSelectedBooking(updated);
      setShowRequestPaymentModal(false);
      setRequestPaymentNotes('');
      setActionSuccess(`Payment reminder sent to customer for #${updated.bookingNumber}.`);
      loadData();
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to request payment');
    }
  };

  const handleVerifyDoc = async (
    docKey: 'licenseFront' | 'licenseBack' | 'governmentId' | 'passport' | 'selfie' | 'addressProof' | 'all',
    status: 'APPROVED' | 'REJECTED' | 'REQUESTED_MORE'
  ) => {
    if (!selectedBooking) return;
    try {
      const updated = await bookingService.updateDocumentStatus(
        selectedBooking.id,
        docKey,
        status,
        docRemark || `Admin updated document state to ${status}`,
        'usr_admin'
      );
      setSelectedBooking(updated);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to update document status');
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
      setActionSuccess(`Reservation #${selectedBooking.bookingNumber} updated.`);
      loadData();
      setTimeout(() => setActionSuccess(''), 4000);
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
      setActionSuccess('New reservation created successfully.');
      loadData();
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err: any) {
      setActionError(err.message || 'Failed to create reservation');
    }
  };

  const exportCSV = () => {
    const headers = [
      'Booking ID',
      'Booking Reference',
      'Booking Date',
      'Customer Name',
      'Customer Email',
      'Customer Phone',
      'Vehicle Name',
      'Vehicle Category',
      'Pickup Date',
      'Return Date',
      'Booking Status',
      'Payment Status',
      'Total Amount ($)',
    ];
    const rows = (selectedIds.length > 0 ? bookings.filter((b) => selectedIds.includes(b.id)) : bookings).map((b) => [
      b.id,
      b.bookingNumber,
      new Date(b.createdAt).toLocaleDateString(),
      b.user?.profile ? `${b.user.profile.firstName} ${b.user.profile.lastName}` : b.driverInfo ? `${b.driverInfo.firstName} ${b.driverInfo.lastName}` : b.userId,
      b.user?.email || b.driverInfo?.email || '',
      b.user?.profile?.phoneNumber || b.driverInfo?.phone || '',
      b.vehicle?.title || b.vehicleId,
      b.vehicle?.category?.name || b.vehicle?.categoryId || '',
      new Date(b.startDate).toLocaleDateString(),
      new Date(b.endDate).toLocaleDateString(),
      b.status,
      b.payment?.paymentStatus || 'PENDING',
      b.totalAmount,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.map((val) => `"${val}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `reservations_review_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Helpers for stats
  const totalCount = bookings.length;
  const pendingCount = bookings.filter((b) => b.status === BookingStatus.PENDING).length;
  const docsPendingCount = bookings.filter((b) => b.status === BookingStatus.PENDING_DOCUMENTS || (b.documents && b.documents.verificationStatus !== 'APPROVED')).length;
  const confirmedCount = bookings.filter((b) => b.status === BookingStatus.CONFIRMED || b.status === BookingStatus.IN_PROGRESS).length;

  const customerUser = selectedBooking?.user || customers.find((c) => c.id === selectedBooking?.userId);
  const customerBookings = selectedBooking ? bookings.filter((b) => b.userId === selectedBooking.userId) : [];

  const renderStatusBadge = (status: BookingStatus) => {
    switch (status) {
      case BookingStatus.CONFIRMED:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Confirmed
          </span>
        );
      case BookingStatus.IN_PROGRESS:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200/80">
            <Clock className="w-3.5 h-3.5 text-blue-600" /> In Progress
          </span>
        );
      case BookingStatus.PENDING:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200/80">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600" /> Pending Review
          </span>
        );
      case BookingStatus.PENDING_DOCUMENTS:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200/80">
            <FileText className="w-3.5 h-3.5 text-purple-600" /> Needs Documents
          </span>
        );
      case BookingStatus.COMPLETED:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-zinc-100 text-zinc-700 border border-zinc-200">
            <Check className="w-3.5 h-3.5 text-zinc-600" /> Completed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3.5 h-3.5 text-rose-600" /> Cancelled
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* 1. Header & Actions Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-zinc-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-zinc-900 text-white font-mono font-bold text-[10px] uppercase tracking-wider rounded-md">
              ADMIN DESK
            </span>
            <span className="text-xs font-semibold text-zinc-400">• Operations Verification Queue</span>
          </div>
          <h1 className="text-2xl font-black text-zinc-900 tracking-tight mt-1">Reservations & Verification</h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Real-time management for customer reservations, driver document audits, clearance approvals, and payments.
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={loadData}
            className="px-3 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-xl border border-zinc-200 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-zinc-900' : ''}`} />
            Refresh Queue
          </button>
          <button
            onClick={exportCSV}
            className="px-3 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-bold text-xs rounded-xl border border-zinc-200 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <button
            onClick={() => {
              if (customers.length > 0) setCreateCustomerId(customers[0].id);
              if (vehicles.length > 0) setCreateVehicleId(vehicles[0].id);
              setShowCreateModal(true);
            }}
            className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 text-emerald-400" /> New Reservation
          </button>
        </div>
      </div>

      {/* 2. Stat Metrics Highlights Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4.5 rounded-2xl border border-zinc-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase text-zinc-400 tracking-wider">Total Queue</span>
            <div className="p-2 bg-zinc-100 rounded-xl text-zinc-700">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-zinc-900 mt-2">{totalCount}</div>
          <span className="text-[10px] text-zinc-500 font-medium">All recorded reservations</span>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-amber-200/70 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase text-amber-700 tracking-wider">Pending Review</span>
            <div className="p-2 bg-amber-50 rounded-xl text-amber-700">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-800 mt-2">{pendingCount}</div>
          <span className="text-[10px] text-amber-600 font-semibold">Requires admin clearance</span>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-purple-200/70 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase text-purple-700 tracking-wider">Doc Audits Needed</span>
            <div className="p-2 bg-purple-50 rounded-xl text-purple-700">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-purple-800 mt-2">{docsPendingCount}</div>
          <span className="text-[10px] text-purple-600 font-semibold">Driver license verification</span>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-emerald-200/70 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase text-emerald-700 tracking-wider">Confirmed & Active</span>
            <div className="p-2 bg-emerald-50 rounded-xl text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-800 mt-2">{confirmedCount}</div>
          <span className="text-[10px] text-emerald-600 font-semibold">Ready for pickup / on road</span>
        </div>
      </div>

      {/* Success Notification Banner */}
      {actionSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold rounded-2xl flex items-center justify-between shadow-2xs animate-fadeIn">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionSuccess}</span>
          </div>
          <button onClick={() => setActionSuccess('')} className="text-emerald-700 hover:text-emerald-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 3. Toolbar & Status Filter Pills */}
      <div className="bg-white p-4 rounded-2xl border border-zinc-200/80 shadow-xs space-y-4">
        {/* Status Preset Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-zinc-100 text-xs font-bold">
          {[
            { id: 'ALL', label: 'All Reservations', count: totalCount },
            { id: 'PENDING', label: 'Pending Approval', count: pendingCount },
            { id: 'PENDING_DOCUMENTS', label: 'Needs Documents', count: docsPendingCount },
            { id: 'CONFIRMED', label: 'Confirmed', count: bookings.filter((b) => b.status === BookingStatus.CONFIRMED).length },
            { id: 'IN_PROGRESS', label: 'In Progress', count: bookings.filter((b) => b.status === BookingStatus.IN_PROGRESS).length },
            { id: 'COMPLETED', label: 'Completed', count: bookings.filter((b) => b.status === BookingStatus.COMPLETED).length },
            { id: 'CANCELLED', label: 'Cancelled', count: bookings.filter((b) => b.status === BookingStatus.CANCELLED).length },
          ].map((tab) => {
            const isActive = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setStatusFilter(tab.id);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-zinc-900 text-white shadow-2xs font-extrabold'
                    : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 font-medium'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                    isActive ? 'bg-zinc-700 text-white' : 'bg-zinc-100 text-zinc-600'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Inputs & Controls Row */}
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="Filter by ref #, customer name, email, car..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full text-xs pl-9 pr-8 py-2 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-900/20 font-medium"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
            <select
              value={vehicleFilter}
              onChange={(e) => {
                setVehicleFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="text-xs bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 font-bold text-zinc-700 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Vehicles Fleet</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.title} ({v.licensePlate})
                </option>
              ))}
            </select>

            {/* Column Toggle Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowColumnToggle(!showColumnToggle)}
                className="px-3 py-2 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 rounded-xl text-xs font-bold text-zinc-700 flex items-center gap-1.5 cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-500" /> Columns
              </button>

              {showColumnToggle && (
                <div className="absolute right-0 top-full mt-1.5 w-48 bg-white border border-zinc-200 rounded-xl shadow-xl p-2 z-30 text-xs">
                  <div className="text-[10px] font-bold uppercase text-zinc-400 px-2 mb-1">Toggle Table Columns</div>
                  {Object.keys(visibleColumns).map((colKey) => (
                    <label
                      key={colKey}
                      className="flex items-center gap-2 px-2 py-1.5 hover:bg-zinc-50 rounded-lg cursor-pointer font-medium text-zinc-700 uppercase text-[10px]"
                    >
                      <input
                        type="checkbox"
                        checked={(visibleColumns as any)[colKey]}
                        onChange={() =>
                          setVisibleColumns({
                            ...visibleColumns,
                            [colKey]: !(visibleColumns as any)[colKey],
                          })
                        }
                        className="rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900"
                      />
                      <span>{colKey}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Selected Rows Bulk Actions Toolbar */}
        {selectedIds.length > 0 && (
          <div className="bg-zinc-900 text-white p-2.5 rounded-xl flex items-center justify-between text-xs font-bold animate-fadeIn">
            <div className="flex items-center gap-2 px-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>{selectedIds.length} reservation(s) selected</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={exportCSV}
                className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg transition-colors cursor-pointer text-xs"
              >
                Export Selected CSV
              </button>
              <button
                onClick={() => setSelectedIds([])}
                className="px-2 py-1 text-zinc-400 hover:text-white"
              >
                Deselect All
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 4. Enterprise Data Table */}
      <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 bg-zinc-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : sortedBookings.length === 0 ? (
          <div className="p-16 text-center space-y-4 max-w-md mx-auto">
            <div className="w-16 h-16 rounded-full bg-zinc-100 text-zinc-400 flex items-center justify-center mx-auto ring-8 ring-zinc-50">
              <Filter className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-base font-black text-zinc-900">No Reservations Found</h3>
              <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                No reservation records match your active search filters. Try clearing your search parameters or creating a new reservation.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('ALL');
                  setVehicleFilter('ALL');
                }}
                className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Clear All Filters
              </button>
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Create Reservation
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 z-20 bg-zinc-50/95 backdrop-blur-xs text-zinc-500 font-extrabold text-[10px] uppercase tracking-wider border-b border-zinc-200">
                <tr>
                  <th className="py-3 px-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={selectedIds.length === paginatedBookings.length && paginatedBookings.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900 cursor-pointer"
                    />
                  </th>
                  {visibleColumns.ref && (
                    <th className="py-3 px-4 cursor-pointer hover:text-zinc-900" onClick={() => handleSort('bookingNumber')}>
                      <div className="flex items-center gap-1">
                        <span>Booking Ref</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </div>
                    </th>
                  )}
                  {visibleColumns.date && (
                    <th className="py-3 px-4 cursor-pointer hover:text-zinc-900" onClick={() => handleSort('createdAt')}>
                      <div className="flex items-center gap-1">
                        <span>Created Date</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </div>
                    </th>
                  )}
                  {visibleColumns.customer && <th className="py-3 px-4">Customer Details</th>}
                  {visibleColumns.vehicle && <th className="py-3 px-4">Vehicle & Category</th>}
                  {visibleColumns.dates && (
                    <th className="py-3 px-4 cursor-pointer hover:text-zinc-900" onClick={() => handleSort('startDate')}>
                      <div className="flex items-center gap-1">
                        <span>Rental Dates</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </div>
                    </th>
                  )}
                  {visibleColumns.payment && (
                    <th className="py-3 px-4 cursor-pointer hover:text-zinc-900" onClick={() => handleSort('totalAmount')}>
                      <div className="flex items-center gap-1">
                        <span>Payment Clearance</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </div>
                    </th>
                  )}
                  {visibleColumns.status && <th className="py-3 px-4">Status</th>}
                  {visibleColumns.action && <th className="py-3 px-4 text-right">Actions</th>}
                </tr>
              </thead>

              <tbody className="divide-y divide-zinc-100 font-medium">
                {paginatedBookings.map((b) => {
                  const custName = b.user?.profile
                    ? `${b.user.profile.firstName} ${b.user.profile.lastName}`
                    : b.driverInfo
                    ? `${b.driverInfo.firstName} ${b.driverInfo.lastName}`
                    : b.userId;
                  const custEmail = b.user?.email || b.driverInfo?.email || 'N/A';
                  const custPhone = b.user?.profile?.phoneNumber || b.driverInfo?.phone || 'N/A';
                  const isChecked = selectedIds.includes(b.id);
                  const paymentStatus = b.payment?.paymentStatus || 'PENDING';

                  return (
                    <tr
                      key={b.id}
                      className={`hover:bg-zinc-50/90 transition-colors group ${
                        isChecked ? 'bg-zinc-50/80' : ''
                      }`}
                    >
                      <td className="py-3.5 px-3 text-center">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSelectOne(b.id)}
                          className="rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900 cursor-pointer"
                        />
                      </td>

                      {visibleColumns.ref && (
                        <td className="py-3.5 px-4">
                          <div className="font-mono font-bold text-zinc-900">{b.bookingNumber}</div>
                          <div className="text-[10px] text-zinc-400 font-mono">ID: {b.id}</div>
                        </td>
                      )}

                      {visibleColumns.date && (
                        <td className="py-3.5 px-4 text-zinc-600 font-medium">
                          {new Date(b.createdAt).toLocaleDateString()}
                        </td>
                      )}

                      {visibleColumns.customer && (
                        <td className="py-3.5 px-4">
                          <div className="font-extrabold text-zinc-900">{custName}</div>
                          <div className="text-[10px] text-zinc-500">{custEmail}</div>
                          <div className="text-[10px] text-zinc-400">{custPhone}</div>
                        </td>
                      )}

                      {visibleColumns.vehicle && (
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-zinc-900">{b.vehicle?.title || 'Unassigned'}</div>
                          <div className="text-[10px] text-zinc-500 font-medium">
                            {b.vehicle?.category?.name || 'Luxury Fleet'} • <span className="font-mono font-bold text-zinc-700">{b.vehicle?.licensePlate || 'N/A'}</span>
                          </div>
                        </td>
                      )}

                      {visibleColumns.dates && (
                        <td className="py-3.5 px-4 text-zinc-700">
                          <div className="font-bold text-zinc-900">
                            {new Date(b.startDate).toLocaleDateString()}
                          </div>
                          <div className="text-[10px] text-zinc-400 font-semibold">
                            to {new Date(b.endDate).toLocaleDateString()} ({b.totalDays} Days)
                          </div>
                        </td>
                      )}

                      {visibleColumns.payment && (
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase inline-block ${
                              paymentStatus === 'PAID'
                                ? 'bg-emerald-100 text-emerald-800'
                                : paymentStatus === 'PARTIALLY_PAID'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            ${b.totalAmount} • {paymentStatus}
                          </span>
                        </td>
                      )}

                      {visibleColumns.status && <td className="py-3.5 px-4">{renderStatusBadge(b.status)}</td>}

                      {visibleColumns.action && (
                        <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-1.5">
                          <button
                            onClick={() => {
                              setSelectedBooking(b);
                              setActiveTab('OVERVIEW');
                            }}
                            className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs rounded-xl shadow-2xs transition-all cursor-pointer inline-flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5 text-emerald-400" /> Review
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {sortedBookings.length > 0 && (
          <div className="px-6 py-4 bg-zinc-50/80 border-t border-zinc-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-semibold text-zinc-600">
            <div className="flex items-center gap-2">
              <span>Rows per page:</span>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-white border border-zinc-200 rounded-lg px-2 py-1 font-bold text-zinc-800 focus:outline-none cursor-pointer"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
              <span className="text-zinc-400 ml-2">
                Showing {Math.min((currentPage - 1) * itemsPerPage + 1, sortedBookings.length)} -{' '}
                {Math.min(currentPage * itemsPerPage, sortedBookings.length)} of {sortedBookings.length}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-3 py-1 font-bold text-zinc-900">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 5. Multi-Section Review Drawer Panel */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs flex justify-end z-50 animate-fadeIn">
          <div className="bg-white w-full max-w-4xl h-full shadow-2xl border-l border-zinc-200 flex flex-col overflow-hidden">
            {/* Drawer Header */}
            <div className="p-5 bg-zinc-950 text-white flex items-center justify-between border-b border-zinc-800">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-zinc-800 text-emerald-400 font-mono text-[10px] font-bold uppercase rounded border border-zinc-700">
                    RESERVATION REVIEW
                  </span>
                  <span className="text-xs font-mono text-zinc-400">#{selectedBooking.bookingNumber}</span>
                </div>
                <h2 className="text-xl font-black mt-1 text-white flex items-center gap-2">
                  {selectedBooking.vehicle?.title || 'Luxury Fleet Vehicle'}
                  <span className="text-emerald-400 font-mono text-base">${selectedBooking.totalAmount}</span>
                </h2>
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                className="p-2 text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-800 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tab Bar */}
            <div className="flex border-b border-zinc-200 bg-zinc-50 px-6 gap-6 text-xs font-bold overflow-x-auto">
              {[
                { id: 'OVERVIEW', label: 'Overview & Dates', icon: Calendar },
                { id: 'CUSTOMER', label: 'Customer Profile', icon: UserIcon },
                { id: 'DOCUMENTS', label: 'Document Audits', icon: ShieldCheck, badge: selectedBooking.documents?.verificationStatus },
                { id: 'PAYMENT', label: 'Payment & Clearance', icon: CreditCard },
                { id: 'TIMELINE', label: 'Timeline & Logs', icon: Clock, count: selectedBooking.timeline?.length || 0 },
              ].map((tab) => {
                const IconComp = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`py-3 border-b-2 flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap ${
                      isActive
                        ? 'border-zinc-900 text-zinc-900 font-black'
                        : 'border-transparent text-zinc-500 hover:text-zinc-800'
                    }`}
                  >
                    <IconComp className={`w-4 h-4 ${isActive ? 'text-emerald-600' : 'text-zinc-400'}`} />
                    <span>{tab.label}</span>
                    {tab.badge && (
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase bg-zinc-200 text-zinc-800">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Drawer Body Scroll Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
              {/* TAB 1: OVERVIEW */}
              {activeTab === 'OVERVIEW' && (
                <div className="space-y-6">
                  {/* Booking Details Card */}
                  <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200 space-y-3">
                    <div className="flex justify-between items-center border-b border-zinc-200/80 pb-2">
                      <h3 className="font-black text-zinc-900 text-sm flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-emerald-600" /> Booking Reservation Summary
                      </h3>
                      {renderStatusBadge(selectedBooking.status)}
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <span className="text-zinc-400 text-[10px] uppercase font-bold block">Booking Ref</span>
                        <span className="font-mono font-black text-zinc-900 text-sm">{selectedBooking.bookingNumber}</span>
                      </div>
                      <div>
                        <span className="text-zinc-400 text-[10px] uppercase font-bold block">Created Timestamp</span>
                        <span className="font-bold text-zinc-700">{new Date(selectedBooking.createdAt).toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-zinc-400 text-[10px] uppercase font-bold block">Duration</span>
                        <span className="font-black text-blue-700">{selectedBooking.totalDays} Days</span>
                      </div>
                      <div>
                        <span className="text-zinc-400 text-[10px] uppercase font-bold block">Total Amount</span>
                        <span className="font-black text-emerald-700 text-sm">${selectedBooking.totalAmount}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-zinc-200/60">
                      <div>
                        <span className="text-zinc-400 text-[10px] uppercase font-bold block flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-zinc-500" /> Pickup Location & Date
                        </span>
                        <span className="font-bold text-zinc-900 block">
                          {new Date(selectedBooking.startDate).toLocaleDateString()} @ {selectedBooking.pickupTime || '10:00 AM'}
                        </span>
                        <span className="text-zinc-600 block italic">{selectedBooking.pickupLocation}</span>
                      </div>
                      <div>
                        <span className="text-zinc-400 text-[10px] uppercase font-bold block flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-zinc-500" /> Dropoff Location & Date
                        </span>
                        <span className="font-bold text-zinc-900 block">
                          {new Date(selectedBooking.endDate).toLocaleDateString()} @ {selectedBooking.returnTime || '10:00 AM'}
                        </span>
                        <span className="text-zinc-600 block italic">{selectedBooking.dropoffLocation}</span>
                      </div>
                    </div>
                  </div>

                  {/* Vehicle Card */}
                  <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200 space-y-3">
                    <h3 className="font-black text-zinc-900 text-sm flex items-center gap-1.5 border-b border-zinc-200 pb-2">
                      <Car className="w-4 h-4 text-emerald-600" /> Assigned Fleet Vehicle
                    </h3>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <span className="text-zinc-400 text-[10px] uppercase font-bold block">Vehicle Name</span>
                        <span className="font-black text-zinc-900">{selectedBooking.vehicle?.title || 'Unassigned'}</span>
                      </div>
                      <div>
                        <span className="text-zinc-400 text-[10px] uppercase font-bold block">License Plate</span>
                        <span className="font-mono font-bold text-zinc-800">{selectedBooking.vehicle?.licensePlate || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-zinc-400 text-[10px] uppercase font-bold block">Daily Rate</span>
                        <span className="font-bold text-zinc-900">${selectedBooking.vehicle?.dailyRate || selectedBooking.dailyRate}/day</span>
                      </div>
                      <div>
                        <span className="text-zinc-400 text-[10px] uppercase font-bold block">Category</span>
                        <span className="font-bold text-zinc-800">{selectedBooking.vehicle?.category?.name || 'Executive'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: CUSTOMER */}
              {activeTab === 'CUSTOMER' && (
                <div className="space-y-6">
                  <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200 space-y-4">
                    <h3 className="font-black text-zinc-900 text-sm flex items-center gap-1.5 border-b border-zinc-200 pb-2">
                      <UserIcon className="w-4 h-4 text-emerald-600" /> Driver & Customer Profile
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <span className="text-zinc-400 text-[10px] uppercase font-bold block">Customer Full Name</span>
                        <span className="font-black text-zinc-900">
                          {customerUser?.profile
                            ? `${customerUser.profile.firstName} ${customerUser.profile.lastName}`
                            : selectedBooking.driverInfo
                            ? `${selectedBooking.driverInfo.firstName} ${selectedBooking.driverInfo.lastName}`
                            : selectedBooking.userId}
                        </span>
                      </div>
                      <div>
                        <span className="text-zinc-400 text-[10px] uppercase font-bold block flex items-center gap-1">
                          <Mail className="w-3 h-3" /> Email Address
                        </span>
                        <span className="font-bold text-zinc-800">{customerUser?.email || selectedBooking.driverInfo?.email || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-zinc-400 text-[10px] uppercase font-bold block flex items-center gap-1">
                          <Phone className="w-3 h-3" /> Phone Number
                        </span>
                        <span className="font-bold text-zinc-800">
                          {customerUser?.profile?.phoneNumber || selectedBooking.driverInfo?.phone || 'N/A'}
                        </span>
                      </div>
                    </div>

                    {selectedBooking.driverInfo && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-zinc-200/80">
                        <div>
                          <span className="text-zinc-400 text-[10px] uppercase font-bold block">Driver License #</span>
                          <span className="font-mono font-bold text-zinc-900">{selectedBooking.driverInfo.licenseNumber}</span>
                        </div>
                        <div>
                          <span className="text-zinc-400 text-[10px] uppercase font-bold block">License Expiry</span>
                          <span className="font-bold text-zinc-800">{selectedBooking.driverInfo.licenseExpiry}</span>
                        </div>
                        <div>
                          <span className="text-zinc-400 text-[10px] uppercase font-bold block">Date of Birth</span>
                          <span className="font-bold text-zinc-800">{selectedBooking.driverInfo.dateOfBirth}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: DOCUMENTS REVIEW */}
              {activeTab === 'DOCUMENTS' && (
                <div className="space-y-6">
                  <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200 flex items-center justify-between">
                    <div>
                      <h3 className="font-black text-zinc-900 text-sm">Uploaded Driver Documents Audit</h3>
                      <p className="text-zinc-500 text-[11px] mt-0.5">
                        Inspect identity proofs and issue individual document approval badges before final booking clearance.
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleVerifyDoc('all', 'APPROVED')}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" /> Approve All Docs
                      </button>
                    </div>
                  </div>

                  {/* Document Grid Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { key: 'licenseFront', label: 'Driver License (Front)', url: selectedBooking.documents?.licenseFrontUrl, status: selectedBooking.documents?.licenseFrontStatus },
                      { key: 'licenseBack', label: 'Driver License (Back)', url: selectedBooking.documents?.licenseBackUrl, status: selectedBooking.documents?.licenseBackStatus },
                      { key: 'governmentId', label: 'Government Passport / ID', url: selectedBooking.documents?.governmentIdUrl, status: selectedBooking.documents?.governmentIdStatus },
                      { key: 'selfie', label: 'Verification Selfie with ID', url: selectedBooking.documents?.selfieUrl, status: selectedBooking.documents?.selfieStatus },
                    ].map((doc) => {
                      const docStatus = doc.status || 'PENDING';
                      return (
                        <div key={doc.key} className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-2xs space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="font-extrabold text-zinc-900 text-xs">{doc.label}</span>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                docStatus === 'APPROVED'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : docStatus === 'REJECTED'
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {docStatus}
                            </span>
                          </div>

                          {/* Preview Area */}
                          <div className="relative h-40 bg-zinc-900 rounded-xl overflow-hidden group">
                            <img
                              src={doc.url || 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=600&q=80'}
                              alt={doc.label}
                              className="w-full h-full object-cover transition-transform group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-zinc-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                              <button
                                onClick={() => setZoomedDoc({ title: doc.label, url: doc.url || '' })}
                                className="p-2 bg-white text-zinc-900 rounded-xl hover:bg-zinc-100 cursor-pointer font-bold text-xs flex items-center gap-1 shadow-lg"
                              >
                                <ZoomIn className="w-4 h-4" /> Zoom
                              </button>
                              {doc.url && (
                                <a
                                  href={doc.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-2 bg-zinc-800 text-white rounded-xl hover:bg-zinc-700 cursor-pointer font-bold text-xs flex items-center gap-1"
                                >
                                  <ExternalLink className="w-4 h-4" /> Open
                                </a>
                              )}
                            </div>
                          </div>

                          {/* Per-document Actions */}
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              onClick={() => handleVerifyDoc(doc.key as any, 'APPROVED')}
                              className="flex-1 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs rounded-xl transition-colors cursor-pointer border border-emerald-200 flex items-center justify-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" /> Approve
                            </button>
                            <button
                              onClick={() => handleVerifyDoc(doc.key as any, 'REJECTED')}
                              className="flex-1 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl transition-colors cursor-pointer border border-rose-200 flex items-center justify-center gap-1"
                            >
                              <X className="w-3.5 h-3.5" /> Reject
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 4: PAYMENT */}
              {activeTab === 'PAYMENT' && (
                <div className="space-y-6">
                  <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200 space-y-4">
                    <h3 className="font-black text-zinc-900 text-sm flex items-center gap-1.5 border-b border-zinc-200 pb-2">
                      <CreditCard className="w-4 h-4 text-emerald-600" /> Payment & Financial Clearance
                    </h3>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <span className="text-zinc-400 text-[10px] uppercase font-bold block">Payment Status</span>
                        <span className="font-extrabold text-emerald-700 text-sm uppercase">
                          {selectedBooking.payment?.paymentStatus || 'PENDING'}
                        </span>
                      </div>
                      <div>
                        <span className="text-zinc-400 text-[10px] uppercase font-bold block">Total Rental Fee</span>
                        <span className="font-black text-zinc-900 text-sm">${selectedBooking.totalAmount}</span>
                      </div>
                      <div>
                        <span className="text-zinc-400 text-[10px] uppercase font-bold block">Security Deposit</span>
                        <span className="font-bold text-zinc-800">${(selectedBooking as any).depositAmount || 500}</span>
                      </div>
                      <div>
                        <span className="text-zinc-400 text-[10px] uppercase font-bold block">Payment Method</span>
                        <span className="font-bold text-zinc-800">{selectedBooking.payment?.paymentMethod || 'Credit Card (Stripe)'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: TIMELINE */}
              {activeTab === 'TIMELINE' && (
                <div className="space-y-4">
                  <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200">
                    <h3 className="font-black text-zinc-900 text-sm border-b border-zinc-200 pb-2 mb-4">
                      Reservation Audit Log & Timeline
                    </h3>

                    <div className="space-y-3">
                      {(selectedBooking.timeline || []).map((t, i) => (
                        <div key={i} className="flex gap-3 items-start border-l-2 border-zinc-300 pl-4 py-1">
                          <div className="w-2 h-2 rounded-full bg-zinc-900 mt-1.5 -ml-[21px]"></div>
                          <div>
                            <span className="font-bold text-zinc-900 text-xs">{t.event}</span>
                            <span className="text-[10px] text-zinc-400 block">{new Date(t.timestamp).toLocaleString()}</span>
                            {t.notes && <p className="text-zinc-600 text-xs mt-0.5">{t.notes}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Action Footer */}
            <div className="p-4 bg-zinc-950 text-white border-t border-zinc-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openEditModal(selectedBooking)}
                  className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  Edit Details
                </button>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => setShowRequestDocsModal(true)}
                  className="px-3.5 py-2 bg-purple-900/40 hover:bg-purple-900/60 text-purple-200 border border-purple-700/60 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" /> Request Docs
                </button>
                <button
                  onClick={() => setShowRequestPaymentModal(true)}
                  className="px-3.5 py-2 bg-blue-900/40 hover:bg-blue-900/60 text-blue-200 border border-blue-700/60 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <CreditCard className="w-3.5 h-3.5" /> Request Payment
                </button>
                <button
                  onClick={() => setShowRejectModal(true)}
                  className="px-3.5 py-2 bg-rose-900/40 hover:bg-rose-900/60 text-rose-200 border border-rose-700/60 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <X className="w-3.5 h-3.5" /> Reject
                </button>
                <button
                  onClick={handleApproveBooking}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-md transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" /> Approve Booking
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. Lightbox Zoom Modal for Documents */}
      {zoomedDoc && (
        <div className="fixed inset-0 bg-zinc-950/90 backdrop-blur-md flex items-center justify-center z-50 p-6 animate-fadeIn">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-3xl w-full p-4 space-y-4">
            <div className="flex justify-between items-center text-white border-b border-zinc-800 pb-3">
              <h3 className="font-extrabold text-sm">{zoomedDoc.title}</h3>
              <button onClick={() => setZoomedDoc(null)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="h-96 bg-zinc-950 rounded-xl overflow-hidden flex items-center justify-center">
              <img src={zoomedDoc.url} alt={zoomedDoc.title} className="max-h-full max-w-full object-contain" />
            </div>
            <div className="flex justify-end gap-2">
              <a
                href={zoomedDoc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Open High Res
              </a>
              <button
                onClick={() => setZoomedDoc(null)}
                className="px-4 py-2 bg-white text-zinc-900 font-bold text-xs rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl border border-zinc-200">
            <h3 className="text-lg font-black text-zinc-900">Reject Reservation</h3>
            <p className="text-xs text-zinc-500">Provide a reason for rejection. This will be recorded in the audit log.</p>
            <textarea
              rows={3}
              placeholder="e.g. Expired driver license or failed security verification..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full text-xs p-3 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-900/20"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowRejectModal(false)}
                className="px-4 py-2 bg-zinc-100 text-zinc-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRejectBooking}
                className="px-4 py-2 bg-rose-600 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Request Docs Modal */}
      {showRequestDocsModal && (
        <div className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl border border-zinc-200">
            <h3 className="text-lg font-black text-zinc-900">Request Updated Documents</h3>
            <p className="text-xs text-zinc-500">Specify what documents are needed from the driver.</p>
            <textarea
              rows={3}
              placeholder="e.g. Please re-upload a clear copy of your government ID front image..."
              value={requestDocsNotes}
              onChange={(e) => setRequestDocsNotes(e.target.value)}
              className="w-full text-xs p-3 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-900/20"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowRequestDocsModal(false)}
                className="px-4 py-2 bg-zinc-100 text-zinc-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRequestDocs}
                className="px-4 py-2 bg-purple-600 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
              >
                Send Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Request Payment Modal */}
      {showRequestPaymentModal && (
        <div className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl border border-zinc-200">
            <h3 className="text-lg font-black text-zinc-900">Request Payment Clearance</h3>
            <p className="text-xs text-zinc-500">Send payment instructions and reminder to the customer.</p>
            <textarea
              rows={3}
              placeholder="e.g. Please clear remaining rental balance prior to vehicle handover..."
              value={requestPaymentNotes}
              onChange={(e) => setRequestPaymentNotes(e.target.value)}
              className="w-full text-xs p-3 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-900/20"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowRequestPaymentModal(false)}
                className="px-4 py-2 bg-zinc-100 text-zinc-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRequestPayment}
                className="px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
              >
                Send Reminder
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Reservation Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl border border-zinc-200 text-xs">
            <div className="flex justify-between items-center border-b border-zinc-100 pb-3">
              <h3 className="text-base font-black text-zinc-900">Create Reservation</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-zinc-400 hover:text-zinc-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {actionError && <div className="p-2.5 bg-rose-50 text-rose-700 rounded-xl font-bold">{actionError}</div>}

            <div className="space-y-3">
              <div>
                <label className="font-bold text-zinc-700 block mb-1">Select Customer</label>
                <select
                  value={createCustomerId}
                  onChange={(e) => setCreateCustomerId(e.target.value)}
                  className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded-xl font-medium"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.profile ? `${c.profile.firstName} ${c.profile.lastName}` : c.email} ({c.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-zinc-700 block mb-1">Select Fleet Vehicle</label>
                <select
                  value={createVehicleId}
                  onChange={(e) => setCreateVehicleId(e.target.value)}
                  className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded-xl font-medium"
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
                  <label className="font-bold text-zinc-700 block mb-1">Start Date</label>
                  <input
                    type="date"
                    value={createStartDate}
                    onChange={(e) => setCreateStartDate(e.target.value)}
                    className="w-full p-2 bg-zinc-50 border border-zinc-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-700 block mb-1">End Date</label>
                  <input
                    type="date"
                    value={createEndDate}
                    onChange={(e) => setCreateEndDate(e.target.value)}
                    className="w-full p-2 bg-zinc-50 border border-zinc-200 rounded-xl"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-zinc-100">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 bg-zinc-100 text-zinc-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateBooking}
                className="px-4 py-2 bg-zinc-900 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
              >
                Create Reservation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Reservation Modal */}
      {showEditModal && selectedBooking && (
        <div className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl border border-zinc-200 text-xs">
            <div className="flex justify-between items-center border-b border-zinc-100 pb-3">
              <h3 className="text-base font-black text-zinc-900">Edit Reservation #{selectedBooking.bookingNumber}</h3>
              <button onClick={() => setShowEditModal(false)} className="text-zinc-400 hover:text-zinc-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {actionError && <div className="p-2.5 bg-rose-50 text-rose-700 rounded-xl font-bold">{actionError}</div>}

            <div className="space-y-3">
              <div>
                <label className="font-bold text-zinc-700 block mb-1">Reservation Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as BookingStatus)}
                  className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded-xl font-medium"
                >
                  <option value={BookingStatus.PENDING}>PENDING</option>
                  <option value={BookingStatus.PENDING_DOCUMENTS}>PENDING_DOCUMENTS</option>
                  <option value={BookingStatus.CONFIRMED}>CONFIRMED</option>
                  <option value={BookingStatus.IN_PROGRESS}>IN_PROGRESS</option>
                  <option value={BookingStatus.COMPLETED}>COMPLETED</option>
                  <option value={BookingStatus.CANCELLED}>CANCELLED</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-zinc-700 block mb-1">Pickup Location</label>
                <input
                  type="text"
                  value={editPickup}
                  onChange={(e) => setEditPickup(e.target.value)}
                  className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded-xl font-medium"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-700 block mb-1">Dropoff Location</label>
                <input
                  type="text"
                  value={editDropoff}
                  onChange={(e) => setEditDropoff(e.target.value)}
                  className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded-xl font-medium"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-zinc-100">
              <button
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 bg-zinc-100 text-zinc-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-4 py-2 bg-zinc-900 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
