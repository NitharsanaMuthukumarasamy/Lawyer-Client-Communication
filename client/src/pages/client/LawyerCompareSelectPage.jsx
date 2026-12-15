import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Bot,
  ShieldCheck,
  CheckCircle,
  XCircle,
  Calendar,
  Clock,
  MapPin,
  Briefcase,
  AlertCircle,
  ArrowRight,
  Info,
  Check,
  Video,
  ExternalLink,
} from 'lucide-react';
import api from '../../services/api';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const LawyerCompareSelectPage = () => {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [lawyers, setLawyers] = useState([]);
  const [selectedLawyerId, setSelectedLawyerId] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  // Booking Modal States
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingLawyer, setBookingLawyer] = useState(null);
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [meetingType, setMeetingType] = useState('video');
  const [notes, setNotes] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [confirmedAppointment, setConfirmedAppointment] = useState(null);
  const [bookingError, setBookingError] = useState('');

  const navigate = useNavigate();

  const fetchComplaintAndLawyers = async () => {
    try {
      setLoading(true);
      const [compRes, lawyersRes] = await Promise.all([
        api.get(`/complaints/${id}`),
        api.get(`/complaints/${id}/lawyers`),
      ]);

      if (compRes.data.success) {
        setComplaint(compRes.data.complaint);
      }
      if (lawyersRes.data.success) {
        setLawyers(lawyersRes.data.lawyers);
        setSelectedLawyerId(lawyersRes.data.selectedLawyerId);
      }

      // Automatically trigger AI comparison if accepted lawyers exist
      if (lawyersRes.data.lawyers && lawyersRes.data.lawyers.length > 0) {
        runAIComparison();
      }
    } catch (err) {
      console.error('Failed to load comparison data:', err);
      setError(err.response?.data?.message || 'Failed to load case data.');
    } finally {
      setLoading(false);
    }
  };

  const runAIComparison = async () => {
    setComparing(true);
    try {
      const res = await api.post('/ai/compare-lawyers', { complaintId: id });
      if (res.data.success) {
        setComparison(res.data);
      }
    } catch (err) {
      console.error('Failed to run AI comparison:', err);
    } finally {
      setComparing(false);
    }
  };

  useEffect(() => {
    fetchComplaintAndLawyers();
  }, [id]);

  const handleSelectLawyer = async (lawyer) => {
    if (!window.confirm(`Confirm selection of Adv. ${lawyer.user?.name} as your legal representative for this case?`)) {
      return;
    }

    setActionLoading(true);
    try {
      const res = await api.post(`/complaints/${id}/select-lawyer`, {
        lawyerId: lawyer._id,
      });

      if (res.data.success) {
        setSelectedLawyerId(lawyer._id);
        // Automatically open booking modal for the selected lawyer
        openBookingModal(lawyer);
      }
    } catch (err) {
      console.error('Selection failed:', err);
      alert(err.response?.data?.message || 'Failed to select lawyer.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectLawyer = async (lawyerId) => {
    const reason = window.prompt('Please provide a reason for declining this advocate proposal (optional):');
    if (reason === null) return; // user cancelled prompt

    setActionLoading(true);
    try {
      const res = await api.post(`/complaints/${id}/reject-lawyer`, {
        lawyerId,
        rejectionReason: reason,
      });

      if (res.data.success) {
        // Refresh lawyer list
        fetchComplaintAndLawyers();
      }
    } catch (err) {
      console.error('Rejection failed:', err);
      alert(err.response?.data?.message || 'Failed to decline proposal.');
    } finally {
      setActionLoading(false);
    }
  };

  const openBookingModal = async (lawyer) => {
    setBookingLawyer(lawyer);
    setBookingModalOpen(true);
    setBookingSuccess(false);
    setConfirmedAppointment(null);
    setBookingError('');
    setSelectedSlotId(null);
    setSlotsLoading(true);

    try {
      const res = await api.get(`/availability/lawyer/${lawyer._id}`);
      if (res.data.success) {
        setSlots(res.data.slots || []);
      }
    } catch (err) {
      console.error('Failed to load slots:', err);
      setBookingError('Could not load consultation calendar.');
    } finally {
      setSlotsLoading(false);
    }
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!selectedSlotId) {
      setBookingError('Please select a consultation date and time slot.');
      return;
    }

    setActionLoading(true);
    setBookingError('');

    try {
      const res = await api.post('/appointments', {
        complaintId: id,
        lawyerId: bookingLawyer._id,
        slotId: selectedSlotId,
        meetingType,
        notes,
      });

      if (res.data.success) {
        setConfirmedAppointment(res.data.appointment);
        setBookingSuccess(true);
      }
    } catch (err) {
      console.error('Booking failed:', err);
      setBookingError(
        err.response?.data?.message ||
        'Could not reserve this slot. It may have just been claimed by another client.'
      );
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Retrieving advocate proposals & AI comparison metrics..." />;
  }

  if (error || !complaint) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-slate-200">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
        <h3 className="text-base font-bold text-slate-900">Unable to Load Proposals</h3>
        <p className="text-xs text-slate-500 mt-1">{error}</p>
        <Link
          to="/client/complaints"
          className="mt-4 inline-block px-4 py-2 text-xs font-semibold rounded-lg bg-navy-900 text-white"
        >
          Return to My Complaints
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Banner with Case Info */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 text-xs text-slate-500 mb-1">
            <span className="font-mono font-bold text-navy-950 bg-slate-100 px-2 py-0.5 rounded">
              {complaint.referenceId}
            </span>
            <span>&bull;</span>
            <span className="font-semibold text-gold-700">{complaint.legalCategory}</span>
            <span>&bull;</span>
            <span>{complaint.city}, {complaint.state}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-serif font-bold text-navy-950">
            Compare Advocates for: "{complaint.title}"
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            <strong>{lawyers.length} advocate(s)</strong> have evaluated your factual statement and accepted this matter.
          </p>
        </div>

        <Link
          to={`/client/complaints/${complaint._id}`}
          className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors shrink-0"
        >
          &larr; Back to Case Details
        </Link>
      </div>

      {lawyers.length === 0 ? (
        <div className="bg-white p-10 rounded-3xl border border-slate-200 text-center space-y-3">
          <Clock className="w-10 h-10 text-amber-500 mx-auto" />
          <h3 className="text-base font-serif font-bold text-slate-900">No Accepted Proposals Yet</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            Your complaint has been dispatched to verified specialists in {complaint.legalCategory}. Once advocates review your brief and accept, the AI comparison engine will activate automatically.
          </p>
        </div>
      ) : (
        <>
          {/* AI Comparison Analysis Box */}
          <div className="bg-navy-950 text-white rounded-3xl p-6 sm:p-8 border border-navy-800 shadow-xl relative overflow-hidden">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-navy-800 pb-4 mb-6">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 rounded-xl bg-gold-500/20 text-gold-400 border border-gold-500/30">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-serif font-bold text-white flex items-center space-x-2">
                    <span>AI Advocate Comparison & Shortlist</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 font-sans font-semibold">
                      DB Grounded
                    </span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Engineered without hallucinations — strictly compares verified Bar Council attributes, trial experience, and jurisdiction.
                  </p>
                </div>
              </div>

              {comparison && (
                <div className="text-[11px] px-3 py-1.5 rounded-xl bg-navy-900 border border-navy-800 text-gold-300 font-mono">
                  {comparison.isDemoMode ? '⚙️ Demo Simulation Mode' : `⚡ ${comparison.source}`}
                </div>
              )}
            </div>

            {comparing ? (
              <div className="py-8 text-center text-xs text-slate-400">
                <div className="w-6 h-6 border-2 border-gold-400 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                Analyzing candidate credentials against case requirements...
              </div>
            ) : comparison ? (
              <div className="text-xs text-slate-300 leading-relaxed space-y-4">
                <div className="prose prose-invert max-w-none text-xs leading-relaxed whitespace-pre-line font-light">
                  {comparison.analysis}
                </div>
              </div>
            ) : (
              <button
                onClick={runAIComparison}
                className="px-4 py-2 text-xs font-bold rounded-lg bg-gold-500 text-navy-950 hover:bg-gold-400"
              >
                Run AI Comparison Engine
              </button>
            )}
          </div>

          {/* Candidate Comparison Cards */}
          <div>
            <h3 className="text-base font-serif font-bold text-navy-950 mb-4">
              Accepted Advocate Candidates ({lawyers.length})
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {lawyers.map((lawyer) => {
                const isSelected = selectedLawyerId && selectedLawyerId.toString() === lawyer._id.toString();
                const isExactSpec = lawyer.specialization?.toLowerCase() === complaint.legalCategory?.toLowerCase();

                return (
                  <div
                    key={lawyer._id}
                    className={`bg-white rounded-3xl border p-6 sm:p-7 shadow-sm transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-gold-500 ring-2 ring-gold-500/20 bg-gold-50/10'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      {/* Top Bar */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 rounded-2xl bg-navy-900 text-gold-400 font-serif font-bold text-lg flex items-center justify-center shrink-0 shadow-sm">
                            {lawyer.user?.name ? lawyer.user.name.replace('Adv. ', '').charAt(0) : 'A'}
                          </div>
                          <div>
                            <div className="flex items-center space-x-2">
                              <h4 className="text-base font-bold text-slate-900 font-serif">
                                {lawyer.user?.name}
                              </h4>
                              {isSelected && (
                                <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-300">
                                  <Check className="w-3 h-3 text-emerald-600" />
                                  <span>Selected</span>
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-gold-700 font-semibold flex items-center space-x-1.5 mt-0.5">
                              <span>{lawyer.specialization}</span>
                              {isExactSpec && (
                                <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-medium">
                                  Exact Match
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <span className="text-[10px] px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold flex items-center space-x-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Bar Verified</span>
                        </span>
                      </div>

                      {/* Bar Reg */}
                      <div className="text-[11px] text-slate-400 font-mono mb-3">
                        Bar Enrollment: {lawyer.barRegistrationNumber}
                      </div>

                      {/* Preliminary Note */}
                      {lawyer.responseNote && (
                        <div className="mb-4 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                          <span className="text-slate-500 font-semibold block mb-0.5">Strategy Note:</span>
                          <p className="text-slate-700 italic">"{lawyer.responseNote}"</p>
                        </div>
                      )}

                      {/* Attributes */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs py-3 border-y border-slate-100 mb-4">
                        <div className="bg-slate-50/60 p-2.5 rounded-xl border border-slate-100">
                          <span className="text-slate-400 block text-[10px]">Trial Practice</span>
                          <strong className="text-slate-900 font-bold">{lawyer.yearsOfExperience} Years</strong>
                        </div>
                        <div className="bg-slate-50/60 p-2.5 rounded-xl border border-slate-100">
                          <span className="text-slate-400 block text-[10px]">Jurisdiction</span>
                          <strong className="text-slate-900 font-medium truncate block">{lawyer.location?.city}, {lawyer.location?.state}</strong>
                        </div>
                        <div className="bg-slate-50/60 p-2.5 rounded-xl border border-slate-100">
                          <span className="text-slate-400 block text-[10px]">Calendar Slots</span>
                          <strong className="text-emerald-700 font-bold">{lawyer.availableSlotsCount} Open</strong>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed mb-4">
                        {lawyer.bio}
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => handleRejectLawyer(lawyer._id)}
                        disabled={actionLoading}
                        className="px-3 py-2 text-xs font-medium text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      >
                        Decline Proposal
                      </button>

                      {isSelected ? (
                        <button
                          type="button"
                          onClick={() => openBookingModal(lawyer)}
                          className="px-5 py-2.5 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm flex items-center space-x-1.5 transition-all"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Book Consultation Slot</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSelectLawyer(lawyer)}
                          disabled={actionLoading}
                          className="px-5 py-2.5 text-xs font-bold rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 hover:from-gold-300 hover:to-gold-400 text-navy-950 shadow-sm transition-all"
                        >
                          Select This Advocate &rarr;
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* Appointment Slot Booking Modal */}
      <Modal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        title={bookingLawyer ? `Book Consultation with ${bookingLawyer.user?.name}` : 'Book Consultation'}
        maxWidth="max-w-xl"
      >
        {bookingSuccess ? (
          <div className="p-6 text-center space-y-4">
            <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="text-lg font-bold font-serif text-slate-900">Consultation Confirmed!</h3>
            <p className="text-xs text-slate-600 max-w-sm mx-auto">
              Your consultation has been reserved atomically ({confirmedAppointment?.referenceId}). Both parties have received confirmation notifications.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
              {meetingType === 'video' && (
                <button
                  type="button"
                  onClick={() => {
                    const msg = encodeURIComponent(
                      `Hello, joining JurisLink Video Consultation (${confirmedAppointment?.referenceId || ''}) for Case ${complaint?.referenceId || ''}.`
                    );
                    window.open(`https://wa.me/919361115086?text=${msg}`, '_blank', 'noopener,noreferrer');
                  }}
                  className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all"
                >
                  <Video className="w-4 h-4" />
                  <span>WhatsApp Video Call</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/client/appointments')}
                className="px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs transition-all"
              >
                View My Appointments &rarr;
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConfirmBooking} className="space-y-5">
            {bookingError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{bookingError}</span>
              </div>
            )}

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between">
              <div>
                <span className="text-slate-400 block text-[10px]">Selected Advocate</span>
                <span className="font-bold text-navy-950 text-sm">{bookingLawyer?.user?.name}</span>
              </div>
              <div className="text-right">
                <span className="text-slate-400 block text-[10px]">Practice Area</span>
                <span className="font-semibold text-slate-800">{bookingLawyer?.specialization}</span>
              </div>
            </div>

            {/* Select Slot */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-2">
                1. Choose an Available Consultation Date & Time *
              </label>

              {slotsLoading ? (
                <div className="py-6 text-center text-xs text-slate-500">Checking advocate's real-time calendar...</div>
              ) : slots.length === 0 ? (
                <div className="p-4 rounded-xl bg-amber-50 text-amber-800 text-xs border border-amber-200 text-center">
                  Adv. {bookingLawyer?.user?.name} has not published new consultation slots yet. We have notified them of your selection to publish updated slots shortly.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-48 overflow-y-auto p-1">
                  {slots.map((slot) => (
                    <label
                      key={slot._id}
                      className={`p-3 rounded-xl border cursor-pointer text-xs transition-all flex flex-col justify-between ${
                        selectedSlotId === slot._id
                          ? 'border-navy-900 bg-navy-50/70 ring-2 ring-navy-900 font-bold'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <input
                        type="radio"
                        name="slot"
                        value={slot._id}
                        checked={selectedSlotId === slot._id}
                        onChange={() => setSelectedSlotId(slot._id)}
                        className="sr-only"
                      />
                      <div className="text-slate-900 font-semibold">{slot.date}</div>
                      <div className="text-slate-500 text-[11px] mt-0.5">
                        {slot.startTime} - {slot.endTime}
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Meeting Type */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-2">
                2. Consultation Mode *
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {['video', 'in_person'].map((type) => (
                  <label
                    key={type}
                    className={`p-2.5 rounded-xl border text-center cursor-pointer capitalize font-medium transition-all ${
                      meetingType === type
                        ? 'border-navy-900 bg-navy-50/70 ring-2 ring-navy-900 font-bold text-navy-950'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="meetingType"
                      value={type}
                      checked={meetingType === type}
                      onChange={(e) => setMeetingType(e.target.value)}
                      className="sr-only"
                    />
                    <span>{type.replace('_', ' ')}</span>
                  </label>
                ))}
              </div>
              {meetingType === 'video' && (
                <div className="mt-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span>
                    Video meetings connect directly via <strong>WhatsApp Video Call</strong>.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const msg = encodeURIComponent(
                        `Hello, requesting JurisLink Video Consultation for Case ${complaint?.referenceId || ''}.`
                      );
                      window.open(`https://wa.me/919361115086?text=${msg}`, '_blank', 'noopener,noreferrer');
                    }}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shrink-0 transition-colors"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>WhatsApp Call Now</span>
                  </button>
                </div>
              )}
            </div>

            {/* Client Notes */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                3. Additional Notes for the Advocate (Optional)
              </label>
              <textarea
                rows="2"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Brief summary of urgent questions or specific documents you will have ready..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
              ></textarea>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-3">
              <button
                type="button"
                onClick={() => setBookingModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionLoading || slots.length === 0}
                className="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50"
              >
                {actionLoading ? 'Locking Slot...' : 'Confirm & Book Appointment'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default LawyerCompareSelectPage;
