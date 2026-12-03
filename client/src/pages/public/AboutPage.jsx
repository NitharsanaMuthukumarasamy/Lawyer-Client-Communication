import React from 'react';
import { Scale, Shield, Award, Users, CheckCircle, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';

const AboutPage = () => {
  return (
    <div className="bg-slate-50 text-slate-800 py-12 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center mb-16">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-gold-50 border border-gold-300 text-gold-800 text-xs font-semibold mb-4">
            <Scale className="w-3.5 h-3.5" />
            <span>Bridging Justice & Technology</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-navy-950 tracking-tight">
            About JurisLink
          </h1>
          <p className="mt-4 text-base text-slate-600 leading-relaxed font-light">
            An intelligent, centralized platform designed to modernize lawyer-client communication, streamline case matching, and ensure complete transparency through database-grounded AI assistance.
          </p>
        </div>

        {/* Mission & Vision Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-navy-900 text-gold-400 flex items-center justify-center mb-6">
              <Shield className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-serif font-bold text-slate-900 mb-3">Our Mission</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              To eliminate information asymmetry and accessibility barriers in the legal domain. By establishing an objective framework where specialized practitioners review genuine client complaints and clients can objectively compare proposals, JurisLink empowers citizens to secure legal counsel with confidence.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-navy-900 text-gold-400 flex items-center justify-center mb-6">
              <Award className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-serif font-bold text-slate-900 mb-3">Our Core Principles</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Integrity, confidentiality, and statutory compliance. We enforce mandatory State Bar Council registration checks, ensure end-to-end client grievance privacy, and maintain full transparency in published consultation fees and calendar availability.
            </p>
          </div>
        </div>

        {/* Academic Project Context */}
        <div className="bg-navy-900 text-white rounded-3xl p-8 sm:p-12 mb-16 shadow-xl relative overflow-hidden">
          <div className="relative max-w-3xl">
            <div className="flex items-center space-x-2 text-gold-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <BookOpen className="w-4 h-4" />
              <span>Academic Engineering Excellence</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-serif font-bold mb-4">
              Master of Computer Applications (MCA) Project
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed mb-6 font-light">
              This system is engineered as an advanced full-stack application demonstrating modern web engineering, role-based access control, atomic reservation architectures, and database-grounded generative AI integration for legal technology.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-navy-800 text-xs">
              <div>
                <strong className="block text-white font-semibold">Architectural Paradigm:</strong>
                <span className="text-slate-400">RESTful Micro-patterns + WebSockets</span>
              </div>
              <div>
                <strong className="block text-white font-semibold">Database Schema:</strong>
                <span className="text-slate-400">10 Mongoose Relational Models</span>
              </div>
              <div>
                <strong className="block text-white font-semibold">AI Integration:</strong>
                <span className="text-slate-400">Google Gemini LLM + Rule Fallback</span>
              </div>
            </div>
          </div>
        </div>

        {/* Ethical Standards */}
        <div className="bg-white rounded-2xl border border-slate-200 p-8">
          <h3 className="text-lg font-serif font-bold text-slate-900 mb-4">
            Adherence to Bar Council Rules
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed mb-4">
            Under Rule 36 of the Bar Council of India Rules (Standards of Professional Conduct and Etiquette), advocates are restrained from direct commercial advertisement or touting.
          </p>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700">
            <li className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>No promotional ratings, stars, or success percentages</span>
            </li>
            <li className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Only verified biographical and enrollment records displayed</span>
            </li>
            <li className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Lawyers independently evaluate and accept client requests</span>
            </li>
            <li className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Client retains complete autonomy in lawyer selection</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
