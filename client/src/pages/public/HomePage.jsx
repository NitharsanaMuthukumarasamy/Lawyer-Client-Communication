import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Scale,
  Shield,
  Bot,
  Calendar,
  CheckCircle,
  FileText,
  Users,
  ChevronDown,
  ArrowRight,
  Award,
  Lock,
  Clock,
  Sparkles,
  Building,
  Briefcase,
  Home as HomeIcon,
  ShoppingBag,
  Cpu,
} from 'lucide-react';

const HomePage = () => {
  const [openFaq, setOpenFaq] = useState(null);

  const categories = [
    {
      name: 'Property Disputes',
      desc: 'Boundary encroachment, land title verification, partition suits, builder-buyer disputes, and tenancy matters.',
      icon: HomeIcon,
      query: 'Property Disputes',
    },
    {
      name: 'Criminal Law',
      desc: 'Anticipatory bail, trial defense, FIR quashing, economic offenses, and criminal revision proceedings.',
      icon: Shield,
      query: 'Criminal Law',
    },
    {
      name: 'Family & Matrimonial',
      desc: 'Mutual consent divorce, contested matrimonial litigation, child custody, maintenance, and domestic disputes.',
      icon: Users,
      query: 'Family Law',
    },
    {
      name: 'Cybercrime & IT Law',
      desc: 'Online financial fraud, identity theft, unauthorized transactions, data protection, and IT Act proceedings.',
      icon: Cpu,
      query: 'Cybercrime',
    },
    {
      name: 'Business & Commercial',
      desc: 'Vendor contracts, partnership disputes, non-disclosure agreements, commercial debt recovery, and arbitration.',
      icon: Building,
      query: 'Business and Contract Law',
    },
    {
      name: 'Consumer Complaints',
      desc: 'Deficiency in services, defective products, insurance claim repudiations, and consumer forum litigation.',
      icon: ShoppingBag,
      query: 'Consumer Complaints',
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'Submit Your Case Privately',
      desc: 'Explain your legal challenge in your own words. Choose the category, specify jurisdiction, and optionally upload supporting documents.',
      icon: FileText,
    },
    {
      step: '02',
      title: 'Receive Advocate Proposals',
      desc: 'Verified lawyers in your practice area evaluate the complaint. Lawyers accept cases they can represent and propose initial legal strategies.',
      icon: Users,
    },
    {
      step: '03',
      title: 'Compare with AI Assistance',
      desc: 'Our AI compares actual accepted lawyers by Bar credentials, experience, fees, and location to shortlist the most suitable counsel.',
      icon: Sparkles,
    },
    {
      step: '04',
      title: 'Book Consultation Slot',
      desc: 'Select your preferred lawyer and choose a real-time consultation slot. Receive immediate confirmation with video meeting details.',
      icon: Calendar,
    },
  ];

  const faqs = [
    {
      q: 'How does JurisLink verify participating lawyers?',
      a: 'Every advocate who registers must submit their official State Bar Council enrollment number, qualifications, and practice jurisdiction. Our administrative compliance team validates these details before an advocate is granted access to review client complaints.',
    },
    {
      q: 'Is my complaint information confidential?',
      a: 'Yes. Your complaint details, identity, and uploaded documents are strictly private. They are never published on the public web. Only verified lawyers eligible for your specific matter can review the initial case brief.',
    },
    {
      q: 'How does the AI Lawyer Comparison work?',
      a: 'When multiple lawyers accept your complaint, our AI reads their actual database profiles (Bar verification, years of trial practice, specialization relevance, location, and fees) to generate an objective comparative analysis without hallucinating or inventing data.',
    },
    {
      q: 'Does JurisLink provide formal legal advice directly?',
      a: 'No. JurisLink is a legal technology platform providing workflow coordination and comparison tools. Legal advice and consultation are provided strictly by the independent, verified advocates whom you choose to book.',
    },
    {
      q: 'Can I cancel or reschedule a consultation?',
      a: 'Yes. Both clients and lawyers can cancel or reschedule upcoming appointments via their dedicated dashboard prior to the consultation slot.',
    },
  ];

  return (
    <div className="bg-slate-50 text-slate-800">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-navy-950 via-navy-900 to-navy-950 text-white pt-16 pb-24 lg:pt-24 lg:pb-32">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#D4AF37_1px,transparent_1px)] [background-size:24px_24px]"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-navy-800/80 border border-gold-500/40 text-gold-400 text-xs font-semibold mb-6 shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Next-Gen Legal Consultation Management</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-serif tracking-tight text-white leading-tight">
              Connect with Verified Lawyers. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold-300 via-gold-400 to-amber-200">
                Empowered by Intelligent AI.
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto font-light">
              Submit your legal complaint privately, receive tailored proposals from specialized Bar-verified advocates, compare options with our AI assistant, and schedule guaranteed consultations.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/register/client"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3.5 rounded-xl font-medium text-navy-950 bg-gradient-to-r from-gold-400 to-gold-500 hover:from-gold-300 hover:to-gold-400 shadow-lg shadow-gold-900/20 transition-all text-sm font-semibold"
              >
                <span>Find the Right Lawyer</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/how-it-works"
                className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 rounded-xl font-medium text-slate-200 bg-navy-800/60 hover:bg-navy-800 border border-slate-700 transition-all text-sm"
              >
                See How It Works
              </Link>
            </div>

            {/* Credibility Badges */}
            <div className="mt-14 pt-8 border-t border-navy-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-slate-400 font-medium">
              <div className="flex items-center justify-center space-x-2">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span>100% Bar-Verified Advocates</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <Lock className="w-4 h-4 text-gold-400" />
                <span>Confidential Case Submission</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <Bot className="w-4 h-4 text-sky-400" />
                <span>AI Grounded Comparison</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <Clock className="w-4 h-4 text-purple-400" />
                <span>Direct Slot Booking</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Specialization Categories */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-xs uppercase tracking-wider font-bold text-navy-800 mb-2">Practice Areas</h2>
            <h3 className="text-3xl font-serif font-bold text-slate-900 tracking-tight">
              Specialized Legal Support for Every Situation
            </h3>
            <p className="mt-3 text-sm text-slate-600">
              Browse advocates specializing in specific state and central jurisdictions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat, idx) => {
              const Icon = cat.icon;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-2xl border border-slate-200/90 bg-slate-50/50 hover:bg-white hover:border-gold-500/50 hover:shadow-lg transition-all group flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-navy-900 text-gold-400 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h4 className="text-lg font-bold text-slate-900 font-serif mb-2">
                      {cat.name}
                    </h4>
                    <p className="text-sm text-slate-600 leading-relaxed mb-6">
                      {cat.desc}
                    </p>
                  </div>
                  <Link
                    to={`/lawyers?specialization=${encodeURIComponent(cat.query)}`}
                    className="inline-flex items-center text-xs font-semibold text-navy-800 hover:text-gold-600 group-hover:translate-x-1 transition-all"
                  >
                    <span>Browse {cat.name} Advocates</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Workflow Explanation (How Platform Works) */}
      <section className="py-20 bg-slate-100/70 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs uppercase tracking-wider font-bold text-gold-600 mb-2">Transparent Workflow</h2>
            <h3 className="text-3xl font-serif font-bold text-slate-900 tracking-tight">
              From Legal Grievance to Consultation in 4 Steps
            </h3>
            <p className="mt-3 text-sm text-slate-600">
              A transparent, structured workflow designed to safeguard client confidentiality and ensure fair practitioner access.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((s, idx) => {
              const Icon = s.icon;
              return (
                <div key={idx} className="relative bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-2xl font-bold font-serif text-gold-600/70">{s.step}</div>
                      <div className="p-2 bg-navy-50 text-navy-800 rounded-lg">
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                    <h4 className="text-base font-bold text-slate-900 mb-2">{s.title}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-12 text-center">
            <Link
              to="/register/client"
              className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-navy-900 text-white hover:bg-navy-800 font-medium text-sm shadow-sm transition-all"
            >
              <span>Start by Submitting a Complaint</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Platform Features Grid */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-gold-50 border border-gold-300 text-gold-800 text-xs font-semibold mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI-Powered Legal Triage</span>
              </div>
              <h3 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 tracking-tight leading-tight">
                No Guesswork. Compare Multiple Advocates Factually.
              </h3>
              <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                Traditional legal directories present endless lists with no objective basis for comparison. When multiple advocates respond to your case, JurisLink's AI analyzes their actual credentials side-by-side.
              </p>

              <div className="mt-6 space-y-4">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
                  <div>
                    <h5 className="text-sm font-bold text-slate-900">Direct Specialization Alignment</h5>
                    <p className="text-xs text-slate-600">Matches the exact legal category of your complaint to the advocate's certified primary area of practice.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
                  <div>
                    <h5 className="text-sm font-bold text-slate-900">Transparent Consultation Fees</h5>
                    <p className="text-xs text-slate-600">Inspect upfront disclosed consultation charges without surprise fee schedules.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
                  <div>
                    <h5 className="text-sm font-bold text-slate-900">Local Jurisdictional Suitability</h5>
                    <p className="text-xs text-slate-600">Pinpoints advocates practicing in your local district court, High Court, or tribunal.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Visual Feature Card Mockup */}
            <div className="bg-navy-950 p-6 sm:p-8 rounded-3xl border border-navy-800 text-white shadow-2xl relative">
              <div className="flex items-center justify-between pb-4 border-b border-navy-800 mb-6">
                <div className="flex items-center space-x-2">
                  <Bot className="w-5 h-5 text-gold-400" />
                  <span className="text-sm font-semibold font-serif">JurisLink AI Comparison Engine</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                  DB Grounded
                </span>
              </div>

              <div className="space-y-4 text-xs">
                <div className="p-3.5 rounded-xl bg-navy-900/80 border border-navy-800">
                  <div className="text-slate-400 mb-1">Target Case:</div>
                  <div className="font-semibold text-white">Boundary Encroachment & Illegal Wall Demolition</div>
                  <div className="text-[11px] text-gold-400 mt-1">Category: Property Disputes | Jurisdiction: New Delhi</div>
                </div>

                <div className="p-3.5 rounded-xl bg-navy-900/80 border border-navy-800">
                  <div className="text-slate-400 mb-2">Evaluated Candidates (2 Accepted):</div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between bg-navy-950/60 p-2.5 rounded-lg border border-navy-800">
                      <div>
                        <div className="font-bold text-white">Adv. Vikramaditya Sen</div>
                        <div className="text-[10px] text-slate-400">16 Yrs Exp | ₹3,000 Fee | Title Disputes Expert</div>
                      </div>
                      <span className="text-[10px] bg-gold-500/20 text-gold-300 px-2 py-1 rounded font-semibold border border-gold-500/30">
                        Top Fit (94%)
                      </span>
                    </div>

                    <div className="flex items-center justify-between bg-navy-950/60 p-2.5 rounded-lg border border-navy-800">
                      <div>
                        <div className="font-bold text-white">Adv. Rajesh Sharma</div>
                        <div className="text-[10px] text-slate-400">14 Yrs Exp | ₹2,500 Fee | Criminal Trespass Expert</div>
                      </div>
                      <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-1 rounded font-medium">
                        Related (82%)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-gold-950/30 border border-gold-500/30 text-gold-300 text-[11px] leading-relaxed">
                  💡 <strong>AI Recommendation:</strong> Adv. Vikramaditya Sen brings specialized land title litigation experience matching your exact conveyance deed challenge. Adv. Rajesh Sharma provides an economical option if pursuing criminal trespass charges.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="py-20 bg-slate-50 border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-xs uppercase tracking-wider font-bold text-navy-800 mb-2">FAQ</h2>
            <h3 className="text-3xl font-serif font-bold text-slate-900 tracking-tight">
              Frequently Asked Questions
            </h3>
            <p className="mt-3 text-sm text-slate-600">
              Clear answers regarding advocate verification, confidentiality, and consultation booking.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden transition-all shadow-xs"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-slate-50/60 transition-colors"
                >
                  <span className="text-sm font-semibold text-slate-900">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform ${
                      openFaq === idx ? 'rotate-180 text-navy-900' : ''
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="px-6 pb-4 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="py-16 bg-navy-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-2xl sm:text-3xl font-serif font-bold">
            Ready to resolve your legal matter with confidence?
          </h3>
          <p className="mt-3 text-sm text-slate-300 max-w-xl mx-auto">
            Join hundreds of clients who have discovered transparent, verified legal counsel on JurisLink.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/register/client"
              className="px-6 py-3 rounded-xl bg-gold-500 hover:bg-gold-400 text-navy-950 font-semibold text-sm shadow-md transition-all"
            >
              Submit Your Case Today
            </Link>
            <Link
              to="/register/lawyer"
              className="px-6 py-3 rounded-xl border border-slate-600 hover:bg-navy-800 text-slate-200 text-sm font-medium transition-all"
            >
              Apply as a Verified Advocate
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
