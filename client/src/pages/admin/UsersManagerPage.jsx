import React, { useState, useEffect } from 'react';
import { Users, Search, UserX, UserCheck, AlertCircle, ShieldAlert } from 'lucide-react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const UsersManagerPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');

  // Status Change Modal
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [targetUser, setTargetUser] = useState(null);
  const [newStatus, setNewStatus] = useState('suspended');
  const [suspensionReason, setSuspensionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (role) params.role = role;
      if (status) params.status = status;

      const res = await api.get('/admin/users', { params });
      if (res.data.success) {
        setUsers(res.data.users || []);
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search, role, status]);

  const openStatusModal = (user, desiredStatus) => {
    setTargetUser(user);
    setNewStatus(desiredStatus);
    setSuspensionReason('');
    setStatusModalOpen(true);
  };

  const handleConfirmStatusChange = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      const res = await api.patch(`/admin/users/${targetUser._id}/status`, {
        status: newStatus,
        suspensionReason,
      });

      if (res.data.success) {
        setStatusModalOpen(false);
        fetchUsers();
      }
    } catch (err) {
      console.error('Status change failed:', err);
      alert(err.response?.data?.message || 'Failed to update user status.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-serif font-bold text-navy-950">
          User Account Governance
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Manage registered clients and advocates, review account standing, and execute suspension or reactivation actions.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
          />
        </div>

        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
        >
          <option value="">All Roles</option>
          <option value="client">Clients Only</option>
          <option value="lawyer">Lawyers Only</option>
          <option value="admin">Administrators</option>
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
        >
          <option value="">All Statuses</option>
          <option value="active">Active Only</option>
          <option value="suspended">Suspended Only</option>
        </select>
      </div>

      {/* Users Table */}
      {loading ? (
        <LoadingSpinner message="Querying platform users..." />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">User Name</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Created</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => {
                const isActive = u.status === 'active';
                const isAdmin = u.role === 'admin';
                return (
                  <tr key={u._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-bold text-navy-950">{u.name}</td>
                    <td className="px-6 py-4 text-slate-600">
                      <div>{u.email}</div>
                      <div className="text-[10px] text-slate-400">{u.phone}</div>
                    </td>
                    <td className="px-6 py-4 capitalize font-semibold text-slate-800">{u.role}</td>
                    <td className="px-6 py-4"><Badge status={u.status} /></td>
                    <td className="px-6 py-4 text-slate-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right">
                      {!isAdmin && (
                        isActive ? (
                          <button
                            onClick={() => openStatusModal(u, 'suspended')}
                            className="px-3 py-1 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-[11px] font-semibold"
                          >
                            Suspend
                          </button>
                        ) : (
                          <button
                            onClick={() => openStatusModal(u, 'active')}
                            className="px-3 py-1 rounded-lg border border-emerald-200 text-emerald-700 hover:bg-emerald-50 text-[11px] font-semibold"
                          >
                            Reactivate
                          </button>
                        )
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Suspend / Reactivate Modal */}
      <Modal
        isOpen={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        title={newStatus === 'suspended' ? 'Suspend User Account' : 'Reactivate User Account'}
      >
        <form onSubmit={handleConfirmStatusChange} className="space-y-4">
          <p className="text-xs text-slate-600">
            {newStatus === 'suspended'
              ? `You are preparing to suspend the account for ${targetUser?.name} (${targetUser?.email}). This will immediately revoke their access to login and actions.`
              : `You are preparing to reactivate the account for ${targetUser?.name} (${targetUser?.email}).`}
          </p>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Recorded Administrative Reason *
            </label>
            <textarea
              rows="3"
              required
              value={suspensionReason}
              onChange={(e) => setSuspensionReason(e.target.value)}
              placeholder="e.g. Terms of Service violation, non-compliance with Bar rules, or client identity verification resolved..."
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
            ></textarea>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={() => setStatusModalOpen(false)}
              className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className={`px-4 py-2 text-xs font-bold rounded-xl text-white disabled:opacity-50 ${
                newStatus === 'suspended'
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {actionLoading ? 'Updating...' : `Confirm ${newStatus === 'suspended' ? 'Suspension' : 'Reactivation'}`}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default UsersManagerPage;
