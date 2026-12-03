import React from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  UserCheck,
  Send,
  Sparkles,
  CheckCircle,
  Calendar,
  Video,
  ShieldCheck,
  ArrowRight,
  Clock,
  HelpCircle,
} from 'lucide-react';

const HowItWorksPage = () => {
  const detailedStages = [
    {
      num: '1',
      title: 'Registration & Verification',
      role: 'Client & Lawyer',
      desc: 'Clients register with basic contact details. Legal advocates submit their official State Bar Council enrollment number, qualifications, specialization, and practice location. Admin verifies each advocate before they can participate.',
      icon: UserCheck,
    },
    {
      num: '2',
      title: 'Private Complaint Submission',
      role: 'Client',
      desc: 'Client describes their legal matter, specifies urgency level, attaches supporting documents (invoices, agreements, deeds), and provides consent. A unique tracking reference ID (e.g. CMP-20251019-XXXX) is generated.',
      icon: FileText,
    },
    {
      num: '3',
      title: 'Matching & Advocate Review',
      role: 'Verified Lawyers',
      desc: 'Approved advocates matching the practice area receive real-time notifications. Each lawyer reviews the initial brief and decides independently whether to Accept or Reject the matter with a professional preliminary note.',
      icon: Send,
    },
    {
      num: '4',
      title: 'AI Grounded Comparison',
      role: 'AI Engine',
      desc: 'If multiple advocates accept the complaint, JurisLink AI objectively compares the accepted candidates by certified specialization relevance, trial experience years, disclosed fees, and location convenience.',
      icon: Sparkles,
    },
    {
      num: '5',
      title: 'Client Selection & Rejection',
      role: 'Client',
      desc: 'The client reviews the comparative breakdown and selects their preferred counsel. If they reject a specific candidate, the complaint remains active and available for other eligible lawyers.',
      icon: CheckCircle,
    },
    {
      num: '6',
      title: 'Real-Time Consultation Booking',
      role: 'Client & Lawyer',
      desc: 'The selected advocate publishes their available calendar slots. The client reserves a slot, which is locked atomically to prevent double booking. Meeting links and confirmations are generated immediately.',
      icon: Calendar,
    },
  ];

  return (
    <div className="bg-slate-50 text-slate-800 py-12 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center mb-16">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-gold-50 border border-gold-300 text-gold-800 text-xs font-semibold mb-4">
            <Clock className="w-3.5 h-3.5" />
            <span>End-to-End Workflow</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-navy-950 tracking-tight">
            How JurisLink Works
          </h1>
          <p className="mt-4 text-base text-slate-600 leading-relaxed font-light">
            A comprehensive overview of our automated, transparent process from initial case submission to completed legal consultation.
          </p>
        </div>

        {/* Interactive Step-by-Step Timeline */}
        <div className="space-y-8 mb-20 max-w-4xl mx-auto">
          {detailedStages.map((stage, idx) => {
            const Icon = stage.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row gap-6 items-start hover:border-gold-500/50 transition-all"
              >
                <div className="flex sm:flex-col items-center justify-between w-full sm:w-auto shrink-0">
                  <div className="w-12 h-12 rounded-xl bg-navy-900 text-gold-400 flex items-center justify-center font-serif font-bold text-lg">
                    {stage.num}
                  </div>
                  <span className="sm:mt-2 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                    {stage.role}
                  </span>
                </div>

                <div className="flex-1">
                  <h3 className="text-lg font-serif font-bold text-slate-900 mb-2">
                    {stage.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {stage.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Consultation Policies */}
        <div className="bg-navy-950 text-white rounded-3xl p-8 sm:p-12 mb-16 shadow-xl">
          <div className="max-w-3xl mx-auto text-center mb-8">
            <ShieldCheck className="w-10 h-10 text-gold-400 mx-auto mb-4" />
            <h3 className="text-2xl font-serif font-bold text-white">
              Consultation Safeguards & Guarantees
            </h3>
            <p className="mt-2 text-sm text-slate-300 font-light">
              Built-in business rules ensure a seamless experience for both parties.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-300">
            <div className="p-4 rounded-xl bg-navy-900/60 border border-navy-800">
              <strong className="block text-white font-semibold text-sm mb-1">Atomic Slot Locking</strong>
              Guarantees that once a client selects an available consultation slot, it is reserved exclusively, preventing double booking or overlapping appointments.
            </div>
            <div className="p-4 rounded-xl bg-navy-900/60 border border-navy-800">
              <strong className="block text-white font-semibold text-sm mb-1">Flexible Rescheduling</strong>
              Consultations can be rescheduled or cancelled with documented reasons, automatically releasing slots back to the lawyer's calendar.
            </div>
            <div className="p-4 rounded-xl bg-navy-900/60 border border-navy-800">
              <strong className="block text-white font-semibold text-sm mb-1">Manual Completion Status</strong>
              Appointments are marked completed only after the actual session occurs, rather than automatically expiring when time passes.
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link
            to="/register/client"
            className="inline-flex items-center space-x-2 px-8 py-3.5 rounded-xl bg-navy-900 text-white hover:bg-navy-800 font-semibold text-sm shadow-md transition-all"
          >
            <span>Get Started as a Client</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HowItWorksPage;
