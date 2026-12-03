import React from 'react';
import { Bell, CheckCheck, FileText, Calendar, Shield, Info } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const LawyerNotificationsPage = () => {
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead } = useNotifications();

  const getIcon = (type) => {
    switch (type) {
      case 'complaint_new':
        return <FileText className="w-4 h-4 text-indigo-600" />;
      case 'lawyer_selected':
        return <Shield className="w-4 h-4 text-gold-600" />;
      case 'appointment_booked':
      case 'appointment_cancelled':
      case 'appointment_completed':
        return <Calendar className="w-4 h-4 text-emerald-600" />;
      default:
        return <Bell className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-navy-950">
            Chambers Notifications
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Real-time case assignments, client selections, Bar verification updates, and consultation bookings.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
          >
            <CheckCheck className="w-4 h-4 text-slate-500" />
            <span>Mark all as read</span>
          </button>
        )}
      </div>

      {loading ? (
        <LoadingSpinner message="Loading your notification log..." />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No chambers notifications"
          description="You are caught up! New case assignments and client consultation bookings will appear here."
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm divide-y divide-slate-100 overflow-hidden">
          {notifications.map((n) => (
            <div
              key={n._id}
              onClick={() => !n.isRead && markAsRead(n._id)}
              className={`p-5 transition-colors cursor-pointer flex items-start space-x-4 ${
                !n.isRead ? 'bg-navy-50/30 hover:bg-navy-50/50' : 'hover:bg-slate-50'
              }`}
            >
              <div className="p-2.5 rounded-xl bg-slate-100 shrink-0 mt-0.5">
                {getIcon(n.type)}
              </div>

              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className={`text-xs font-bold ${!n.isRead ? 'text-navy-950' : 'text-slate-700'}`}>
                    {n.title}
                  </h3>
                  <span className="text-[10px] text-slate-400">
                    {new Date(n.createdAt).toLocaleDateString()} {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{n.message}</p>
              </div>

              {!n.isRead && (
                <span className="w-2 h-2 rounded-full bg-navy-800 shrink-0 mt-2"></span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LawyerNotificationsPage;
