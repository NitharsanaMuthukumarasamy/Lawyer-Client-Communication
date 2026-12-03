import React from 'react';
import { Link } from 'react-router-dom';
import { Scale, Home, ArrowLeft } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="min-h-[75vh] flex items-center justify-center py-16 px-4 bg-slate-50">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-navy-950 text-gold-400 mx-auto flex items-center justify-center shadow-lg">
          <Scale className="w-8 h-8" />
        </div>
        <div>
          <div className="text-5xl font-serif font-bold text-navy-950">404</div>
          <h2 className="text-xl font-bold text-slate-800 mt-2">
            Page Not Found
          </h2>
          <p className="mt-2 text-xs text-slate-500 leading-relaxed">
            The legal brief or platform URL you requested could not be located in our registry.
          </p>
        </div>
        <div className="flex justify-center space-x-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-navy-900 text-white hover:bg-navy-800 text-xs font-semibold shadow-sm transition-all"
          >
            <Home className="w-4 h-4" />
            <span>Return to Homepage</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
