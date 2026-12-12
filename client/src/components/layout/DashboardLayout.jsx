import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Scale,
  LayoutDashboard,
  FilePlus,
  Files,
  Calendar,
  Bot,
  Bell,
  UserCheck,
  Settings,
  LogOut,
  Menu,
  X,
  Briefcase,
  AlertTriangle,
  Clock,
  Shield,
  Users,
  FileText,
  Activity,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import Badge from '../common/Badge';

const DashboardLayout = () => {
  const { user, lawyerProfile, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getClientNav = () => [
    { name: 'My Dashboard', path: '/client/dashboard', icon: LayoutDashboard },
    { name: 'Submit a Complaint', path: '/client/complaints/new', icon: FilePlus },
    { name: 'My Complaints', path: '/client/complaints', icon: Files },
    { name: 'Appointments', path: '/client/appointments', icon: Calendar },
    { name: 'AI Legal Assistant', path: '/client/ai-assistant', icon: Bot, highlight: true },
    { name: 'Notifications', path: '/client/notifications', icon: Bell, badge: unreadCount },
    { name: 'Profile Settings', path: '/client/profile', icon: Settings },
  ];

  const getLawyerNav = () => [
    { name: 'Overview', path: '/lawyer/dashboard', icon: LayoutDashboard },
    { name: 'Incoming Complaints', path: '/lawyer/incoming', icon: Files },
    { name: 'Accepted Cases', path: '/lawyer/cases', icon: Briefcase },
    { name: 'Availability Calendar', path: '/lawyer/availability', icon: Clock },
    { name: 'Consultations', path: '/lawyer/appointments', icon: Calendar },
    { name: 'Profile & Practice', path: '/lawyer/profile', icon: Settings },
    { name: 'Notifications', path: '/lawyer/notifications', icon: Bell, badge: unreadCount },
  ];

  const getAdminNav = () => [
    { name: 'Overview', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Lawyer Verification', path: '/admin/lawyers', icon: UserCheck },
    { name: 'Complaints Oversight', path: '/admin/complaints', icon: FileText },
    { name: 'Appointments Oversight', path: '/admin/appointments', icon: Calendar },
    { name: 'User Management', path: '/admin/users', icon: Users },
    { name: 'Audit Logs', path: '/admin/audit-logs', icon: Activity },
  ];

  const getNavItems = () => {
    if (!user) return [];
    if (user.role === 'admin') return getAdminNav();
    if (user.role === 'lawyer') return getLawyerNav();
    return getClientNav();
  };

  const navItems = getNavItems();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between bg-navy-950 text-white px-4 py-3 border-b border-navy-800">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 bg-navy-800 text-gold-500 rounded">
            <Scale className="w-5 h-5" />
          </div>
          <span className="font-serif font-bold text-lg">JurisLink</span>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-navy-800"
        >
          {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar for Desktop & Mobile Overlay */}
      <aside
        className={`${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 fixed md:sticky top-0 z-40 h-screen w-64 bg-navy-950 text-slate-300 flex flex-col border-r border-navy-900 transition-transform duration-200 ease-in-out shrink-0`}
      >
        {/* Brand */}
        <div className="p-5 border-b border-navy-900 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2.5">
            <div className="p-2 bg-navy-900 border border-gold-500/40 text-gold-500 rounded-lg">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif font-bold text-lg tracking-tight text-white leading-tight">
                Juris<span className="text-gold-500">Link</span>
              </h1>
              <p className="text-[10px] text-slate-400 font-medium tracking-wide uppercase">
                {user?.role === 'admin'
                  ? 'Admin Portal'
                  : user?.role === 'lawyer'
                  ? 'Lawyer Portal'
                  : 'Client Portal'}
              </p>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Card */}
        <div className="px-4 py-3 border-b border-navy-900/80 bg-navy-900/30">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-full bg-navy-800 border border-gold-500/40 flex items-center justify-center text-gold-400 font-bold text-sm shrink-0">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="overflow-hidden">
              <div className="text-sm font-semibold text-white truncate">{user?.name}</div>
              <div className="text-xs text-slate-400 capitalize flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                <span>{user?.role}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isHighlight = item.highlight;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? isHighlight
                        ? 'bg-gold-500 text-navy-950 font-semibold shadow-md'
                        : 'bg-navy-800 text-white font-semibold shadow-sm'
                      : isHighlight
                      ? 'text-gold-400 hover:bg-gold-500/10'
                      : 'text-slate-400 hover:text-white hover:bg-navy-900/60'
                  }`
                }
              >
                <div className="flex items-center space-x-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.name}</span>
                </div>
                {item.badge > 0 && (
                  <span className="inline-flex items-center justify-center px-2 py-0.5 text-xs font-bold bg-rose-600 text-white rounded-full">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer with Logout */}
        <div className="p-3 border-t border-navy-900">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between shadow-xs">
          <div className="flex items-center space-x-2 text-xs text-slate-500">
            <Link to="/" className="hover:text-navy-900">JurisLink</Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="capitalize text-slate-900 font-medium">{user?.role} Portal</span>
          </div>

          <div className="flex items-center space-x-3">
            <Link
              to="/"
              className="text-xs text-slate-600 hover:text-navy-900 font-medium px-2 py-1 rounded hover:bg-slate-100 transition-colors"
            >
              Public Website &rarr;
            </Link>
            <div className="h-4 w-px bg-slate-200"></div>
            <Badge status={user?.status || 'active'} />
          </div>
        </header>

        {/* Lawyer Verification Alert Banner */}
        {user?.role === 'lawyer' && lawyerProfile?.verificationStatus === 'pending' && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-3 sm:px-6">
            <div className="flex items-start sm:items-center space-x-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5 sm:mt-0" />
              <div className="text-sm text-amber-800">
                <strong className="font-semibold">Bar Verification Pending:</strong> Your Bar Registration (
                {lawyerProfile.barRegistrationNumber}) is currently being reviewed by platform administrators. Once approved, you will be able to review incoming complaints and accept cases.
              </div>
            </div>
          </div>
        )}

        {user?.role === 'lawyer' && lawyerProfile?.verificationStatus === 'rejected' && (
          <div className="bg-rose-50 border-b border-rose-200 px-4 py-3 sm:px-6">
            <div className="flex items-start sm:items-center space-x-3">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5 sm:mt-0" />
              <div className="text-sm text-rose-800">
                <strong className="font-semibold">Bar Verification Rejected:</strong> {lawyerProfile.rejectionReason || 'Bar Council record could not be confirmed.'}. Please review your Bar registration in{' '}
                <Link to="/lawyer/profile" className="underline font-semibold">
                  Profile Management
                </Link>.
              </div>
            </div>
          </div>
        )}

        {/* Outlet Page Content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
