import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Scale,
  Lock,
  Mail,
  User,
  Phone,
  Briefcase,
  Award,
  MapPin,
  IndianRupee,
  FileText,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Info,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const LawyerRegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    barRegistrationNumber: '',
    qualifications: '',
    specialization: 'Civil Disputes',
    yearsOfExperience: '',
    city: '',
    state: '',
    consultationFee: '',
    bio: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const specializations = [
    'Family Law',
    'Property Disputes',
    'Criminal Law',
    'Civil Disputes',
    'Consumer Complaints',
    'Employment Law',
    'Business and Contract Law',
    'Cybercrime',
    'Other',
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    const result = await register({
      ...formData,
      role: 'lawyer',
      yearsOfExperience: Number(formData.yearsOfExperience),
      consultationFee: Number(formData.consultationFee),
    });
    setLoading(false);

    if (result.success) {
      navigate('/lawyer/dashboard');
    } else {
      setError(result.message || 'Advocate registration failed.');
    }
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 flex items-center justify-center">
      <div className="max-w-2xl w-full bg-white p-8 sm:p-12 rounded-3xl shadow-xl border border-slate-200/90">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex p-3 bg-navy-950 text-gold-400 rounded-2xl mb-4 shadow-md">
            <Scale className="w-8 h-8" />
          </Link>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-navy-950 tracking-tight">
            Advocate Enrollment & Bar Registration
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            Join the verified JurisLink practitioner network to evaluate client briefs in your jurisdiction.
          </p>
        </div>

        {/* Pending Verification Notice */}
        <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start space-x-3">
          <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong className="font-semibold">Compliance Note:</strong> In accordance with Bar Council guidelines, all newly registered advocate profiles remain in <em>Pending Verification</em> status until credentials are confirmed by platform administration.
          </div>
        </div>

        {error && (
          <div className="mb-6 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form className="space-y-6" onSubmit={handleSubmit}>
          {/* Personal & Auth Section */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900 mb-3 border-b border-slate-100 pb-1">
              1. Personal & Authentication Credentials
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name (with Prefix)
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Adv. Rajesh Sharma"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Official Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="advocate@chambers.legal"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 98200 00000"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Bar Council Registration Number
                </label>
                <input
                  type="text"
                  name="barRegistrationNumber"
                  required
                  value={formData.barRegistrationNumber}
                  onChange={handleChange}
                  placeholder="e.g. MAH/1042/2010 or D/741/2008"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Password (min. 6 chars)
                </label>
                <input
                  type="password"
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
                />
              </div>
            </div>
          </div>

          {/* Professional Credentials Section */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900 mb-3 border-b border-slate-100 pb-1">
              2. Professional Qualifications & Practice Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Educational Qualifications
                </label>
                <input
                  type="text"
                  name="qualifications"
                  required
                  value={formData.qualifications}
                  onChange={handleChange}
                  placeholder="e.g. B.A. LL.B (Hons), LL.M in Criminal Law"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Primary Specialization
                </label>
                <select
                  name="specialization"
                  value={formData.specialization}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
                >
                  {specializations.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Years of Active Practice
                </label>
                <input
                  type="number"
                  min="0"
                  name="yearsOfExperience"
                  required
                  value={formData.yearsOfExperience}
                  onChange={handleChange}
                  placeholder="e.g. 10"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Initial Consultation Fee (₹ INR)
                </label>
                <input
                  type="number"
                  min="0"
                  name="consultationFee"
                  required
                  value={formData.consultationFee}
                  onChange={handleChange}
                  placeholder="e.g. 2000"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  City of Practice
                </label>
                <input
                  type="text"
                  name="city"
                  required
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="e.g. Mumbai"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  State / Union Territory
                </label>
                <input
                  type="text"
                  name="state"
                  required
                  value={formData.state}
                  onChange={handleChange}
                  placeholder="e.g. Maharashtra"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Professional Biography & Trial Experience
              </label>
              <textarea
                name="bio"
                rows="4"
                required
                value={formData.bio}
                onChange={handleChange}
                placeholder="Highlight your courts of practice, notable types of litigation handled, and key areas of advisory expertise..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
              ></textarea>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 border border-transparent rounded-xl shadow-md text-xs font-bold text-navy-950 bg-gradient-to-r from-gold-400 to-gold-500 hover:from-gold-300 hover:to-gold-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gold-500 disabled:opacity-50 transition-all flex items-center justify-center space-x-2"
          >
            <span>{loading ? 'Submitting Application...' : 'Submit Advocate Registration Application'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        <div className="pt-6 border-t border-slate-100 text-center text-xs text-slate-500">
          Already enrolled?{' '}
          <Link to="/login" className="text-navy-900 font-semibold hover:underline">
            Sign In to Chambers
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LawyerRegisterPage;
