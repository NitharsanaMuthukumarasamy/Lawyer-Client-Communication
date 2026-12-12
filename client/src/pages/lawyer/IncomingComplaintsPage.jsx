import React, { useState, useEffect } from 'react';
import {
  FileText,
  CheckCircle,
  XCircle,
  MapPin,
  Clock,
  AlertCircle,
  Send,
  HelpCircle,
  Sparkles,
  Download,
  ExternalLink,
  Paperclip,
} from 'lucide-react';
import api, { getUploadUrl } from '../../services/api';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const IncomingComplaintsPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Accept Modal State
  const [acceptModalOpen, setAcceptModalOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [strategyNote, setStrategyNote] = useState('');

  const fetchIncoming = async () => {
    try {
      setLoading(true);
      const res = await api.get('/lawyer/complaints');
      if (res.data.success) {
        setComplaints(res.data.complaints);
      }
    } catch (err) {
      console.error('Failed to load incoming complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncoming();
  }, []);

  const openAcceptModal = (comp) => {
    setSelectedComplaint(comp);
    setStrategyNote('');
    setAcceptModalOpen(true);
  };

  const handleConfirmAccept = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      const res = await api.post(`/complaints/${selectedComplaint._id}/responses`, {
        status: 'accepted',
        note: strategyNote,
      });

      if (res.data.success) {
        setAcceptModalOpen(false);
        fetchIncoming();
      }
    } catch (err) {
      console.error('Acceptance failed:', err);
      alert(err.response?.data?.message || 'Failed to accept complaint.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectComplaint = async (comp) => {
    if (!window.confirm(`Decline representation for "${comp.title}"? The complaint will remain open for other practitioners.`)) {
      return;
    }

    setActionLoading(true);
    try {
      const res = await api.post(`/complaints/${comp._id}/responses`, {
        status: 'rejected',
        note: 'Advocate unable to take up matter due to active court engagements.',
      });

      if (res.data.success) {
        fetchIncoming();
      }
    } catch (err) {
      console.error('Rejection failed:', err);
      alert(err.response?.data?.message || 'Failed to decline complaint.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-serif font-bold text-navy-950">
          Incoming Client Complaints
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Review initial factual briefs submitted by clients matching your certified practice specialization and state jurisdiction.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner message="Scanning incoming complaint registry..." />
      ) : complaints.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No incoming complaints currently available"
          description="All open matters in your specialization have been reviewed or responded to. You will receive an immediate notification as soon as new client grievances are filed."
        />
      ) : (
        <div className="space-y-4">
          {complaints.map((comp) => (
            <div
              key={comp._id}
              className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200 shadow-sm space-y-4 hover:border-slate-300 transition-all overflow-hidden"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                  <span className="font-mono text-xs font-bold text-navy-950 bg-slate-100 px-2.5 py-0.5 rounded">
                    {comp.referenceId}
                  </span>
                  <Badge status={comp.urgency} />
                  <span className="text-[11px] text-slate-400">
                    Filed: {new Date(comp.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="text-xs text-slate-500 shrink-0">
                  Category: <strong className="text-navy-900">{comp.legalCategory}</strong>
                </div>
              </div>

              <div className="min-w-0">
                <h3 className="text-lg font-serif font-bold text-slate-900 mb-2 break-words [overflow-wrap:anywhere]">
                  {comp.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100 break-words [overflow-wrap:anywhere] whitespace-pre-wrap">
                  {comp.description}
                </p>
              </div>

              {/* Client Uploaded Supporting Documents */}
              {comp.supportingDocuments && comp.supportingDocuments.length > 0 && (
                <div className="pt-1">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center space-x-1.5">
                    <Paperclip className="w-3.5 h-3.5 text-navy-800" />
                    <span>Uploaded Client Documents ({comp.supportingDocuments.length})</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {comp.supportingDocuments.map((doc, idx) => (
                      <div
                        key={doc._id || idx}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs min-w-0"
                      >
                        <div className="flex items-center space-x-2 min-w-0">
                          <FileText className="w-4 h-4 text-navy-700 shrink-0" />
                          <div className="min-w-0">
                            <span className="font-medium text-slate-800 block truncate">
                              {doc.originalName || doc.filename}
                            </span>
                            {doc.size && (
                              <span className="text-[10px] text-slate-400">
                                {(doc.size / 1024).toFixed(0)} KB
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center space-x-1 shrink-0">
                          <a
                            href={getUploadUrl(doc.path)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-navy-900 hover:bg-navy-50 text-[11px] font-semibold transition-colors"
                            title="View document"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>View</span>
                          </a>
                          <a
                            href={getUploadUrl(doc.path)}
                            download={doc.originalName || doc.filename}
                            className="p-1.5 rounded-lg text-navy-800 hover:bg-slate-200 transition-colors"
                            title="Download document"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                <div className="flex items-center space-x-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>Client Jurisdiction: <strong className="text-slate-800">{comp.city}, {comp.state}</strong></span>
                </div>
                <div>
                  <strong className="text-slate-700">{comp.responseCount || 0}</strong> other advocate(s) responded
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => handleRejectComplaint(comp)}
                  disabled={actionLoading}
                  className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-300 text-slate-700 hover:text-rose-600 hover:border-rose-300 transition-colors"
                >
                  Decline Matter
                </button>
                <button
                  type="button"
                  onClick={() => openAcceptModal(comp)}
                  disabled={actionLoading}
                  className="inline-flex items-center space-x-2 px-5 py-2 text-xs font-bold rounded-xl bg-navy-900 hover:bg-navy-800 text-white shadow-sm transition-all"
                >
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Accept Case & Propose Strategy</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Accept & Add Note Modal */}
      <Modal
        isOpen={acceptModalOpen}
        onClose={() => setAcceptModalOpen(false)}
        title="Accept Case & Transmit Proposal"
        maxWidth="max-w-xl"
      >
        {selectedComplaint && (
          <form onSubmit={handleConfirmAccept} className="space-y-4">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Matter Title:</span>
              <strong className="font-serif text-slate-900 break-words [overflow-wrap:anywhere]">{selectedComplaint.title}</strong>
              <div className="text-[11px] text-slate-500 mt-1">
                Ref: {selectedComplaint.referenceId} | {selectedComplaint.city}, {selectedComplaint.state}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                <span>Preliminary Legal Assessment / Strategy Note *</span>
                <span className="text-[10px] text-slate-400 font-normal">Visible to client during AI comparison</span>
              </label>
              <textarea
                rows="4"
                required
                value={strategyNote}
                onChange={(e) => setStrategyNote(e.target.value)}
                placeholder="Briefly state recommended legal remedies (e.g. Injunction suit under Order 39, section of IPC/BNS, legal notice to opposing party)..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
              ></textarea>
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed">
              Upon acceptance, your verified credentials and strategy note will be presented in the client's comparison dashboard. If selected, the client will schedule an appointment from your published calendar slots.
            </p>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2">
              <button
                type="button"
                onClick={() => setAcceptModalOpen(false)}
                className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionLoading}
                className="px-5 py-2.5 text-xs font-bold rounded-xl bg-navy-900 text-white hover:bg-navy-800 disabled:opacity-50 flex items-center space-x-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{actionLoading ? 'Transmitting...' : 'Confirm Acceptance'}</span>
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default IncomingComplaintsPage;
