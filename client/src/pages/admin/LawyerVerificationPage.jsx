import React, { useState, useEffect } from 'react';
import {
  UserCheck,
  ShieldCheck,
  XCircle,
  AlertTriangle,
  CheckCircle,
  Briefcase,
  MapPin,
  IndianRupee,
  FileText,
} from 'lucide-react';
import api from '../../services/api';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const LawyerVerificationPage = () => {
  const [pendingLawyers, setPendingLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Reject Modal State
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [targetLawyer, setTargetLawyer] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const fetchPendingLawyers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/lawyers/pending');
      if (res.data.success) {
        setPendingLawyers(res.data.lawyers || []);
      }
    } catch (err) {
      console.error('Failed to load pending lawyers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingLawyers();
  }, []);

  const handleApprove = async (lawyer) => {
    if (!window.confirm(`Verify and approve Advocate ${lawyer.user?.name} (Bar: ${lawyer.barRegistrationNumber})?`)) {
      return;
    }

    setActionLoading(true);
    try {
      const res = await api.patch(`/admin/lawyers/${lawyer._id}/verification`, {
        status: 'approved',
      });

      if (res.data.success) {
        fetchPendingLawyers();
      }
    } catch (err) {
      console.error('Approval failed:', err);
      alert(err.response?.data?.message || 'Failed to approve lawyer.');
    } finally {
      setActionLoading(false);
    }
  };

  const openRejectModal = (lawyer) => {
    setTargetLawyer(lawyer);
    setRejectionReason('');
    setRejectModalOpen(true);
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      const res = await api.patch(`/admin/lawyers/${targetLawyer._id}/verification`, {
        status: 'rejected',
        rejectionReason,
      });

      if (res.data.success) {
        setRejectModalOpen(false);
        fetchPendingLawyers();
      }
    } catch (err) {
      console.error('Rejection failed:', err);
      alert(err.response?.data?.message || 'Failed to reject lawyer.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-serif font-bold text-navy-950">
          Advocate Bar Registration Verification
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Verify advocate credentials against State Bar Council enrollments before authorizing case review permissions.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner message="Querying pending verification queue..." />
      ) : pendingLawyers.length === 0 ? (
        <EmptyState
          icon={CheckCircle}
          title="Verification queue is clear"
          description="There are currently no advocate accounts pending Bar registration verification."
        />
      ) : (
        <div className="space-y-4">
          {pendingLawyers.map((lawyer) => (
            <div
              key={lawyer._id}
              className="bg-white p-6 sm:p-7 rounded-3xl border border-amber-200 shadow-sm space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-3">
                  <div className="w-11 h-11 rounded-xl bg-navy-900 text-gold-400 font-serif font-bold text-base flex items-center justify-center shrink-0">
                    {lawyer.user?.name ? lawyer.user.name.replace('Adv. ', '').charAt(0) : 'A'}
                  </div>
                  <div>
                    <h3 className="text-base font-serif font-bold text-slate-900">
                      {lawyer.user?.name}
                    </h3>
                    <div className="text-xs text-slate-500">
                      {lawyer.user?.email} | {lawyer.user?.phone}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="font-mono text-xs font-bold text-amber-900 bg-amber-100 px-3 py-1 rounded-full border border-amber-300">
                    Bar ID: {lawyer.barRegistrationNumber}
                  </span>
                </div>
              </div>

              {/* Qualifications & Attributes */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div>
                  <span className="text-slate-400 block text-[10px]">Qualifications</span>
                  <strong className="text-slate-900">{lawyer.qualifications}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Specialization</span>
                  <strong className="text-navy-900 font-semibold">{lawyer.specialization}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Experience</span>
                  <strong className="text-slate-900">{lawyer.yearsOfExperience} Years Practice</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Location & Fee</span>
                  <strong className="text-slate-900">{lawyer.location?.city}, {lawyer.location?.state} (₹{lawyer.consultationFee})</strong>
                </div>
              </div>

              {/* Bio */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Submitted Trial Experience & Biography:
                </h4>
                <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  {lawyer.bio}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => openRejectModal(lawyer)}
                  disabled={actionLoading}
                  className="px-4 py-2 text-xs font-bold rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  Reject Verification
                </button>
                <button
                  type="button"
                  onClick={() => handleApprove(lawyer)}
                  disabled={actionLoading}
                  className="inline-flex items-center space-x-1.5 px-5 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verify & Grant Authorization</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reject Modal */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Reject Bar Registration Verification"
      >
        <form onSubmit={handleConfirmReject} className="space-y-4">
          <p className="text-xs text-slate-600">
            Specify the compliance reason for withholding authorization for Adv. {targetLawyer?.user?.name} ({targetLawyer?.barRegistrationNumber}).
          </p>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Rejection Reason *
            </label>
            <textarea
              rows="3"
              required
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Bar Registration number does not match State Bar Council roll records, or invalid qualification credentials..."
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
            ></textarea>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={() => setRejectModalOpen(false)}
              className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50"
            >
              {actionLoading ? 'Recording...' : 'Confirm Rejection'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default LawyerVerificationPage;
