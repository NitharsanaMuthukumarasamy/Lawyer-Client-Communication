import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FilePlus,
  Upload,
  AlertCircle,
  CheckCircle,
  FileText,
  X,
  HelpCircle,
  Shield,
  ArrowRight,
} from 'lucide-react';
import api from '../../services/api';

const MAX_DOCUMENT_SIZE = 5 * 1024 * 1024;

const SubmitComplaintPage = () => {
  const [formData, setFormData] = useState({
    title: '',
    legalCategory: 'Property Disputes',
    description: '',
    city: '',
    state: '',
    urgency: 'medium',
    incidentDate: '',
    consentGiven: false,
  });
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const legalCategories = [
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

  const urgencyLevels = [
    { id: 'low', label: 'Low', desc: 'General advisory, non-urgent' },
    { id: 'medium', label: 'Medium', desc: 'Standard legal deadline' },
    { id: 'high', label: 'High', desc: 'Notice received or active dispute' },
    { id: 'critical', label: 'Critical', desc: 'Arrest apprehension or eviction' },
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (files.length + selectedFiles.length > 5) {
      setError('You can upload a maximum of 5 supporting documents.');
      return;
    }

    const oversizedFile = selectedFiles.find((file) => file.size > MAX_DOCUMENT_SIZE);
    if (oversizedFile) {
      setError(`"${oversizedFile.name}" exceeds the 5MB file size limit.`);
      return;
    }

    setFiles((prev) => [...prev, ...selectedFiles]);
    setError('');
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.consentGiven) {
      setError('Please accept the consent terms to proceed with filing.');
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('legalCategory', formData.legalCategory);
      data.append('description', formData.description);
      data.append('city', formData.city);
      data.append('state', formData.state);
      data.append('urgency', formData.urgency);
      if (formData.incidentDate) {
        data.append('incidentDate', formData.incidentDate);
      }
      data.append('consentGiven', 'true');

      files.forEach((file) => {
        data.append('documents', file);
      });

      const res = await api.post('/complaints', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        navigate(`/client/complaints/${res.data.complaint._id}`);
      }
    } catch (err) {
      console.error('Complaint submission failed:', err);
      setError(err.response?.data?.message || 'Failed to submit complaint. Please check your inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-serif font-bold text-navy-950">
          Submit a New Legal Complaint
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Provide accurate facts regarding your dispute. Eligible, verified advocates will evaluate your matter and respond with legal representation proposals.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        {/* Title & Category */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Complaint Subject / Title *
            </label>
            <input
              type="text"
              name="title"
              required
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Unauthorized Commercial Construction on Ancestral Residential Plot"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Legal Category *
            </label>
            <select
              name="legalCategory"
              value={formData.legalCategory}
              onChange={handleChange}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
            >
              {legalCategories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Detailed Description */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
            <span>Detailed Factual Description *</span>
            <span className="text-[10px] text-slate-400 font-normal">State chronological events, dates, parties, and relief requested</span>
          </label>
          <textarea
            name="description"
            rows="6"
            required
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe what occurred, relevant dates, any notices received, and what specific legal outcome or remedy you wish to seek..."
            className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900 leading-relaxed"
          ></textarea>
        </div>

        {/* Jurisdiction & Incident Date */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              City / District *
            </label>
            <input
              type="text"
              name="city"
              required
              value={formData.city}
              onChange={handleChange}
              placeholder="e.g. New Delhi"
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
              placeholder="e.g. Delhi"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Date of Incident (Optional)
            </label>
            <input
              type="date"
              name="incidentDate"
              value={formData.incidentDate}
              onChange={handleChange}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-900"
            />
          </div>
        </div>

        {/* Urgency Level */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">
            Case Urgency Level *
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {urgencyLevels.map((lvl) => (
              <label
                key={lvl.id}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  formData.urgency === lvl.id
                    ? 'border-navy-900 bg-navy-50/60 ring-2 ring-navy-900'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="urgency"
                  value={lvl.id}
                  checked={formData.urgency === lvl.id}
                  onChange={handleChange}
                  className="sr-only"
                />
                <div className="font-bold text-xs capitalize text-slate-900">{lvl.label}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">{lvl.desc}</div>
              </label>
            ))}
          </div>
        </div>

        {/* Supporting Documents Upload */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Supporting Evidence & Documents (Optional - Max 5 files, 5MB each)
          </label>
          <div className="border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center hover:bg-slate-50/50 transition-colors">
            <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <div className="text-xs text-slate-600">
              <label className="text-navy-900 font-bold hover:underline cursor-pointer">
                <span>Upload case files</span>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>{' '}
              or drag and drop
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              Accepted: PDF, DOC, DOCX, JPG, PNG
            </p>
          </div>

          {files.length > 0 && (
            <div className="mt-3 space-y-1.5">
              {files.map((file, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                >
                  <div className="flex items-center space-x-2 truncate">
                    <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate text-slate-700">{file.name}</span>
                    <span className="text-[10px] text-slate-400">({(file.size / 1024).toFixed(0)} KB)</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFile(idx)}
                    className="text-slate-400 hover:text-rose-600 p-1"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Consent Checkbox */}
        <div className="pt-2">
          <label className="flex items-start space-x-3 cursor-pointer">
            <input
              type="checkbox"
              name="consentGiven"
              required
              checked={formData.consentGiven}
              onChange={handleChange}
              className="mt-0.5 rounded border-slate-300 text-navy-900 focus:ring-navy-900"
            />
            <span className="text-xs text-slate-600 leading-relaxed">
              I certify that the facts provided above are true to the best of my knowledge. I grant consent for JurisLink to share this initial grievance brief with verified advocates in my practice area for case evaluation and consultation proposal purposes.
            </span>
          </label>
        </div>

        {/* Submit Button */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-3">
          <button
            type="button"
            onClick={() => navigate('/client/complaints')}
            className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50"
          >
            <span>{loading ? 'Transmitting Complaint...' : 'Submit Complaint for Review'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default SubmitComplaintPage;
