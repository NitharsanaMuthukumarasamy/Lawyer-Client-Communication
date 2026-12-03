import React from 'react';
import { Scale, AlertTriangle, FileText, CheckCircle } from 'lucide-react';

const TermsPage = () => {
  return (
    <div className="bg-slate-50 text-slate-800 py-12 lg:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 bg-white p-8 sm:p-12 rounded-3xl shadow-sm border border-slate-200">
        <div className="border-b border-slate-100 pb-6 mb-8">
          <div className="flex items-center space-x-2 text-gold-600 text-xs font-bold uppercase tracking-wider mb-2">
            <Scale className="w-4 h-4" />
            <span>Statutory Agreement</span>
          </div>
          <h1 className="text-3xl font-serif font-bold text-navy-950">
            Terms & Conditions of Platform Use
          </h1>
          <p className="mt-2 text-xs text-slate-500">
            Please read these terms carefully prior to submitting complaints or scheduling consultations.
          </p>
        </div>

        <div className="prose prose-sm max-w-none text-slate-600 space-y-6 text-xs leading-relaxed">
          <section>
            <h2 className="text-base font-serif font-bold text-slate-900 mb-2">
              1. Platform Nature & Disclaimer of Direct Representation
            </h2>
            <p>
              JurisLink is an online communication and consultation workflow software intermediary. JurisLink is not a law firm, does not provide direct legal representation, and does not partake in fee splitting or client solicitation. All legal advice, litigation strategies, and client agreements are executed independently by the participating advocates.
            </p>
          </section>

          <section>
            <h2 className="text-base font-serif font-bold text-slate-900 mb-2">
              2. Advocate-Client Relationship Formation
            </h2>
            <p>
              Submitting a complaint on this platform, utilizing the AI triage chatbot, or reviewing advocate profiles DOES NOT form a formal advocate-client relationship. A legally binding advocate-client relationship is formed exclusively upon formal mutual agreement and retention between the client and the chosen advocate during or after the consultation.
            </p>
          </section>

          <section>
            <h2 className="text-base font-serif font-bold text-slate-900 mb-2">
              3. Artificial Intelligence Disclaimer
            </h2>
            <p>
              The JurisLink AI chatbot and comparison tools provide preliminary informational triage, category guidance, and comparative matching based strictly on advocate-disclosed credentials. The AI does not predict case outcomes, guarantee judicial success, or substitute for formal legal counseling.
            </p>
          </section>

          <section>
            <h2 className="text-base font-serif font-bold text-slate-900 mb-2">
              4. Advocate Code of Conduct & Bar Compliance
            </h2>
            <p>
              All enrolled advocates agree to adhere strictly to the Standards of Professional Conduct and Etiquette prescribed by the Bar Council of India. Advocates are prohibited from providing misleading qualifications or charging unagreed miscellaneous fees.
            </p>
          </section>

          <section>
            <h2 className="text-base font-serif font-bold text-slate-900 mb-2">
              5. Consultation Cancellation & Rescheduling
            </h2>
            <p>
              Clients may reschedule confirmed consultation slots up to 4 hours prior to the scheduled appointment time. Repeated unexcused no-shows may lead to account review by platform administration.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default TermsPage;
