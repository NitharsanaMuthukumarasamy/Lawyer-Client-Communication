import React from 'react';
import { Shield, Lock, FileText, CheckCircle } from 'lucide-react';

const PrivacyPage = () => {
  return (
    <div className="bg-slate-50 text-slate-800 py-12 lg:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 bg-white p-8 sm:p-12 rounded-3xl shadow-sm border border-slate-200">
        <div className="border-b border-slate-100 pb-6 mb-8">
          <div className="flex items-center space-x-2 text-gold-600 text-xs font-bold uppercase tracking-wider mb-2">
            <Lock className="w-4 h-4" />
            <span>Confidentiality & Data Protection</span>
          </div>
          <h1 className="text-3xl font-serif font-bold text-navy-950">
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs text-slate-500">
            Last Updated: October 2025 | Digital Personal Data Protection (DPDP) Act Compliant
          </p>
        </div>

        <div className="prose prose-sm max-w-none text-slate-600 space-y-6 text-xs leading-relaxed">
          <section>
            <h2 className="text-base font-serif font-bold text-slate-900 mb-2">
              1. Overview of Data Protection Commitment
            </h2>
            <p>
              JurisLink treats client legal briefs, uploaded supporting evidence, and advocate-client communications with the highest degree of confidentiality. This Privacy Policy outlines how your personal data and sensitive case documents are collected, processed, and safeguarded.
            </p>
          </section>

          <section>
            <h2 className="text-base font-serif font-bold text-slate-900 mb-2">
              2. Information We Collect
            </h2>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Client Data:</strong> Full name, verified email, telephone number, residential city, state, and complaint briefs.</li>
              <li><strong>Advocate Data:</strong> Full legal name, State Bar Council enrollment number, educational degrees, specialization certifications, years in practice, and fee schedule.</li>
              <li><strong>Supporting Documents:</strong> Conveyance deeds, police notices, contracts, invoices, and affidavits uploaded by clients to support complaint assessment.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-serif font-bold text-slate-900 mb-2">
              3. Principle of Limited Disclosure
            </h2>
            <p>
              Uploaded complaint documents and descriptions are strictly restricted. They are NEVER indexed on public search engines or made visible to unauthorized third parties. Only verified advocates whose licensed practice area matches your complaint are permitted to view the initial case brief for evaluation.
            </p>
          </section>

          <section>
            <h2 className="text-base font-serif font-bold text-slate-900 mb-2">
              4. Artificial Intelligence Data Privacy
            </h2>
            <p>
              Our backend AI services (LLM and comparison modules) operate under strict data minimization guidelines. We do not transmit confidential identifying documents, bank accounts, or personal names to external model training pipelines. Comparison metrics are executed strictly against structured database records.
            </p>
          </section>

          <section>
            <h2 className="text-base font-serif font-bold text-slate-900 mb-2">
              5. Data Retention & Deletion
            </h2>
            <p>
              Clients may close complaints at any time. Once an appointment consultation is concluded or explicitly deleted, case documents are retained only as required by statutory auditing regulations or destroyed upon verified client request.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPage;
