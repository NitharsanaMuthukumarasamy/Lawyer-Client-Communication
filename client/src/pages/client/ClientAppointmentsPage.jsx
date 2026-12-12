import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  Video,
  User,
  AlertCircle,
  CheckCircle,
  XCircle,
  RotateCcw,
  ExternalLink,
  MapPin,
  FileText,
  Phone,
} from 'lucide-react';

const WHATSAPP_VIDEO_NUMBER = '919361115086';

const getWhatsAppVideoUrl = (apt) => {
  const msg = encodeURIComponent(
    `Hello, joining JurisLink Video Consultation (${apt.referenceId}) on ${apt.appointmentDate} at ${apt.startTime}.`
  );
  return `https://wa.me/${WHATSAPP_VIDEO_NUMBER}?text=${msg}`;
};
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const ClientAppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  // Cancel Modal State
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelLoading, setCancelLoading] = useState(false);

  // Reschedule Modal State
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [rescheduleLoading, setRescheduleLoading] = useState(false);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const res = await api.get('/appointments/my');
      if (res.data.success) {
        setAppointments(res.data.appointments);
      }
    } catch (err) {
      console.error('Failed to load appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const openCancelModal = (apt) => {
    setCancelTarget(apt);
    setCancelReason('');
    setCancelModalOpen(true);
  };

  const handleConfirmCancel = async (e) => {
    e.preventDefault();
    if (!cancelReason.trim()) {
      alert('Please state a reason for cancelling this appointment.');
      return;
    }

    setCancelLoading(true);
    try {
      const res = await api.patch(`/appointments/${cancelTarget._id}/cancel`, {
        cancellationReason: cancelReason,
      });

      if (res.data.success) {
        setCancelModalOpen(false);
        fetchAppointments();
      }
    } catch (err) {
      console.error('Cancel failed:', err);
      alert(err.response?.data?.message || 'Failed to cancel appointment.');
    } finally {
      setCancelLoading(false);
    }
  };

  const openRescheduleModal = async (apt) => {
    setRescheduleTarget(apt);
    setSelectedSlotId(null);
    setRescheduleModalOpen(true);
    setSlotsLoading(true);

    try {
      const res = await api.get(`/availability/lawyer/${apt.lawyer._id}`);
      if (res.data.success) {
        setAvailableSlots(res.data.slots || []);
      }
    } catch (err) {
      console.error('Failed to load slots:', err);
    } finally {
      setSlotsLoading(false);
    }
  };

  const handleConfirmReschedule = async (e) => {
    e.preventDefault();
    if (!selectedSlotId) {
      alert('Please choose a new consultation slot.');
      return;
    }

    setRescheduleLoading(true);
    try {
      const res = await api.patch(`/appointments/${rescheduleTarget._id}/reschedule`, {
        newSlotId: selectedSlotId,
      });

      if (res.data.success) {
        setRescheduleModalOpen(false);
        fetchAppointments();
      }
    } catch (err) {
      console.error('Reschedule failed:', err);
      alert(err.response?.data?.message || 'Failed to reschedule appointment.');
    } finally {
      setRescheduleLoading(false);
    }
  };

  const filteredAppointments = appointments.filter((a) => {
    if (filter === 'All') return true;
    return a.status.toLowerCase() === filter.toLowerCase();
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-navy-950">
            Consultation Appointments
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Manage your confirmed, upcoming, and past legal consultations with chosen advocates.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0">
          {['All', 'confirmed', 'completed', 'cancelled', 'rescheduled'].map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                filter === st
                  ? 'bg-navy-900 text-white font-semibold'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Retrieving your consultation calendar..." />
      ) : filteredAppointments.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No appointments found"
          description={
            appointments.length === 0
              ? 'You have not booked any consultations yet. Once an advocate accepts your complaint, you can reserve their calendar slots.'
              : 'No appointments match the selected status filter.'
          }
          actionLabel={appointments.length === 0 ? 'View Filed Complaints' : undefined}
          onAction={() => window.location.assign('/client/complaints')}
        />
      ) : (
        <div className="space-y-4">
          {filteredAppointments.map((apt) => {
            const isConfirmed = apt.status === 'confirmed';
            return (
              <div
                key={apt._id}
                className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-slate-300 transition-all"
              >
                <div className="space-y-3 max-w-2xl">
                  <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                    <span className="font-mono text-xs font-bold text-navy-950 bg-slate-100 px-2.5 py-0.5 rounded">
                      {apt.referenceId}
                    </span>
                    <Badge status={apt.status} />
                    <span className="text-[11px] text-slate-400 capitalize">
                      {apt.meetingType.replace('_', ' ')} Consultation
                    </span>
                  </div>

                  {/* Advocate Info */}
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-navy-900 text-gold-400 font-serif font-bold text-sm flex items-center justify-center shrink-0">
                      {apt.lawyer?.user?.name ? apt.lawyer.user.name.replace('Adv. ', '').charAt(0) : 'A'}
                    </div>
                    <div>
                      <h3 className="text-base font-serif font-bold text-slate-900">
                        {apt.lawyer?.user?.name}
                      </h3>
                      <div className="text-xs text-slate-500">
                        {apt.lawyer?.specialization} | Bar: {apt.lawyer?.barRegistrationNumber}
                      </div>
                    </div>
                  </div>

                  {/* Related Case */}
                  {apt.complaint && (
                    <div className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex items-center space-x-2">
                      <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="text-slate-500">Matter:</span>
                      <strong className="text-slate-900 font-medium truncate">{apt.complaint.title}</strong>
                      <span className="font-mono text-[10px] text-slate-400">({apt.complaint.referenceId})</span>
                    </div>
                  )}

                  {/* Date & Time */}
                  <div className="flex items-center space-x-4 text-xs text-slate-600">
                    <div className="flex items-center space-x-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <strong className="text-slate-900">{apt.appointmentDate}</strong>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <strong className="text-slate-900">{apt.startTime} - {apt.endTime}</strong>
                    </div>
                  </div>

                  {apt.cancellationReason && (
                    <div className="text-xs text-rose-700 bg-rose-50 p-2 rounded-lg border border-rose-200">
                      <strong>Cancellation Reason:</strong> {apt.cancellationReason}
                    </div>
                  )}
                </div>

                {/* Actions / Meeting Link */}
                <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end gap-2 pt-4 md:pt-0 border-t md:border-t-0 border-slate-100 shrink-0">
                  {isConfirmed && apt.meetingType === 'video' && (
                    <a
                      href={getWhatsAppVideoUrl(apt)}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm flex items-center justify-center space-x-2 transition-all"
                    >
                      <Video className="w-4 h-4 text-white" />
                      <span>WhatsApp Video Call</span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                    </a>
                  )}

                  {isConfirmed && apt.meetingType === 'phone' && (
                    <a
                      href="tel:+919361115086"
                      className="px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs shadow-sm flex items-center justify-center space-x-2 transition-all"
                    >
                      <Phone className="w-4 h-4 text-gold-400" />
                      <span>Call 9361115086</span>
                    </a>
                  )}

                  {isConfirmed && apt.meetingType === 'in_person' && apt.meetingLink && (
                    <div className="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-medium flex items-center space-x-1.5">
                      <MapPin className="w-3.5 h-3.5 text-navy-800 shrink-0" />
                      <span>{apt.meetingLink}</span>
                    </div>
                  )}

                  {isConfirmed && (
                    <div className="flex items-center space-x-2 mt-1">
                      <button
                        onClick={() => openRescheduleModal(apt)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-medium flex items-center space-x-1"
                      >
                        <RotateCcw className="w-3 h-3 text-slate-500" />
                        <span>Reschedule</span>
                      </button>
                      <button
                        onClick={() => openCancelModal(apt)}
                        className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-medium flex items-center space-x-1"
                      >
                        <XCircle className="w-3 h-3" />
                        <span>Cancel</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Appointment Modal */}
      <Modal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Cancel Consultation Appointment"
      >
        <form onSubmit={handleConfirmCancel} className="space-y-4">
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 leading-relaxed">
            Cancelling this appointment will release the advocate's slot on {cancelTarget?.appointmentDate} at {cancelTarget?.startTime} so other clients can schedule it.
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Cancellation Reason *
            </label>
            <textarea
              rows="3"
              required
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="e.g. Settlement reached out of court, or unavoidable scheduling conflict..."
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
            ></textarea>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={() => setCancelModalOpen(false)}
              className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-800"
            >
              Keep Appointment
            </button>
            <button
              type="submit"
              disabled={cancelLoading}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50"
            >
              {cancelLoading ? 'Cancelling...' : 'Confirm Cancellation'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Reschedule Appointment Modal */}
      <Modal
        isOpen={rescheduleModalOpen}
        onClose={() => setRescheduleModalOpen(false)}
        title="Reschedule Consultation"
      >
        <form onSubmit={handleConfirmReschedule} className="space-y-4">
          <p className="text-xs text-slate-600">
            Select a new available date and time slot with Adv. {rescheduleTarget?.lawyer?.user?.name}. Your current slot will be released automatically.
          </p>

          {slotsLoading ? (
            <div className="py-6 text-center text-xs text-slate-500">Loading open calendar slots...</div>
          ) : availableSlots.length === 0 ? (
            <div className="p-4 rounded-xl bg-slate-50 text-center text-xs text-slate-500 border border-slate-200">
              No alternate consultation slots currently published by this advocate.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1">
              {availableSlots.map((slot) => (
                <label
                  key={slot._id}
                  className={`p-2.5 rounded-xl border cursor-pointer text-xs flex flex-col justify-between ${
                    selectedSlotId === slot._id
                      ? 'border-navy-900 bg-navy-50/80 ring-2 ring-navy-900 font-bold'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="rescheduleSlot"
                    value={slot._id}
                    checked={selectedSlotId === slot._id}
                    onChange={() => setSelectedSlotId(slot._id)}
                    className="sr-only"
                  />
                  <div className="text-slate-900 font-semibold">{slot.date}</div>
                  <div className="text-slate-500 text-[11px] mt-0.5">{slot.startTime} - {slot.endTime}</div>
                </label>
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={() => setRescheduleModalOpen(false)}
              className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={rescheduleLoading || !selectedSlotId}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-navy-900 text-white hover:bg-navy-800 disabled:opacity-50"
            >
              {rescheduleLoading ? 'Rescheduling...' : 'Confirm Reschedule'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ClientAppointmentsPage;
