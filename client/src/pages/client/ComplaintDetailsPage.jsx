import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Clock,
  MapPin,
  Calendar,
  AlertCircle,
  CheckCircle,
  Download,
  Users,
  Shield,
  ArrowRight,
  Briefcase,
  IndianRupee,
  Sparkles,
  XCircle,
} from 'lucide-react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const ComplaintDetailsPage = () => {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [closing, setClosing] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchDetails = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/complaints/${id}`);
      if (res.data.success) {
        setComplaint(res.data.complaint);
        setResponses(res.data.responses || []);
      }
    } catch (err) {
      console.error('Failed to load complaint details:', err);
      setError(err.response?.data?.message || 'Complaint details could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const handleCloseComplaint = async () => {
    if (!window.confirm('Are you certain you wish to close this complaint? Closed complaints cannot receive new responses.')) {
      return;
    }
    setClosing(true);
    try {
      const res = await api.patch(`/complaints/${id}/close`);
      if (res.data.success) {
        setComplaint(res.data.complaint);
      }
    } catch (err) {
      console.error('Failed to close complaint:', err);
      alert(err.response?.data?.message || 'Failed to close complaint.');
    } finally {
      setClosing(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading complaint details & advocate responses..." />;
  }

  if (error || !complaint) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-slate-200">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
        <h3 className="text-base font-bold text-slate-900">Complaint Not Found</h3>
        <p className="text-xs text-slate-500 mt-1">{error}</p>
        <Link
          to="/client/complaints"
          className="mt-4 inline-block px-4 py-2 text-xs font-semibold rounded-lg bg-navy-900 text-white"
        >
          Return to Complaints
        </Link>
      </div>
    );
  }

  const acceptedResponses = responses.filter((r) => r.status === 'accepted');

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header & Status Bar */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="font-mono text-xs font-bold text-navy-950 bg-slate-100 px-2.5 py-1 rounded">
                Ref: {complaint.referenceId}
              </span>
              <Badge status={complaint.status} />
              <Badge status={complaint.urgency} />
            </div>
            <h1 className="text-2xl font-serif font-bold text-navy-950 pt-1">
              {complaint.title}
            </h1>
          </div>

          <div className="flex items-center space-x-2 self-start sm:self-auto">
            {complaint.status !== 'closed' && (
              <button
                onClick={handleCloseComplaint}
                disabled={closing}
                className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-300 text-slate-600 hover:text-rose-600 hover:border-rose-300 transition-colors"
              >
                {closing ? 'Closing...' : 'Close Case'}
              </button>
            )}

            {acceptedResponses.length > 0 && (
              <Link
                to={`/client/complaints/${complaint._id}/lawyers`}
                className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 hover:from-gold-300 hover:to-gold-400 text-navy-950 font-bold text-xs shadow-md transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>Compare & Select Advocates</span>
              </Link>
            )}
          </div>
        </div>

        {/* Core Attributes Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-slate-600 py-2">
          <div>
            <span className="text-slate-400 block mb-0.5">Legal Category</span>
            <strong className="text-slate-900 font-semibold">{complaint.legalCategory}</strong>
          </div>
          <div>
            <span className="text-slate-400 block mb-0.5">Jurisdiction</span>
            <strong className="text-slate-900 font-semibold">{complaint.city}, {complaint.state}</strong>
          </div>
          <div>
            <span className="text-slate-400 block mb-0.5">Filing Date</span>
            <strong className="text-slate-900 font-semibold">{new Date(complaint.createdAt).toLocaleDateString()}</strong>
          </div>
          <div>
            <span className="text-slate-400 block mb-0.5">Advocate Responses</span>
            <strong className="text-navy-900 font-bold">{complaint.responseCount || 0} Received</strong>
          </div>
        </div>

        {/* Full Factual Description */}
        <div className="pt-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Detailed Statement of Facts
          </h4>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50/60 p-4 rounded-2xl border border-slate-200">
            {complaint.description}
          </p>
        </div>

        {/* Supporting Documents */}
        {complaint.supportingDocuments && complaint.supportingDocuments.length > 0 && (
          <div className="pt-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Attached Evidence & Documents ({complaint.supportingDocuments.length})
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {complaint.supportingDocuments.map((doc, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <div className="flex items-center space-x-2.5 truncate">
                    <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="font-medium text-slate-800 truncate">{doc.originalName || doc.filename}</span>
                  </div>
                  <a
                    href={doc.path}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1 text-navy-800 hover:text-navy-900 shrink-0"
                    title="Download file"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Advocate Responses Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-serif font-bold text-slate-900">
              Advocate Proposals ({acceptedResponses.length} Accepted)
            </h2>
          </div>
          {acceptedResponses.length > 1 && (
            <Link
              to={`/client/complaints/${complaint._id}/lawyers`}
              className="text-xs font-bold text-navy-900 hover:text-gold-700 flex items-center space-x-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Launch AI Comparison</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        {responses.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-2">
            <Clock className="w-8 h-8 text-amber-500 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">Awaiting Advocate Evaluation</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
              Your grievance has been transmitted to approved specialists in {complaint.legalCategory}. Once advocates review your brief and accept, their strategy notes and profiles will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {responses.map((resp) => {
              const lawyer = resp.lawyer;
              const isAccepted = resp.status === 'accepted';
              return (
                <div
                  key={resp._id}
                  className={`bg-white rounded-2xl border p-6 shadow-xs transition-all ${
                    isAccepted ? 'border-slate-200 hover:border-gold-500/50' : 'border-slate-200 opacity-70'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-11 h-11 rounded-xl bg-navy-900 text-gold-400 font-serif font-bold text-base flex items-center justify-center shrink-0">
                        {lawyer?.user?.name ? lawyer.user.name.replace('Adv. ', '').charAt(0) : 'A'}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h4 className="text-base font-bold text-slate-900 font-serif">
                            {lawyer?.user?.name || 'Practicing Advocate'}
                          </h4>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                            Verified Bar ID: {lawyer?.barRegistrationNumber}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500">
                          {lawyer?.specialization} | {lawyer?.yearsOfExperience} Years Exp | {lawyer?.location?.city}, {lawyer?.location?.state}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 self-end sm:self-auto">
                      <div className="text-right">
                        <div className="text-xs text-slate-400">Consultation Fee</div>
                        <div className="text-sm font-bold text-navy-950 font-mono">
                          ₹{lawyer?.consultationFee?.toLocaleString('en-IN')}
                        </div>
                      </div>
                      <Badge status={resp.status} />
                    </div>
                  </div>

                  {/* Preliminary Case Note */}
                  {resp.note && (
                    <div className="mt-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                      <strong className="block text-slate-800 font-semibold mb-1">
                        Advocate's Preliminary Strategic Assessment:
                      </strong>
                      <p className="text-slate-600 leading-relaxed italic">
                        "{resp.note}"
                      </p>
                    </div>
                  )}

                  {isAccepted && (
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end space-x-3">
                      <Link
                        to={`/client/complaints/${complaint._id}/lawyers`}
                        className="px-4 py-2 text-xs font-bold rounded-lg bg-navy-900 hover:bg-navy-800 text-white transition-colors"
                      >
                        Select Adv. {lawyer?.user?.name} &rarr;
                      </Link>
                    </div>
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

export default ComplaintDetailsPage;
