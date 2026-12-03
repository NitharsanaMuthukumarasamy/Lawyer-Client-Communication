import React, { useState, useEffect } from 'react';
import { Activity, Clock, ShieldCheck, User } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const AuditLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAuditLogs = async () => {
      try {
        setLoading(true);
        const res = await api.get('/admin/audit-logs');
        if (res.data.success) {
          setLogs(res.data.logs || []);
        }
      } catch (err) {
        console.error('Failed to load audit logs:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAuditLogs();
  }, []);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-serif font-bold text-navy-950">
          System Security & Compliance Audit Trail
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Immutable event log tracking administrative interventions, advocate verifications, case status transitions, and appointment bookings.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner message="Querying security audit logs..." />
      ) : logs.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No audit entries recorded"
          description="System events and administrative actions will be journaled here."
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Timestamp</th>
                <th className="px-6 py-4">Actor</th>
                <th className="px-6 py-4">Action</th>
                <th className="px-6 py-4">Target Entity</th>
                <th className="px-6 py-4">Target ID</th>
                <th className="px-6 py-4">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((log) => (
                <tr key={log._id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-6 py-4 text-slate-400 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-900">
                    <div>{log.performedBy?.name || 'System / Anonymous'}</div>
                    <div className="text-[10px] text-slate-400 capitalize">{log.performedBy?.role || 'Service'}</div>
                  </td>
                  <td className="px-6 py-4 font-mono font-bold text-navy-900">
                    <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{log.targetType}</td>
                  <td className="px-6 py-4 font-mono text-slate-500 text-[11px] max-w-[120px] truncate">{log.targetId}</td>
                  <td className="px-6 py-4 font-mono text-slate-400 text-[11px]">{log.ipAddress || '127.0.0.1'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AuditLogsPage;
