import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  Users,
  Calendar,
  CheckCircle,
  PlusCircle,
  ArrowRight,
  Bot,
  AlertCircle,
  FilePlus,
  Video,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const ClientDashboard = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [complaintsRes, appointmentsRes] = await Promise.all([
          api.get('/complaints/my'),
          api.get('/appointments/my'),
        ]);

        if (complaintsRes.data.success) {
          setComplaints(complaintsRes.data.complaints);
        }
        if (appointmentsRes.data.success) {
          setAppointments(appointmentsRes.data.appointments);
        }
      } catch (err) {
        console.error('Failed to load client dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <LoadingSpinner message="Loading your client dashboard..." />;
  }

  // Calculate overview metrics
  const totalComplaints = complaints.length;
  const pendingComplaints = complaints.filter(
    (c) => c.status === 'submitted' || c.status === 'responses_pending'
  ).length;
  const totalResponsesReceived = complaints.reduce(
    (acc, curr) => acc + (curr.responseCount || 0),
    0
  );
  const upcomingAppointments = appointments.filter(
    (a) => a.status === 'confirmed'
  ).length;
  const completedAppointments = appointments.filter(
    (a) => a.status === 'completed'
  ).length;

  const recentComplaints = complaints.slice(0, 4);
  const nextAppointment = appointments.find((a) => a.status === 'confirmed');

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-navy-950 via-navy-900 to-navy-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <span className="text-gold-400 text-xs font-semibold uppercase tracking-wider">
            Client Consultation Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white mt-1">
            Welcome back, {user?.name}
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-slate-300 font-light max-w-xl">
            Track your ongoing legal matters, review responses from verified advocates, and manage scheduled consultations.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <Link
            to="/client/complaints/new"
            className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold text-xs shadow-md transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Submit Complaint</span>
          </Link>
          <Link
            to="/client/ai-assistant"
            className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-gold-300 border border-gold-500/30 font-medium text-xs transition-all"
          >
            <Bot className="w-4 h-4" />
            <span>AI Legal Assistant</span>
          </Link>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Total Complaints</span>
            <FileText className="w-4 h-4 text-navy-800" />
          </div>
          <div className="text-2xl font-bold font-serif text-slate-900">{totalComplaints}</div>
          <span className="text-[11px] text-slate-400">Recorded cases</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Pending Review</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold font-serif text-amber-600">{pendingComplaints}</div>
          <span className="text-[11px] text-slate-400">Awaiting selection</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Lawyer Responses</span>
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold font-serif text-indigo-600">{totalResponsesReceived}</div>
          <span className="text-[11px] text-slate-400">From advocates</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Upcoming Slots</span>
            <Calendar className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-serif text-emerald-600">{upcomingAppointments}</div>
          <span className="text-[11px] text-slate-400">Confirmed sessions</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Completed</span>
            <CheckCircle className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold font-serif text-blue-600">{completedAppointments}</div>
          <span className="text-[11px] text-slate-400">Consultations done</span>
        </div>
      </div>

      {/* Next Appointment Alert (if scheduled) */}
      {nextAppointment && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-emerald-600 text-white rounded-xl">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-emerald-800 font-semibold uppercase tracking-wider">
                Upcoming Consultation Reminder
              </div>
              <div className="text-sm font-bold text-slate-900">
                With Adv. {nextAppointment.lawyer?.user?.name} on {nextAppointment.appointmentDate} at {nextAppointment.startTime}
              </div>
              <div className="text-xs text-slate-600">
                Meeting Ref: <span className="font-mono">{nextAppointment.referenceId}</span> ({nextAppointment.meetingType})
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {nextAppointment.meetingType === 'video' && (
              <button
                type="button"
                onClick={() => {
                  const msg = encodeURIComponent(
                    `Hello, joining JurisLink Video Consultation (${nextAppointment.referenceId}) on ${nextAppointment.appointmentDate} at ${nextAppointment.startTime}.`
                  );
                  window.open(`https://wa.me/919361115086?text=${msg}`, '_blank', 'noopener,noreferrer');
                }}
                className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold whitespace-nowrap"
              >
                <Video className="w-3.5 h-3.5" />
                <span>WhatsApp Video Call</span>
              </button>
            )}
            <Link
              to="/client/appointments"
              className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold whitespace-nowrap"
            >
              View Session &rarr;
            </Link>
          </div>
        </div>
      )}

      {/* Recent Complaints Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-serif font-bold text-slate-900">
            Recent Legal Complaints
          </h2>
          <Link
            to="/client/complaints"
            className="text-xs text-navy-800 font-semibold hover:underline flex items-center space-x-1"
          >
            <span>View All ({complaints.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentComplaints.length === 0 ? (
          <div className="p-8 text-center">
            <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs text-slate-500">You have not submitted any complaints yet.</p>
            <Link
              to="/client/complaints/new"
              className="mt-3 inline-flex items-center space-x-1 px-3.5 py-1.5 rounded-lg bg-navy-900 text-white text-xs font-medium"
            >
              <FilePlus className="w-3.5 h-3.5" />
              <span>Submit your first complaint</span>
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 overflow-x-auto">
            {recentComplaints.map((c) => (
              <div
                key={c._id}
                className="p-5 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-navy-900 bg-slate-100 px-2 py-0.5 rounded">
                      {c.referenceId}
                    </span>
                    <Badge status={c.status} />
                    <span className="text-[11px] text-slate-400">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 break-words [overflow-wrap:anywhere]">{c.title}</h3>
                  <div className="text-xs text-slate-500">
                    Category: <span className="font-medium text-slate-700">{c.legalCategory}</span> | Location: {c.city}, {c.state}
                  </div>
                </div>

                <div className="flex items-center space-x-3 shrink-0">
                  <div className="text-right">
                    <div className="text-xs font-bold text-navy-900">
                      {c.responseCount || 0} Advocate(s)
                    </div>
                    <div className="text-[10px] text-slate-400">Responded</div>
                  </div>

                  <Link
                    to={`/client/complaints/${c._id}`}
                    className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-navy-900 transition-colors"
                  >
                    View Details
                  </Link>

                  {c.responseCount > 0 && (
                    <Link
                      to={`/client/complaints/${c._id}/lawyers`}
                      className="px-3.5 py-1.5 text-xs font-bold rounded-lg bg-gold-500 hover:bg-gold-400 text-navy-950 transition-colors shadow-xs"
                    >
                      Compare Lawyers &rarr;
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientDashboard;
