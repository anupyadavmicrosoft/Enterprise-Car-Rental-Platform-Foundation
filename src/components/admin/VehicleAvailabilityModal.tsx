import React, { useState, useEffect } from 'react';
import { Vehicle, VehicleAvailability, AvailabilityType, VehicleStatus } from '../../types/vehicle';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

interface VehicleAvailabilityModalProps {
  vehicle: Vehicle;
  isOpen: boolean;
  onClose: () => void;
  onRefresh?: () => void;
}

export const VehicleAvailabilityModal: React.FC<VehicleAvailabilityModalProps> = ({
  vehicle,
  isOpen,
  onClose,
  onRefresh,
}) => {
  const [schedules, setSchedules] = useState<VehicleAvailability[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [type, setType] = useState<AvailabilityType>(AvailabilityType.MAINTENANCE);
  const [reason, setReason] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen && vehicle) {
      fetchSchedules();
    }
  }, [isOpen, vehicle]);

  const fetchSchedules = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/vehicles/${vehicle.id}/availability`, {
        headers: { 'x-user-role': 'ADMIN' },
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to load availability schedules');
      }
      setSchedules(json.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch schedule');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      setError('Please select both start and end dates.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`/api/v1/vehicles/${vehicle.id}/availability`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': 'ADMIN',
        },
        body: JSON.stringify({
          startDate,
          endDate,
          type,
          reason,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to schedule availability block');
      }

      setStartDate('');
      setEndDate('');
      setReason('');
      fetchSchedules();
      if (onRefresh) onRefresh();
    } catch (err: any) {
      setError(err.message || 'Schedule block creation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Availability & Maintenance Schedule
            </h3>
            <p className="text-xs text-slate-500">
              {vehicle.title} ({vehicle.licensePlate})
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-lg font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-6">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-medium">
              ⚠️ {error}
            </div>
          )}

          {/* Add New Blockout Form */}
          <form onSubmit={handleCreateBlock} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Schedule Maintenance or Reservation Blockout
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Block Type
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as AvailabilityType)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
                >
                  <option value={AvailabilityType.MAINTENANCE}>Maintenance Service</option>
                  <option value={AvailabilityType.RESERVED}>VIP Reservation</option>
                  <option value={AvailabilityType.UNAVAILABLE}>General Blackout</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Reason / Internal Notes
              </label>
              <input
                type="text"
                placeholder="e.g. Brake pad replacement & oil service"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" size="sm" disabled={isSubmitting}>
                {isSubmitting ? 'Scheduling...' : '➕ Schedule Blockout'}
              </Button>
            </div>
          </form>

          {/* Current Schedules Table */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Active & Scheduled Maintenance Windows
            </h4>

            {isLoading ? (
              <p className="text-xs text-slate-500 py-4 text-center">Loading availability schedule...</p>
            ) : schedules.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center bg-slate-50 rounded-xl border border-slate-100">
                No active or upcoming blackout schedules for this vehicle.
              </p>
            ) : (
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                    <tr>
                      <th className="p-3">Type</th>
                      <th className="p-3">Dates</th>
                      <th className="p-3">Reason</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {schedules.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/50">
                        <td className="p-3 font-semibold text-slate-900">
                          <Badge variant={s.type === AvailabilityType.MAINTENANCE ? 'red' : 'blue'}>
                            {s.type}
                          </Badge>
                        </td>
                        <td className="p-3 text-slate-700 font-mono">
                          {s.startDate} → {s.endDate}
                        </td>
                        <td className="p-3 text-slate-600">
                          {s.reason || '—'}
                        </td>
                        <td className="p-3">
                          <Badge variant="green">{s.status}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};
