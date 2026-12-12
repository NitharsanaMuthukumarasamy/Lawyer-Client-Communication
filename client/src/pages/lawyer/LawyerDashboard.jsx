import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  FileText,
  Calendar,
  Clock,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  PlusCircle,
  Users,
  CheckCircle,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const LawyerDashboard = () => {
  const { user, lawyerProfile } = useAuth();
  const [incomingComplaints, setIncomingComplaints] = useState([]);
  const [acceptedCases, setAcceptedCases] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const isVerified = lawyerProfile?.verificationStatus === 'approved';

  useEffect(() => {
    const fetchLawyerData = async () => {
      try {
        setLoading(true);
        const [incomingRes, casesRes, aptRes] = await Promise.all([
          isVerified ? api.get('/lawyer/complaints') : Promise.resolve({ data: { complaints: [] } }),
          isVerified ? api.get('/lawyer/cases') : Promise.resolve({ data: { cases: [] } }),
          api.get('/appointments/my'),
        ]);

        if (incomingRes.data?.complaints) {
          setIncomingComplaints(incomingRes.data.complaints);
        }
        if (casesRes.data?.cases) {
          setAcceptedCases(casesRes.data.cases);
        }
        if (aptRes.data?.appointments) {
          setAppointments(aptRes.data.appointments);
        }
      } catch (err) {
        console.error('Failed to load lawyer dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLawyerData();
  }, [isVerified]);

  if (loading) {
    return <LoadingSpinner message="Loading your advocate chambers dashboard..." />;
  }

  const upcomingConsultations = appointments.filter((a) => a.status === 'confirmed').length;
  const completedConsultations = appointments.filter((a) => a.status === 'completed').length;

  return (
    <div className="space-y-8">
      {/* Top Welcome Header */}
      <div className="bg-gradient-to-r from-navy-950 via-navy-900 to-navy-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 text-gold-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>Advocate Chambers & Consultation Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">
            Adv. {user?.name}
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-slate-300 font-light max-w-xl">
            {lawyerProfile?.specialization} | Bar ID: {lawyerProfile?.barRegistrationNumber} | {lawyerProfile?.location?.city}, {lawyerProfile?.location?.state}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <Link
            to="/lawyer/availability"
            className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold text-xs shadow-md transition-all"
          >
            <Clock className="w-4 h-4" />
            <span>Publish Availability Slots</span>
          </Link>
          <Link
            to="/lawyer/incoming"
            className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-white border border-slate-700 text-xs font-medium transition-all"
          >
            <span>Review Incoming Briefs</span>
          </Link>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Incoming Briefs</span>
            <FileText className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold font-serif text-indigo-600">{incomingComplaints.length}</div>
          <span className="text-[11px] text-slate-400">Matching your field</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Accepted Matters</span>
            <Briefcase className="w-4 h-4 text-navy-900" />
          </div>
          <div className="text-2xl font-bold font-serif text-slate-900">{acceptedCases.length}</div>
          <span className="text-[11px] text-slate-400">Active proposals</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Upcoming Sessions</span>
            <Calendar className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-serif text-emerald-600">{upcomingConsultations}</div>
          <span className="text-[11px] text-slate-400">Confirmed bookings</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Completed</span>
            <CheckCircle className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold font-serif text-blue-600">{completedConsultations}</div>
          <span className="text-[11px] text-slate-400">Advisory concluded</span>
        </div>
      </div>

      {/* Incoming Complaints Review Queue */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <FileText className="w-4 h-4 text-navy-800" />
            <h2 className="text-base font-serif font-bold text-slate-900">
              Incoming Complaints Awaiting Review
            </h2>
          </div>
          <Link
            to="/lawyer/incoming"
            className="text-xs text-navy-800 font-semibold hover:underline flex items-center space-x-1"
          >
            <span>View All ({incomingComplaints.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {!isVerified ? (
          <div className="p-8 text-center bg-amber-50/50">
            <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-amber-900">Bar Verification Required</h3>
            <p className="text-xs text-amber-700 max-w-md mx-auto mt-1">
              Your profile is currently awaiting Bar Council record verification by administrators. Once approved, open complaints matching your specialization will appear here.
            </p>
          </div>
        ) : incomingComplaints.length === 0 ? (
          <div className="p-8 text-center">
            <CheckCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs text-slate-500">
              No new pending complaints in your specialization. Check back shortly.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {incomingComplaints.slice(0, 3).map((comp) => (
              <div
                key={comp._id}
                className="p-5 hover:bg-slate-50/60 transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 overflow-hidden"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-navy-950 bg-slate-100 px-2 py-0.5 rounded">
                      {comp.referenceId}
                    </span>
                    <Badge status={comp.urgency} />
                    <span className="text-[11px] text-slate-400">
                      Filed on {new Date(comp.createdAt).toLocaleDateString()}
                    </span>
                    {comp.supportingDocuments && comp.supportingDocuments.length > 0 && (
                      <span className="text-[11px] font-semibold text-navy-800 bg-navy-50 px-2 py-0.5 rounded border border-navy-200">
                        {comp.supportingDocuments.length} Document(s)
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 break-words [overflow-wrap:anywhere]">{comp.title}</h3>
                  <div className="text-xs text-slate-500">
                    Jurisdiction: {comp.city}, {comp.state} | Category: {comp.legalCategory}
                  </div>
                </div>

                <Link
                  to="/lawyer/incoming"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-navy-900 text-white hover:bg-navy-800 transition-colors shrink-0"
                >
                  Review & Respond &rarr;
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LawyerDashboard;
