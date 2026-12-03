import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  ShieldCheck,
  MapPin,
  IndianRupee,
  Save,
  CheckCircle,
  AlertCircle,
  Award,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const LawyerProfilePage = () => {
  const { lawyerProfile, updateLawyerProfile } = useAuth();
  const [formData, setFormData] = useState({
    qualifications: '',
    specialization: 'Civil Disputes',
    yearsOfExperience: '',
    city: '',
    state: '',
    consultationFee: '',
    bio: '',
    isAvailable: true,
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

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

  useEffect(() => {
    if (lawyerProfile) {
      setFormData({
        qualifications: lawyerProfile.qualifications || '',
        specialization: lawyerProfile.specialization || 'Civil Disputes',
        yearsOfExperience: lawyerProfile.yearsOfExperience || '',
        city: lawyerProfile.location?.city || '',
        state: lawyerProfile.location?.state || '',
        consultationFee: lawyerProfile.consultationFee || '',
        bio: lawyerProfile.bio || '',
        isAvailable: lawyerProfile.isAvailable !== undefined ? lawyerProfile.isAvailable : true,
      });
    }
  }, [lawyerProfile]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const res = await api.patch('/lawyer/profile', {
        ...formData,
        yearsOfExperience: Number(formData.yearsOfExperience),
        consultationFee: Number(formData.consultationFee),
      });

      if (res.data.success) {
        updateLawyerProfile(res.data.profile);
        setSuccess('Advocate profile updated successfully.');
      }
    } catch (err) {
      console.error('Profile update failed:', err);
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-bold text-navy-950">
          Chambers & Practice Management
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Update your public profile, fee schedule, jurisdiction, and consultation availability.
        </p>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center space-x-2">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Bar Verification Status Card */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
            Bar Council Registration Number
          </div>
          <div className="text-lg font-mono font-bold text-navy-950 mt-0.5">
            {lawyerProfile?.barRegistrationNumber || 'Not configured'}
          </div>
        </div>

        <span className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
          lawyerProfile?.verificationStatus === 'approved'
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
            : lawyerProfile?.verificationStatus === 'pending'
            ? 'bg-amber-50 text-amber-800 border-amber-200'
            : 'bg-rose-50 text-rose-800 border-rose-200'
        }`}>
          <ShieldCheck className="w-4 h-4" />
          <span className="capitalize">{lawyerProfile?.verificationStatus || 'Unknown'} Status</span>
        </span>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Qualifications & Law Degrees *
            </label>
            <input
              type="text"
              name="qualifications"
              required
              value={formData.qualifications}
              onChange={handleChange}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Primary Practice Specialization *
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
              Years of Trial / Practice Experience *
            </label>
            <input
              type="number"
              min="0"
              name="yearsOfExperience"
              required
              value={formData.yearsOfExperience}
              onChange={handleChange}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Initial Consultation Fee (₹ INR) *
            </label>
            <input
              type="number"
              min="0"
              name="consultationFee"
              required
              value={formData.consultationFee}
              onChange={handleChange}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              City of Practice *
            </label>
            <input
              type="text"
              name="city"
              required
              value={formData.city}
              onChange={handleChange}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              State / Union Territory *
            </label>
            <input
              type="text"
              name="state"
              required
              value={formData.state}
              onChange={handleChange}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Professional Biography & Trial Experience Summary *
          </label>
          <textarea
            name="bio"
            rows="5"
            required
            value={formData.bio}
            onChange={handleChange}
            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900 leading-relaxed"
          ></textarea>
        </div>

        {/* Availability Toggle */}
        <div className="pt-2 border-t border-slate-100">
          <label className="flex items-center space-x-3 cursor-pointer">
            <input
              type="checkbox"
              name="isAvailable"
              checked={formData.isAvailable}
              onChange={handleChange}
              className="rounded border-slate-300 text-navy-900 focus:ring-navy-900 w-4 h-4"
            />
            <span className="text-xs font-medium text-slate-800">
              Active for new complaint matches (Uncheck if taking sabbatical or court vacation)
            </span>
          </label>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs shadow-sm transition-all disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{loading ? 'Saving Profile...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default LawyerProfilePage;
