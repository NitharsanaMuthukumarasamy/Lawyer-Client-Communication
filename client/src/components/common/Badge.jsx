import React from 'react';

const Badge = ({ status, className = '' }) => {
  const normalized = (status || '').toLowerCase().replace(/ /g, '_');

  const getStyle = () => {
    switch (normalized) {
      // Complaint statuses
      case 'submitted':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'responses_pending':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'lawyer_selected':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'in_consultation':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'closed':
        return 'bg-slate-100 text-slate-700 border-slate-300';

      // Lawyer verification & user status
      case 'approved':
      case 'active':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'pending':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'rejected':
      case 'suspended':
        return 'bg-rose-50 text-rose-700 border-rose-200';

      // Appointments
      case 'confirmed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'completed':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'cancelled':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'rescheduled':
        return 'bg-orange-50 text-orange-700 border-orange-200';

      // Urgency
      case 'low':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'medium':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'high':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'critical':
        return 'bg-rose-50 text-rose-700 border-rose-300 font-semibold animate-pulse';

      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const formatText = (text) => {
    if (!text) return '';
    return text
      .split('_')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStyle()} ${className}`}
    >
      <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-current opacity-70"></span>
      {formatText(status)}
    </span>
  );
};

export default Badge;
