import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CheckCircle,
  Clock,
  MapPin,
  Calendar,
  AlertCircle,
  FileText,
  User,
  ArrowRight,
} from 'lucide-react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const AcceptedCasesPage = () => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCases = async () => {
      try {
        setLoading(true);
        const res = await api.get('/lawyer/cases');
        if (res.data.success) {
          setCases(res.data.cases);
        }
      } catch (err) {
        console.error('Failed to load accepted cases:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCases();
  }, []);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-serif font-bold text-navy-950">
          Accepted Matters & Engagements
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Track cases you have accepted, monitor client selection decisions, and review preliminary strategy notes.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner message="Retrieving your accepted matters..." />
      ) : cases.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No accepted matters yet"
          description="Review incoming client briefs in your field and submit proposals to build your active case portfolio."
          actionLabel="View Incoming Briefs"
          onAction={() => window.location.assign('/lawyer/incoming')}
        />
      ) : (
        <div className="space-y-4">
          {cases.map((c) => (
            <div
              key={c._id}
              className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200 shadow-sm space-y-4 hover:border-slate-300 transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2.5">
                  <span className="font-mono text-xs font-bold text-navy-950 bg-slate-100 px-2.5 py-0.5 rounded">
                    {c.referenceId}
                  </span>
                  <Badge status={c.status} />
                  {c.isSelectedByClient ? (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 flex items-center space-x-1">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Selected by Client</span>
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                      Comparison in Progress
                    </span>
                  )}
                </div>

                <div className="text-xs text-slate-400">
                  Responded on {new Date(c.myRespondedAt).toLocaleDateString()}
                </div>
              </div>

              <div>
                <h3 className="text-base sm:text-lg font-serif font-bold text-slate-900 mb-1">
                  {c.title}
                </h3>
                <div className="text-xs text-slate-500 flex items-center space-x-3 mb-3">
                  <span>Category: <strong className="text-slate-800">{c.legalCategory}</strong></span>
                  <span>Jurisdiction: <strong className="text-slate-800">{c.city}, {c.state}</strong></span>
                  {c.client && (
                    <span>Client: <strong className="text-navy-900">{c.client.name}</strong></span>
                  )}
                </div>

                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  {c.description}
                </p>
              </div>

              {/* Strategy Note */}
              {c.myResponseNote && (
                <div className="p-3.5 rounded-xl bg-indigo-50/50 border border-indigo-100 text-xs">
                  <span className="text-indigo-900 font-bold block mb-0.5">Your Transmitted Strategy:</span>
                  <p className="text-slate-700 italic">"{c.myResponseNote}"</p>
                </div>
              )}

              {/* Action Bar */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  {c.isSelectedByClient
                    ? 'Client has selected your chambers for consultation scheduling.'
                    : 'Awaiting client lawyer selection decision.'}
                </span>

                {c.isSelectedByClient && (
                  <Link
                    to="/lawyer/appointments"
                    className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-navy-900 text-white hover:bg-navy-800 transition-colors"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>View Scheduled Consultation</span>
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AcceptedCasesPage;
