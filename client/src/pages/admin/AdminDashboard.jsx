import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  ShieldCheck,
  UserCheck,
  FileText,
  Calendar,
  Users,
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle,
  Briefcase,
} from 'lucide-react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const res = await api.get('/admin/dashboard');
        if (res.data.success) {
          setStats(res.data.stats);
          setRecentComplaints(res.data.recentComplaints || []);
          setRecentUsers(res.data.recentUsers || []);
        }
      } catch (err) {
        console.error('Failed to load admin dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return <LoadingSpinner message="Aggregating platform administrative telemetry..." />;
  }

  return (
    <div className="space-y-8">
      {/* Admin Welcome Header */}
      <div className="bg-gradient-to-r from-navy-950 via-navy-900 to-navy-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 text-gold-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Shield className="w-4 h-4" />
            <span>Master Administration & Compliance Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">
            System Administration
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-slate-300 font-light max-w-xl">
            Oversee Bar Council registration verifications, complaint workflows, appointment reservations, and audit security logs.
          </p>
        </div>

        {stats?.lawyers?.pendingLawyers > 0 && (
          <Link
            to="/admin/lawyers"
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-navy-950 font-bold text-xs shadow-md transition-all shrink-0"
          >
            <AlertTriangle className="w-4 h-4" />
            <span>{stats.lawyers.pendingLawyers} Verification(s) Pending &rarr;</span>
          </Link>
        )}
      </div>

      {/* Aggregate Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Total Users</span>
            <Users className="w-4 h-4 text-navy-800" />
          </div>
          <div className="text-2xl font-bold font-serif text-slate-900">{stats?.users?.totalUsers || 0}</div>
          <span className="text-[10px] text-slate-400">{stats?.users?.totalClients || 0} clients, {stats?.users?.totalLawyers || 0} lawyers</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Pending Lawyers</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-serif text-amber-600">{stats?.lawyers?.pendingLawyers || 0}</div>
          <span className="text-[10px] text-slate-400">Awaiting Bar check</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Approved Lawyers</span>
            <CheckCircle className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-serif text-emerald-600">{stats?.lawyers?.approvedLawyers || 0}</div>
          <span className="text-[10px] text-slate-400">Active practitioners</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Total Complaints</span>
            <FileText className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold font-serif text-indigo-600">{stats?.complaints?.totalComplaints || 0}</div>
          <span className="text-[10px] text-slate-400">{stats?.complaints?.pendingComplaints || 0} active/pending</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Consultations</span>
            <Calendar className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold font-serif text-blue-600">{stats?.appointments?.totalAppointments || 0}</div>
          <span className="text-[10px] text-slate-400">{stats?.appointments?.confirmedAppointments || 0} confirmed</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Completed</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-serif text-slate-900">{stats?.appointments?.completedAppointments || 0}</div>
          <span className="text-[10px] text-slate-400">Sessions concluded</span>
        </div>
      </div>

      {/* Two Column Section: Recent Complaints & Recent Registrations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Complaints Monitor */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-serif font-bold text-navy-950 flex items-center space-x-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              <span>Recent Grievance Submissions</span>
            </h2>
            <Link to="/admin/complaints" className="text-xs text-navy-800 font-semibold hover:underline">
              View All &rarr;
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {recentComplaints.map((c) => (
              <div key={c._id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-slate-900">{c.title}</div>
                  <div className="text-slate-500 text-[11px]">
                    Ref: <span className="font-mono">{c.referenceId}</span> | Client: {c.client?.name}
                  </div>
                </div>
                <Badge status={c.status} />
              </div>
            ))}
          </div>
        </div>

        {/* User Accounts Monitor */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-serif font-bold text-navy-950 flex items-center space-x-2">
              <Users className="w-4 h-4 text-navy-800" />
              <span>Recent Registrations</span>
            </h2>
            <Link to="/admin/users" className="text-xs text-navy-800 font-semibold hover:underline">
              Manage Users &rarr;
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {recentUsers.map((u) => (
              <div key={u._id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-slate-900 flex items-center space-x-2">
                    <span>{u.name}</span>
                    <span className="capitalize text-[10px] px-2 py-0.2 rounded bg-slate-100 text-slate-600 font-semibold">
                      {u.role}
                    </span>
                  </div>
                  <div className="text-slate-500 text-[11px]">{u.email}</div>
                </div>
                <Badge status={u.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
