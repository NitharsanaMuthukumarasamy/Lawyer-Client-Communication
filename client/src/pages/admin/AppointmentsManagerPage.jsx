import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Video, User, Briefcase, IndianRupee } from 'lucide-react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const AppointmentsManagerPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        setLoading(true);
        const res = await api.get('/admin/appointments');
        if (res.data.success) {
          setAppointments(res.data.appointments || []);
        }
      } catch (err) {
        console.error('Failed to load admin appointments:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-serif font-bold text-navy-950">
          Platform Appointments & Consultations Monitor
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Track all confirmed, completed, and rescheduled consultation sessions between clients and legal advocates.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner message="Querying platform appointment records..." />
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No consultations recorded"
          description="Consultation appointments will appear here as clients schedule sessions with advocates."
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Reference</th>
                <th className="px-6 py-4">Client</th>
                <th className="px-6 py-4">Advocate</th>
                <th className="px-6 py-4">Schedule</th>
                <th className="px-6 py-4">Mode</th>
                <th className="px-6 py-4">Fee</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {appointments.map((apt) => (
                <tr key={apt._id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-navy-950">{apt.referenceId}</td>
                  <td className="px-6 py-4 font-medium text-slate-900">{apt.client?.name || 'Client'}</td>
                  <td className="px-6 py-4 font-serif font-semibold text-slate-800">{apt.lawyer?.user?.name || 'Advocate'}</td>
                  <td className="px-6 py-4 text-slate-600">
                    <div>{apt.appointmentDate}</div>
                    <div className="text-[10px] text-slate-400">{apt.startTime} - {apt.endTime}</div>
                  </td>
                  <td className="px-6 py-4 capitalize text-slate-600">{apt.meetingType.replace('_', ' ')}</td>
                  <td className="px-6 py-4 font-bold text-slate-900">₹{apt.consultationFee?.toLocaleString('en-IN')}</td>
                  <td className="px-6 py-4"><Badge status={apt.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AppointmentsManagerPage;
