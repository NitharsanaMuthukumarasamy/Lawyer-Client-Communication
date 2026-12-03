import React, { useState, useEffect } from 'react';
import { FileText, Search, Filter, AlertCircle, Eye, Users } from 'lucide-react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const ComplaintsManagerPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const params = {};
      if (status) params.status = status;
      if (category) params.category = category;

      const res = await api.get('/admin/complaints', { params });
      if (res.data.success) {
        setComplaints(res.data.complaints || []);
      }
    } catch (err) {
      console.error('Failed to load admin complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [status, category]);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-serif font-bold text-navy-950">
          Platform Complaints Oversight
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Monitor all grievances filed across jurisdictions, examine advocate response volumes, and audit resolution progression.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center gap-3">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
        >
          <option value="">All Case Statuses</option>
          <option value="submitted">Submitted</option>
          <option value="responses_pending">Responses Pending</option>
          <option value="lawyer_selected">Lawyer Selected</option>
          <option value="in_consultation">In Consultation</option>
          <option value="closed">Closed</option>
        </select>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
        >
          <option value="">All Legal Categories</option>
          <option value="Property Disputes">Property Disputes</option>
          <option value="Criminal Law">Criminal Law</option>
          <option value="Family Law">Family Law</option>
          <option value="Cybercrime">Cybercrime</option>
          <option value="Business and Contract Law">Business and Contract Law</option>
          <option value="Consumer Complaints">Consumer Complaints</option>
        </select>

        {(status || category) && (
          <button
            onClick={() => {
              setStatus('');
              setCategory('');
            }}
            className="text-xs text-rose-600 hover:underline px-2 py-1"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Complaints Table */}
      {loading ? (
        <LoadingSpinner message="Loading platform complaint registers..." />
      ) : complaints.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No complaints match filters"
          description="Try broadening your status or category filters."
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Reference ID</th>
                <th className="px-6 py-4">Complaint Title</th>
                <th className="px-6 py-4">Client</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Responses</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Filing Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {complaints.map((c) => (
                <tr key={c._id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-navy-900">{c.referenceId}</td>
                  <td className="px-6 py-4 font-medium text-slate-900 max-w-xs truncate">{c.title}</td>
                  <td className="px-6 py-4 text-slate-600">{c.client?.name || 'Client'}</td>
                  <td className="px-6 py-4 text-slate-600">{c.legalCategory}</td>
                  <td className="px-6 py-4 font-bold text-navy-950">{c.responseCount || 0}</td>
                  <td className="px-6 py-4"><Badge status={c.status} /></td>
                  <td className="px-6 py-4 text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ComplaintsManagerPage;
