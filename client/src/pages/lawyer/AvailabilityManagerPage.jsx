import React, { useState, useEffect } from 'react';
import {
  Clock,
  Calendar as CalendarIcon,
  PlusCircle,
  Trash2,
  AlertCircle,
  CheckCircle,
  Lock,
  Info,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AvailabilityManagerPage = () => {
  const { lawyerProfile } = useAuth();
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form State
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDate = tomorrow.toISOString().slice(0, 10);

  const [date, setDate] = useState(defaultDate);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('11:00');

  const fetchSlots = async () => {
    if (!lawyerProfile?._id) return;
    try {
      setLoading(true);
      const res = await api.get(`/availability/lawyer/${lawyerProfile._id}`);
      if (res.data.success) {
        setSlots(res.data.slots || []);
      }
    } catch (err) {
      console.error('Failed to load slots:', err);
      setError('Could not load existing consultation calendar.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSlots();
  }, [lawyerProfile]);

  const handleCreateSlot = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const res = await api.post('/availability', {
        date,
        startTime,
        endTime,
      });

      if (res.data.success) {
        setSuccess(`Slot for ${date} (${startTime} - ${endTime}) added successfully.`);
        fetchSlots();
      }
    } catch (err) {
      console.error('Failed to create slot:', err);
      setError(err.response?.data?.message || 'Failed to create consultation slot.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSlot = async (slotId, isBooked) => {
    if (isBooked) {
      alert('Cannot delete an already confirmed appointment slot. Please use the consultation cancellation workflow in Appointments.');
      return;
    }

    if (!window.confirm('Remove this unbooked consultation slot from your calendar?')) {
      return;
    }

    try {
      const res = await api.delete(`/availability/${slotId}`);
      if (res.data.success) {
        setSlots((prev) => prev.filter((s) => s._id !== slotId));
      }
    } catch (err) {
      console.error('Failed to delete slot:', err);
      alert(err.response?.data?.message || 'Failed to delete slot.');
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-serif font-bold text-navy-950">
          Consultation Calendar & Availability Slots
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Publish specific date and time windows for client consultations. Once a client books an open slot, it is reserved atomically.
        </p>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center space-x-2">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Add Slot Form */}
      <form onSubmit={handleCreateSlot} className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="text-base font-serif font-bold text-navy-950 flex items-center space-x-2">
          <PlusCircle className="w-4 h-4 text-gold-500" />
          <span>Add New Availability Window</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Consultation Date *
            </label>
            <input
              type="date"
              required
              min={new Date().toISOString().slice(0, 10)}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Start Time (24h) *
            </label>
            <input
              type="time"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              End Time (24h) *
            </label>
            <input
              type="time"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs shadow-sm transition-all disabled:opacity-50"
          >
            <span>{submitting ? 'Publishing...' : 'Publish Consultation Slot'}</span>
          </button>
        </div>
      </form>

      {/* Slots List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-7 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-serif font-bold text-navy-950">
            Published Calendar Slots ({slots.length})
          </h2>
          <div className="flex items-center space-x-3 text-xs">
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span className="text-slate-600">Open for Booking</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
              <span className="text-slate-600">Reserved by Client</span>
            </span>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading calendar slots..." />
        ) : slots.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            You have no upcoming consultation slots published. Use the form above to publish slots for prospective clients.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {slots.map((slot) => {
              const isBooked = slot.isBooked;
              return (
                <div
                  key={slot._id}
                  className={`p-4 rounded-2xl border text-xs flex items-center justify-between transition-all ${
                    isBooked
                      ? 'border-rose-200 bg-rose-50/40 text-rose-950'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="font-bold text-sm text-slate-900 font-serif">{slot.date}</div>
                    <div className="text-slate-600 text-[11px] flex items-center space-x-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{slot.startTime} - {slot.endTime}</span>
                    </div>
                    {isBooked ? (
                      <span className="inline-flex items-center space-x-1 text-[10px] text-rose-700 font-bold bg-rose-100 px-2 py-0.5 rounded-full">
                        <Lock className="w-2.5 h-2.5" />
                        <span>Reserved / Confirmed</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 text-[10px] text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded-full">
                        <span>Available</span>
                      </span>
                    )}
                  </div>

                  {!isBooked ? (
                    <button
                      onClick={() => handleDeleteSlot(slot._id, false)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition-colors"
                      title="Remove unbooked slot"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  ) : (
                    <span
                      className="p-2 text-slate-300 cursor-not-allowed"
                      title="Confirmed appointments cannot be deleted without cancellation"
                    >
                      <Lock className="w-4 h-4" />
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AvailabilityManagerPage;
