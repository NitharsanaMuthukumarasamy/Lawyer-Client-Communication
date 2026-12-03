import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Scale, Bell, User, LogOut, Menu, X, Shield, Briefcase, FileText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { notifications, unreadCount } = useNotifications();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'lawyer') return '/lawyer/dashboard';
    return '/client/dashboard';
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About Us', path: '/about' },
    { name: 'How It Works', path: '/how-it-works' },
    { name: 'Browse Lawyers', path: '/lawyers' },
    { name: 'Contact', path: '/contact' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Brand Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2.5">
              <div className="p-2 bg-navy-900 text-gold-500 rounded-lg shadow-sm">
                <Scale className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold font-serif tracking-tight text-navy-900">
                  Juris<span className="text-gold-600">Link</span>
                </span>
                <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium -mt-1">
                  Legal Consultation Platform
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive(link.path)
                    ? 'text-navy-900 bg-slate-100 font-semibold'
                    : 'text-slate-600 hover:text-navy-900 hover:bg-slate-50'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Right Action / Auth Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                {/* Notifications Bell */}
                <div className="relative">
                  <button
                    onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                    className="p-2 text-slate-600 hover:text-navy-900 hover:bg-slate-100 rounded-full relative transition-colors"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Notification Dropdown */}
                  {notifDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100">
                        <span className="font-semibold text-xs uppercase tracking-wider text-slate-500">
                          Notifications ({unreadCount})
                        </span>
                        <Link
                          to={
                            user.role === 'lawyer'
                              ? '/lawyer/notifications'
                              : user.role === 'admin'
                              ? '/admin/audit-logs'
                              : '/client/notifications'
                          }
                          onClick={() => setNotifDropdownOpen(false)}
                          className="text-xs text-navy-800 font-medium hover:underline"
                        >
                          View All
                        </Link>
                      </div>
                      <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                        {notifications.length === 0 ? (
                          <div className="px-4 py-6 text-center text-xs text-slate-500">
                            No notifications yet
                          </div>
                        ) : (
                          notifications.slice(0, 4).map((n) => (
                            <div
                              key={n._id}
                              className={`px-4 py-3 text-xs hover:bg-slate-50 transition-colors ${
                                !n.isRead ? 'bg-navy-50/40 font-medium' : ''
                              }`}
                            >
                              <div className="text-navy-900 font-semibold mb-0.5">{n.title}</div>
                              <div className="text-slate-600 line-clamp-2">{n.message}</div>
                              <div className="text-[10px] text-slate-400 mt-1">
                                {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Dashboard CTA */}
                <Link
                  to={getDashboardPath()}
                  className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-sm font-medium bg-navy-900 text-white hover:bg-navy-800 shadow-sm transition-all"
                >
                  {user.role === 'admin' ? (
                    <Shield className="w-4 h-4 text-gold-500" />
                  ) : user.role === 'lawyer' ? (
                    <Briefcase className="w-4 h-4 text-gold-500" />
                  ) : (
                    <FileText className="w-4 h-4 text-gold-500" />
                  )}
                  <span>Dashboard</span>
                </Link>

                {/* User Menu */}
                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center space-x-2 pl-2 pr-1 py-1 rounded-full border border-slate-200 hover:border-slate-300 transition-colors"
                  >
                    <span className="text-xs font-semibold text-navy-900 max-w-[120px] truncate">
                      {user.name}
                    </span>
                    <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 text-xs font-bold">
                      {user.name.charAt(0)}
                    </div>
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in slide-in-from-top-2">
                      <div className="px-4 py-2 border-b border-slate-100">
                        <div className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
                          Signed in as
                        </div>
                        <div className="text-xs font-bold text-navy-900 truncate capitalize">
                          {user.role}
                        </div>
                      </div>
                      <Link
                        to={
                          user.role === 'lawyer'
                            ? '/lawyer/profile'
                            : user.role === 'admin'
                            ? '/admin/dashboard'
                            : '/client/profile'
                        }
                        onClick={() => setUserDropdownOpen(false)}
                        className="block px-4 py-2 text-xs text-slate-700 hover:bg-slate-50"
                      >
                        Profile Settings
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center space-x-1.5"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Log Out</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-2.5">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-navy-900 hover:text-navy-800 transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register/client"
                  className="px-4 py-2 text-sm font-medium text-white bg-navy-900 hover:bg-navy-800 rounded-lg shadow-sm transition-all"
                >
                  Register as Client
                </Link>
                <Link
                  to="/register/lawyer"
                  className="px-3.5 py-2 text-sm font-medium text-navy-900 border border-gold-500/80 bg-gold-50/50 hover:bg-gold-100/70 rounded-lg transition-all"
                >
                  Join as Lawyer
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-navy-900 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-6 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-100"
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-4 border-t border-slate-200 flex flex-col space-y-2">
            {isAuthenticated ? (
              <>
                <Link
                  to={getDashboardPath()}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-lg bg-navy-900 text-white font-medium"
                >
                  Go to Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-center px-4 py-2.5 rounded-lg border border-rose-200 text-rose-600 font-medium"
                >
                  Log Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-lg border border-slate-300 text-navy-900 font-medium"
                >
                  Log In
                </Link>
                <Link
                  to="/register/client"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-lg bg-navy-900 text-white font-medium"
                >
                  Register as Client
                </Link>
                <Link
                  to="/register/lawyer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-lg border border-gold-500 bg-gold-50 text-navy-900 font-medium"
                >
                  Join as Lawyer
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
