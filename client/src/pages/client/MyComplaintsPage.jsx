import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  PlusCircle,
  Search,
  Filter,
  ArrowRight,
  Clock,
  Sparkles,
  Users,
} from 'lucide-react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const MyComplaintsPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        setLoading(true);
        const res = await api.get('/complaints/my');
        if (res.data.success) {
          setComplaints(res.data.complaints);
        }
      } catch (err) {
        console.error('Failed to load complaints:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, []);

  const filteredComplaints = complaints.filter((c) => {
    const matchesStatus =
      statusFilter === 'All' || c.status.toLowerCase() === statusFilter.toLowerCase();
    const matchesSearch =
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.referenceId.toLowerCase().includes(search.toLowerCase()) ||
      c.legalCategory.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-navy-950">
            My Legal Complaints
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Monitor response status, advocate evaluations, and scheduled consultations for your filed grievances.
          </p>
        </div>
        <Link
          to="/client/complaints/new"
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs shadow-sm transition-all self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Complaint</span>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by ID, title, or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {['All', 'submitted', 'responses_pending', 'in_consultation', 'closed'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap capitalize transition-colors ${
                statusFilter === st
                  ? 'bg-navy-900 text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Complaints List */}
      {loading ? (
        <LoadingSpinner message="Loading your filed cases..." />
      ) : filteredComplaints.length === 0 ? (
        <EmptyState
          title="No complaints match your criteria"
          description={
            complaints.length === 0
              ? 'You have not submitted any complaints yet. File a complaint to connect with specialized advocates.'
              : 'Try clearing your search terms or filter.'
          }
          actionLabel={complaints.length === 0 ? 'Submit a Complaint' : undefined}
          onAction={() => window.location.assign('/client/complaints/new')}
        />
      ) : (
        <div className="space-y-4">
          {filteredComplaints.map((c) => (
            <div
              key={c._id}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-6 overflow-hidden"
            >
              <div className="space-y-2 max-w-2xl min-w-0 flex-1">
                <div className="flex items-center space-x-2.5 flex-wrap gap-y-1">
                  <span className="font-mono text-xs font-bold text-navy-950 bg-slate-100 px-2.5 py-0.5 rounded">
                    {c.referenceId}
                  </span>
                  <Badge status={c.status} />
                  <span className="text-[11px] text-slate-400">
                    Filed on {new Date(c.createdAt).toLocaleDateString()}
                  </span>
                  <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                    Urgency: {c.urgency}
                  </span>
                </div>

                <h3 className="text-base font-serif font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
                  {c.title}
                </h3>

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed break-words [overflow-wrap:anywhere]">
                  {c.description}
                </p>

                <div className="text-xs text-slate-500 flex items-center space-x-4">
                  <span>Category: <strong className="text-slate-700">{c.legalCategory}</strong></span>
                  <span>Jurisdiction: <strong className="text-slate-700">{c.city}, {c.state}</strong></span>
                </div>
              </div>

              {/* Action Buttons & Responses Count */}
              <div className="flex sm:flex-col lg:flex-row items-center sm:items-end lg:items-center justify-between sm:justify-center gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100 shrink-0">
                <div className="text-left sm:text-right">
                  <div className="text-sm font-bold text-navy-950 flex items-center space-x-1 sm:justify-end">
                    <Users className="w-3.5 h-3.5 text-indigo-600" />
                    <span>{c.responseCount || 0} Advocate(s)</span>
                  </div>
                  <div className="text-[11px] text-slate-400">Accepted Proposals</div>
                </div>

                <div className="flex items-center space-x-2">
                  <Link
                    to={`/client/complaints/${c._id}`}
                    className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-navy-900 transition-colors"
                  >
                    View Details
                  </Link>

                  {c.responseCount > 0 && (
                    <Link
                      to={`/client/complaints/${c._id}/lawyers`}
                      className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 hover:from-gold-300 hover:to-gold-400 text-navy-950 shadow-sm transition-all"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Compare & Select</span>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyComplaintsPage;
