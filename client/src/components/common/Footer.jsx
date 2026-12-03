import React from 'react';
import { Link } from 'react-router-dom';
import { Scale, ShieldCheck, Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-navy-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 bg-navy-900 border border-gold-500/40 text-gold-500 rounded-lg">
                <Scale className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold font-serif tracking-tight text-white">
                Juris<span className="text-gold-500">Link</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              JurisLink is an AI-powered legal technology platform bridging clients with verified legal advocates across diverse practice areas. Streamlining initial case evaluation, lawyer comparison, and consultation scheduling.
            </p>
            <div className="flex items-center space-x-2 text-xs text-gold-400 font-medium pt-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Bar Council Registration Verification Enforced</span>
            </div>
          </div>

          {/* Practice Areas */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Practice Areas
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/lawyers?specialization=Property+Disputes" className="hover:text-white transition-colors">Property Disputes</Link></li>
              <li><Link to="/lawyers?specialization=Criminal+Law" className="hover:text-white transition-colors">Criminal Defense</Link></li>
              <li><Link to="/lawyers?specialization=Family+Law" className="hover:text-white transition-colors">Family & Matrimonial</Link></li>
              <li><Link to="/lawyers?specialization=Cybercrime" className="hover:text-white transition-colors">Cybercrime & IT Law</Link></li>
              <li><Link to="/lawyers?specialization=Business+and+Contract+Law" className="hover:text-white transition-colors">Corporate & Commercial</Link></li>
              <li><Link to="/lawyers?specialization=Consumer+Complaints" className="hover:text-white transition-colors">Consumer Protection</Link></li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Platform
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/about" className="hover:text-white transition-colors">About JurisLink</Link></li>
              <li><Link to="/how-it-works" className="hover:text-white transition-colors">How It Works</Link></li>
              <li><Link to="/lawyers" className="hover:text-white transition-colors">Verified Advocates</Link></li>
              <li><Link to="/register/client" className="hover:text-white transition-colors">Client Sign Up</Link></li>
              <li><Link to="/register/lawyer" className="hover:text-white transition-colors">Advocate Enrollment</Link></li>
              <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Contact Us
            </h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start space-x-2.5">
                <MapPin className="w-4 h-4 text-gold-500 mt-0.5 shrink-0" />
                <span>Bar Council Plaza, Supreme Court Marg, New Delhi 110001</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <Phone className="w-4 h-4 text-gold-500 shrink-0" />
                <span>+91 (011) 2345-6789</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <Mail className="w-4 h-4 text-gold-500 shrink-0" />
                <span>support@jurislink.legal</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Legal Disclaimer & Copyright */}
        <div className="mt-12 pt-8 border-t border-navy-800 text-xs text-slate-400 space-y-3">
          <p className="leading-relaxed">
            <strong className="text-slate-300">Statutory Disclaimer:</strong> JurisLink is an automated communication and preliminary consultation coordination platform. The rules of the Bar Council of India prohibit advocates from advertising or soliciting work. Viewing advocate profiles or submitting complaints does not create an advocate-client relationship. All legal advice and representation are rendered independently by qualified advocates.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-navy-900 text-slate-400 text-xs">
            <div>
              &copy; {new Date().getFullYear()} JurisLink. All rights reserved. MCA Academic Project.
            </div>
            <div className="flex space-x-6 mt-2 sm:mt-0">
              <Link to="/privacy" className="hover:text-slate-300">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-slate-300">Terms of Service</Link>
              <Link to="/contact" className="hover:text-slate-300">Support</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
