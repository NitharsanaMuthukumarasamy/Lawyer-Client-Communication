import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Scale, Lock, Mail, AlertCircle, ArrowRight, Shield, User, Briefcase } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      if (result.user.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (result.user.role === 'lawyer') {
        navigate('/lawyer/dashboard');
      } else {
        navigate('/client/dashboard');
      }
    } else {
      setError(result.message || 'Invalid email or password.');
    }
  };

  const handleFillDemo = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl shadow-xl border border-slate-200/90">
        <div className="text-center">
          <Link to="/" className="inline-flex p-3 bg-navy-950 text-gold-400 rounded-2xl mb-4 shadow-md">
            <Scale className="w-8 h-8" />
          </Link>
          <h2 className="text-2xl font-serif font-bold text-navy-950 tracking-tight">
            Sign in to JurisLink
          </h2>
          <p className="mt-2 text-xs text-slate-500">
            Access your secure legal consultation dashboard
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900 focus:border-navy-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900 focus:border-navy-900"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 px-4 border border-transparent rounded-xl shadow-sm text-xs font-bold text-navy-950 bg-gradient-to-r from-gold-400 to-gold-500 hover:from-gold-300 hover:to-gold-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gold-500 disabled:opacity-50 transition-all flex items-center justify-center space-x-2"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In to Dashboard'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        {/* Quick Demo Credentials Panel */}
        <div className="pt-6 border-t border-slate-100">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-3 text-center">
            Quick Fill Demo Credentials
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleFillDemo('sunita.client@gmail.com', 'Client@123456')}
              className="px-2 py-2 text-[10px] font-medium rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-center transition-colors flex flex-col items-center"
            >
              <User className="w-3.5 h-3.5 mb-1 text-slate-600" />
              <span>Client</span>
            </button>
            <button
              type="button"
              onClick={() => handleFillDemo('vikram.lawyer@jurislink.legal', 'Lawyer@123456')}
              className="px-2 py-2 text-[10px] font-medium rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-center transition-colors flex flex-col items-center"
            >
              <Briefcase className="w-3.5 h-3.5 mb-1 text-gold-600" />
              <span>Lawyer</span>
            </button>
            <button
              type="button"
              onClick={() => handleFillDemo('admin@lawyerclient.local', 'Admin@123456')}
              className="px-2 py-2 text-[10px] font-medium rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-center transition-colors flex flex-col items-center"
            >
              <Shield className="w-3.5 h-3.5 mb-1 text-navy-800" />
              <span>Admin</span>
            </button>
          </div>
        </div>

        {/* Registration links */}
        <div className="pt-4 text-center text-xs text-slate-500 space-y-1">
          <div>
            Need an account?{' '}
            <Link to="/register/client" className="text-navy-900 font-semibold hover:underline">
              Register as Client
            </Link>
          </div>
          <div>
            Are you an advocate?{' '}
            <Link to="/register/lawyer" className="text-gold-700 font-semibold hover:underline">
              Join Lawyer Network
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
