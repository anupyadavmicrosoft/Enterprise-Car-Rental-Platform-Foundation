import React, { useState, useEffect } from 'react';
import { VehicleExtended } from '../../data/mockVehicles';
import { useAuth } from '../../hooks/useAuth';
import { bookingService } from '../../services/booking.service';
import { DriverInfo, DriverDocuments, Booking } from '../../types/booking';
import { CheckCircle, ShieldCheck, Calendar, Clock, MapPin, CreditCard, Upload, AlertCircle, Car, ArrowRight, User as UserIcon, FileText, ChevronRight } from 'lucide-react';

export interface CustomerBookingModalProps {
  vehicle: VehicleExtended;
  isOpen: boolean;
  onClose: () => void;
  onBookingCreated?: (booking: Booking) => void;
  initialStartDate?: string;
  initialEndDate?: string;
}

export const CustomerBookingModal: React.FC<CustomerBookingModalProps> = ({
  vehicle,
  isOpen,
  onClose,
  onBookingCreated,
  initialStartDate = '2026-08-15',
  initialEndDate = '2026-08-18',
}) => {
  const { user } = useAuth();
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Step 1: Dates & Locations
  const [startDate, setStartDate] = useState(initialStartDate);
  const [endDate, setEndDate] = useState(initialEndDate);
  const [pickupTime, setPickupTime] = useState('10:00 AM');
  const [returnTime, setReturnTime] = useState('10:00 AM');
  const [pickupLocation, setPickupLocation] = useState('JFK International Airport - VIP Terminal');
  const [dropoffLocation, setDropoffLocation] = useState('JFK International Airport - VIP Terminal');
  const [specialInstructions, setSpecialInstructions] = useState('');

  // Availability & Pricing State
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [availabilityError, setAvailabilityError] = useState('');
  const [pricing, setPricing] = useState<{ dailyRate: number; totalDays: number; subTotal: number; taxAmount: number; totalAmount: number } | null>(null);

  // Step 2: Driver Details
  const [driverInfo, setDriverInfo] = useState<DriverInfo>({
    firstName: user?.profile?.firstName || 'Alexander',
    lastName: user?.profile?.lastName || 'Wright',
    dateOfBirth: '1990-05-15',
    phone: user?.profile?.phoneNumber || '+1 (555) 019-2834',
    email: user?.email || 'alexander.wright@luxury-client.com',
    licenseNumber: 'DL-NY-9823145',
    licenseExpiry: '2028-11-30',
    issuingCountry: 'United States (NY)',
    address: '740 Park Avenue, Apt 14B, New York, NY 10021',
    emergencyContactName: 'Eleanor Wright',
    emergencyContactPhone: '+1 (555) 998-1122',
  });

  // Step 3: Driver Documents
  const [documents, setDocuments] = useState<DriverDocuments>({
    licenseFrontUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80',
    licenseBackUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80',
    governmentIdUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80',
    passportUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80',
    selfieUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    vehicleInsuranceAccepted: true,
    termsAccepted: true,
    verificationStatus: 'PENDING',
  });

  // Step 4: Payment
  const [paymentMode, setPaymentMode] = useState<'FULL' | 'PARTIAL' | 'NO_ADVANCE'>('FULL');
  const [paymentMethod, setPaymentMethod] = useState<'CREDIT_CARD' | 'DEBIT_CARD' | 'BANK_TRANSFER' | 'CRYPTO' | 'APPLE_PAY'>('CREDIT_CARD');
  const [cardName, setCardName] = useState('Alexander Wright');
  const [cardNumber, setCardNumber] = useState('•••• •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('888');

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdBooking, setCreatedBooking] = useState<Booking | null>(null);

  // Recalculate pricing on date changes
  useEffect(() => {
    async function updatePrice() {
      try {
        const p = await bookingService.calculatePricing(vehicle.id, startDate, endDate);
        setPricing(p);
        setAvailabilityError('');
      } catch (err: any) {
        setAvailabilityError(err.message || 'Invalid dates');
      }
    }
    updatePrice();
  }, [vehicle.id, startDate, endDate]);

  if (!isOpen) return null;

  const handleStep1Next = async () => {
    setAvailabilityError('');
    setIsCheckingAvailability(true);
    try {
      const p = await bookingService.calculatePricing(vehicle.id, startDate, endDate);
      setPricing(p);
      setStep(2);
    } catch (err: any) {
      setAvailabilityError(err.message || 'Selected vehicle is unavailable for these dates');
    } finally {
      setIsCheckingAvailability(false);
    }
  };

  const handleStep2Next = () => {
    if (!driverInfo.firstName || !driverInfo.lastName || !driverInfo.licenseNumber) {
      alert('Please fill in all required driver details.');
      return;
    }
    setStep(3);
  };

  const handleStep3Next = () => {
    if (!documents.termsAccepted || !documents.vehicleInsuranceAccepted) {
      alert('Please accept the Insurance and Terms & Conditions to proceed.');
      return;
    }
    setStep(4);
  };

  const handleSubmitBooking = async () => {
    if (!user?.id) {
      alert('Please log in to complete reservation.');
      return;
    }
    setIsSubmitting(true);
    setAvailabilityError('');
    try {
      const b = await bookingService.createBooking(user.id, {
        vehicleId: vehicle.id,
        startDate,
        endDate,
        pickupTime,
        returnTime,
        pickupLocation,
        dropoffLocation,
        notes: specialInstructions,
        driverInfo,
        documents,
        paymentMode,
        paymentMethod,
        advanceAmount: paymentMode === 'PARTIAL' && pricing ? Math.round(pricing.totalAmount * 0.3) : undefined,
      });

      setCreatedBooking(b);
      setStep(5);
      if (onBookingCreated) onBookingCreated(b);
    } catch (err: any) {
      setAvailabilityError(err.message || 'Failed to submit booking reservation.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-200 my-auto flex flex-col max-h-[90vh]">
        {/* Top Header */}
        <div className="bg-slate-900 text-white p-5 sm:p-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-600 rounded-2xl text-white">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-blue-400">
                VIP Reservation Checkout
              </span>
              <h2 className="text-lg font-black tracking-tight">{vehicle.title}</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center font-bold transition-all cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Stepper Bar */}
        {step <= 4 && (
          <div className="bg-slate-50 border-b border-slate-200 px-6 py-3 flex items-center justify-between text-xs font-bold text-slate-500 overflow-x-auto">
            <div className={`flex items-center gap-2 ${step >= 1 ? 'text-blue-600 font-extrabold' : ''}`}>
              <span className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-black ${step >= 1 ? 'bg-blue-600 text-white' : 'bg-slate-200'}`}>1</span>
              <span>Vehicle & Dates</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-300" />
            <div className={`flex items-center gap-2 ${step >= 2 ? 'text-blue-600 font-extrabold' : ''}`}>
              <span className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-black ${step >= 2 ? 'bg-blue-600 text-white' : 'bg-slate-200'}`}>2</span>
              <span>Driver Info</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-300" />
            <div className={`flex items-center gap-2 ${step >= 3 ? 'text-blue-600 font-extrabold' : ''}`}>
              <span className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-black ${step >= 3 ? 'bg-blue-600 text-white' : 'bg-slate-200'}`}>3</span>
              <span>Documents</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-300" />
            <div className={`flex items-center gap-2 ${step >= 4 ? 'text-blue-600 font-extrabold' : ''}`}>
              <span className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-black ${step >= 4 ? 'bg-blue-600 text-white' : 'bg-slate-200'}`}>4</span>
              <span>Payment</span>
            </div>
          </div>
        )}

        {/* Main Form Content Container */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {availabilityError && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-3 text-rose-700 text-xs font-bold">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
              <span>{availabilityError}</span>
            </div>
          )}

          {/* STEP 1: Dates, Times, Locations, Pricing */}
          {step === 1 && (
            <div className="space-y-6">
              {/* Vehicle Preview Card */}
              <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                <img
                  src={vehicle.imageUrls[0] || 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=800&q=80'}
                  alt={vehicle.title}
                  className="w-full sm:w-36 h-24 object-cover rounded-xl shadow-sm"
                />
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-700 font-black text-[10px] rounded uppercase">
                      {vehicle.brand}
                    </span>
                    <span className="text-xs text-slate-500 font-bold">• {vehicle.year}</span>
                  </div>
                  <h3 className="font-black text-slate-900 text-base">{vehicle.title}</h3>
                  <div className="text-xs text-slate-600 font-bold flex items-center gap-3 pt-1">
                    <span>⚡ {vehicle.horsepower} HP</span>
                    <span>•</span>
                    <span>🏁 {vehicle.acceleration || '0-60mph 3.2s'}</span>
                    <span>•</span>
                    <span className="text-blue-600 font-black">${vehicle.dailyRate}/day</span>
                  </div>
                </div>
              </div>

              {/* Date & Time Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-blue-600" /> Pickup Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-blue-600" /> Return Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-600" /> Pickup Time
                  </label>
                  <select
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800"
                  >
                    <option value="08:00 AM">08:00 AM (Early Pickup)</option>
                    <option value="10:00 AM">10:00 AM (Standard)</option>
                    <option value="02:00 PM">02:00 PM (Afternoon)</option>
                    <option value="06:00 PM">06:00 PM (Evening Concierge)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-600" /> Return Time
                  </label>
                  <select
                    value={returnTime}
                    onChange={(e) => setReturnTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800"
                  >
                    <option value="08:00 AM">08:00 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="06:00 PM">06:00 PM</option>
                  </select>
                </div>
              </div>

              {/* Locations */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-blue-600" /> Pickup Location
                  </label>
                  <input
                    type="text"
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-800"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-blue-600" /> Dropoff Location
                  </label>
                  <input
                    type="text"
                    value={dropoffLocation}
                    onChange={(e) => setDropoffLocation(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-800"
                  />
                </div>
              </div>

              {/* Special Instructions */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Special Requests / Concierge Notes
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Airport flight number, child seat requirement, special delivery instructions..."
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:outline-none"
                />
              </div>

              {/* Price Calculation Summary Box */}
              {pricing && (
                <div className="bg-blue-50/60 border border-blue-200/80 rounded-2xl p-4 space-y-2">
                  <div className="flex justify-between text-xs text-slate-600">
                    <span>${pricing.dailyRate} x {pricing.totalDays} Days</span>
                    <span className="font-bold text-slate-800">${pricing.subTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-600">
                    <span>Sales Tax & VIP Concierge Fee (9%)</span>
                    <span className="font-bold text-slate-800">${pricing.taxAmount.toLocaleString()}</span>
                  </div>
                  <div className="border-t border-blue-200 pt-2 flex justify-between items-center">
                    <span className="text-xs font-black text-slate-900 uppercase tracking-wider">Estimated Total</span>
                    <span className="text-lg font-black text-blue-700">${pricing.totalAmount.toLocaleString()}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: Driver Info */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <UserIcon className="w-4 h-4 text-blue-600" />
                <h3 className="font-black text-slate-900 text-sm">Primary Authorized Driver Profile</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">First Name</label>
                  <input
                    type="text"
                    value={driverInfo.firstName}
                    onChange={(e) => setDriverInfo({ ...driverInfo, firstName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Last Name</label>
                  <input
                    type="text"
                    value={driverInfo.lastName}
                    onChange={(e) => setDriverInfo({ ...driverInfo, lastName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={driverInfo.dateOfBirth}
                    onChange={(e) => setDriverInfo({ ...driverInfo, dateOfBirth: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Mobile Phone</label>
                  <input
                    type="text"
                    value={driverInfo.phone}
                    onChange={(e) => setDriverInfo({ ...driverInfo, phone: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Email Address</label>
                  <input
                    type="email"
                    value={driverInfo.email}
                    onChange={(e) => setDriverInfo({ ...driverInfo, email: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Driving License Number</label>
                  <input
                    type="text"
                    value={driverInfo.licenseNumber}
                    onChange={(e) => setDriverInfo({ ...driverInfo, licenseNumber: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-black text-slate-900"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">License Expiry Date</label>
                  <input
                    type="date"
                    value={driverInfo.licenseExpiry}
                    onChange={(e) => setDriverInfo({ ...driverInfo, licenseExpiry: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Issuing State/Country</label>
                  <input
                    type="text"
                    value={driverInfo.issuingCountry}
                    onChange={(e) => setDriverInfo({ ...driverInfo, issuingCountry: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Permanent Residential Address</label>
                <input
                  type="text"
                  value={driverInfo.address}
                  onChange={(e) => setDriverInfo({ ...driverInfo, address: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Emergency Contact Name</label>
                  <input
                    type="text"
                    value={driverInfo.emergencyContactName}
                    onChange={(e) => setDriverInfo({ ...driverInfo, emergencyContactName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Emergency Phone</label>
                  <input
                    type="text"
                    value={driverInfo.emergencyContactPhone}
                    onChange={(e) => setDriverInfo({ ...driverInfo, emergencyContactPhone: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Driver Documents */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <FileText className="w-4 h-4 text-blue-600" />
                <h3 className="font-black text-slate-900 text-sm">Identity & Driver License Upload</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-center space-y-2">
                  <span className="text-[10px] font-black uppercase text-slate-500 block">Driving License (Front)</span>
                  <img src={documents.licenseFrontUrl} alt="License Front" className="w-full h-24 object-cover rounded-xl border border-slate-200 shadow-xs" />
                  <button className="px-3 py-1 bg-white border border-slate-300 rounded-lg text-[10px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer">
                    📷 Change Document
                  </button>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-center space-y-2">
                  <span className="text-[10px] font-black uppercase text-slate-500 block">Driving License (Back)</span>
                  <img src={documents.licenseBackUrl} alt="License Back" className="w-full h-24 object-cover rounded-xl border border-slate-200 shadow-xs" />
                  <button className="px-3 py-1 bg-white border border-slate-300 rounded-lg text-[10px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer">
                    📷 Change Document
                  </button>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-center space-y-2">
                  <span className="text-[10px] font-black uppercase text-slate-500 block">Government ID / Passport</span>
                  <img src={documents.governmentIdUrl} alt="Govt ID" className="w-full h-24 object-cover rounded-xl border border-slate-200 shadow-xs" />
                  <button className="px-3 py-1 bg-white border border-slate-300 rounded-lg text-[10px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer">
                    📷 Change Document
                  </button>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-center space-y-2">
                  <span className="text-[10px] font-black uppercase text-slate-500 block">Verification Selfie with License</span>
                  <img src={documents.selfieUrl} alt="Selfie" className="w-full h-24 object-cover rounded-xl border border-slate-200 shadow-xs" />
                  <button className="px-3 py-1 bg-white border border-slate-300 rounded-lg text-[10px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer">
                    📷 Change Document
                  </button>
                </div>
              </div>

              {/* Checkboxes */}
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={documents.vehicleInsuranceAccepted}
                    onChange={(e) => setDocuments({ ...documents, vehicleInsuranceAccepted: e.target.checked })}
                    className="mt-0.5 rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-xs text-slate-700 font-medium">
                    I confirm that I carry valid auto insurance or accept Enterprise Comprehensive Luxury Insurance coverage ($2,500 deductible).
                  </span>
                </label>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={documents.termsAccepted}
                    onChange={(e) => setDocuments({ ...documents, termsAccepted: e.target.checked })}
                    className="mt-0.5 rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-xs text-slate-700 font-medium">
                    I agree to the Enterprise Master Rental Terms, Security Deposit Hold, and Mileage Policies.
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* STEP 4: Payment */}
          {step === 4 && (
            <div className="space-y-5">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <CreditCard className="w-4 h-4 text-blue-600" />
                <h3 className="font-black text-slate-900 text-sm">Payment & Reservation Mode</h3>
              </div>

              {/* Payment Mode Selection */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-2">Select Payment Option</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMode('FULL')}
                    className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all ${
                      paymentMode === 'FULL'
                        ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-600/20'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className="font-black text-xs text-slate-900 block">Full Prepayment</span>
                    <span className="text-[10px] text-slate-500 block mt-0.5">Pay 100% now. VIP Express Handover.</span>
                    <span className="text-sm font-black text-blue-700 block mt-2">
                      ${pricing?.totalAmount.toLocaleString()}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMode('PARTIAL')}
                    className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all ${
                      paymentMode === 'PARTIAL'
                        ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-600/20'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className="font-black text-xs text-slate-900 block">30% Hold Deposit</span>
                    <span className="text-[10px] text-slate-500 block mt-0.5">Pay $ Math.round(pricing * 0.3) now.</span>
                    <span className="text-sm font-black text-blue-700 block mt-2">
                      ${pricing ? Math.round(pricing.totalAmount * 0.3).toLocaleString() : 0}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMode('NO_ADVANCE')}
                    className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all ${
                      paymentMode === 'NO_ADVANCE'
                        ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-600/20'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className="font-black text-xs text-slate-900 block">Pay Upon Delivery</span>
                    <span className="text-[10px] text-slate-500 block mt-0.5">Pay at concierge pickup desk.</span>
                    <span className="text-sm font-black text-emerald-600 block mt-2">$0 Today</span>
                  </button>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-2">Payment Gateway / Card Type</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'CREDIT_CARD', label: '💳 Credit Card' },
                    { id: 'APPLE_PAY', label: '🍎 Apple Pay' },
                    { id: 'BANK_TRANSFER', label: '🏦 Wire Transfer' },
                    { id: 'CRYPTO', label: '₿ Crypto / Web3' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id as any)}
                      className={`px-3 py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                        paymentMethod === m.id ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Card Inputs */}
              {paymentMethod === 'CREDIT_CARD' && paymentMode !== 'NO_ADVANCE' && (
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-500 block mb-1">Cardholder Name</label>
                    <input
                      type="text"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="text-[10px] font-black uppercase text-slate-500 block mb-1">Card Number</label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-black text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black uppercase text-slate-500 block mb-1">Expiry & CVC</label>
                      <input
                        type="text"
                        value={`${cardExpiry} / ${cardCvc}`}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 5: Success Confirmation Screen */}
          {step === 5 && createdBooking && (
            <div className="text-center py-6 space-y-5">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-lg">
                <CheckCircle className="w-10 h-10" />
              </div>

              <div>
                <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-black rounded-full border border-emerald-200 uppercase tracking-wider">
                  Reservation Created Successfully
                </span>
                <h3 className="text-2xl font-black text-slate-900 mt-2">
                  Booking #{createdBooking.bookingNumber}
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                  Your reservation request for {createdBooking.vehicle?.title || 'the vehicle'} has been processed and forwarded to our executive operations desk.
                </p>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 max-w-md mx-auto text-left space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Rental Dates:</span>
                  <span className="font-extrabold text-slate-900">
                    {new Date(createdBooking.startDate).toLocaleDateString()} – {new Date(createdBooking.endDate).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Pickup Location:</span>
                  <span className="font-extrabold text-slate-900 truncate max-w-[200px]">{createdBooking.pickupLocation}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Total Tariff:</span>
                  <span className="font-black text-blue-700">${createdBooking.totalAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Current Status:</span>
                  <span className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded font-black text-[10px]">
                    {createdBooking.status}
                  </span>
                </div>
              </div>

              <div className="pt-2 flex justify-center gap-3">
                <button
                  onClick={onClose}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs rounded-2xl shadow-lg cursor-pointer"
                >
                  Done & Close
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {step <= 4 && (
          <div className="p-4 sm:p-6 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
            {step > 1 ? (
              <button
                onClick={() => setStep((step - 1) as any)}
                className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                ← Back
              </button>
            ) : (
              <span className="text-xs font-bold text-slate-400">Step 1 of 4</span>
            )}

            {step === 1 && (
              <button
                onClick={handleStep1Next}
                disabled={isCheckingAvailability}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
              >
                {isCheckingAvailability ? 'Checking Fleet Availability...' : 'Continue to Driver Details →'}
              </button>
            )}

            {step === 2 && (
              <button
                onClick={handleStep2Next}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
              >
                Continue to Document Uploads →
              </button>
            )}

            {step === 3 && (
              <button
                onClick={handleStep3Next}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
              >
                Continue to Payment →
              </button>
            )}

            {step === 4 && (
              <button
                onClick={handleSubmitBooking}
                disabled={isSubmitting}
                className="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer"
              >
                {isSubmitting ? 'Confirming Reservation...' : 'Complete & Confirm Booking 🔒'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
