import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Scale,
  ShieldCheck,
  Search,
  Filter,
  MapPin,
  Briefcase,
  IndianRupee,
  Clock,
  Calendar,
  X,
  ExternalLink,
} from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';

const BrowseLawyersPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLawyer, setSelectedLawyer] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [lawyerDetailsLoading, setLawyerDetailsLoading] = useState(false);
  const [lawyerSlots, setLawyerSlots] = useState([]);

  // Filter states
  const [specialization, setSpecialization] = useState(searchParams.get('specialization') || 'All');
  const [minExp, setMinExp] = useState(searchParams.get('minExp') || '');
  const [maxFee, setMaxFee] = useState(searchParams.get('maxFee') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [search, setSearch] = useState(searchParams.get('search') || '');

  const specializations = [
    'All',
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

  const fetchLawyers = async () => {
    setLoading(true);
    try {
      const params = {};
      if (specialization && specialization !== 'All') params.specialization = specialization;
      if (minExp) params.minExp = minExp;
      if (maxFee) params.maxFee = maxFee;
      if (location) params.location = location;
      if (search) params.search = search;

      const res = await api.get('/lawyers', { params });
      if (res.data.success) {
        setLawyers(res.data.lawyers);
      }
    } catch (err) {
      console.error('Failed to load lawyers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLawyers();
  }, [specialization, minExp, maxFee, location, search]);

  const handleOpenLawyerModal = async (lawyer) => {
    setSelectedLawyer(lawyer);
    setModalOpen(true);
    setLawyerDetailsLoading(true);
    try {
      const res = await api.get(`/lawyers/${lawyer._id}`);
      if (res.data.success) {
        setLawyerSlots(res.data.availableSlots || []);
      }
    } catch (err) {
      console.error('Failed to load lawyer details & slots:', err);
    } finally {
      setLawyerDetailsLoading(false);
    }
  };

  const clearFilters = () => {
    setSpecialization('All');
    setMinExp('');
    setMaxFee('');
    setLocation('');
    setSearch('');
  };

  return (
    <div className="bg-slate-50 text-slate-800 py-10 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-navy-950 tracking-tight">
            Browse Verified Legal Advocates
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Search Bar-verified practitioners across India by practice area, trial experience, and consultation fees.
          </p>
        </div>

        {/* Filter Controls Bar */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm mb-8 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search name or bio..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-800 focus:border-navy-800"
              />
            </div>

            {/* Specialization */}
            <div>
              <select
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-800 focus:border-navy-800"
              >
                {specializations.map((spec) => (
                  <option key={spec} value={spec}>
                    {spec === 'All' ? 'All Practice Areas' : spec}
                  </option>
                ))}
              </select>
            </div>

            {/* Experience */}
            <div>
              <select
                value={minExp}
                onChange={(e) => setMinExp(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-800 focus:border-navy-800"
              >
                <option value="">Any Experience</option>
                <option value="5">5+ Years Practice</option>
                <option value="10">10+ Years Practice</option>
                <option value="15">15+ Years Practice</option>
              </select>
            </div>

            {/* Max Fee */}
            <div>
              <select
                value={maxFee}
                onChange={(e) => setMaxFee(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-800 focus:border-navy-800"
              >
                <option value="">Any Consultation Fee</option>
                <option value="1500">Under ₹1,500</option>
                <option value="2500">Under ₹2,500</option>
                <option value="5000">Under ₹5,000</option>
              </select>
            </div>

            {/* Location */}
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="City or State..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-800 focus:border-navy-800"
              />
            </div>
          </div>

          {(specialization !== 'All' || minExp || maxFee || location || search) && (
            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
              <span className="text-slate-500">Filters applied</span>
              <button
                onClick={clearFilters}
                className="text-rose-600 hover:underline flex items-center space-x-1"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset all filters</span>
              </button>
            </div>
          )}
        </div>

        {/* Results Grid */}
        {loading ? (
          <LoadingSpinner message="Searching verified advocate records..." />
        ) : lawyers.length === 0 ? (
          <EmptyState
            title="No advocates match your filters"
            description="Try relaxing your filters or search terms to view more practicing advocates."
            actionLabel="Reset Filters"
            onAction={clearFilters}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {lawyers.map((lawyer) => (
              <div
                key={lawyer._id}
                className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm hover:shadow-md hover:border-gold-500/50 transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Top Bar */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-navy-900 text-gold-400 font-bold font-serif text-lg flex items-center justify-center shrink-0">
                      {lawyer.name ? lawyer.name.replace('Adv. ', '').charAt(0) : 'A'}
                    </div>
                    <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Bar Verified</span>
                    </span>
                  </div>

                  <h3 className="text-lg font-serif font-bold text-navy-950 mb-1">
                    {lawyer.name}
                  </h3>
                  <div className="text-xs text-gold-700 font-semibold mb-2">
                    {lawyer.specialization}
                  </div>
                  <div className="text-xs text-slate-500 font-mono mb-4">
                    Bar ID: {lawyer.barRegistrationNumber}
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-3 mb-4 leading-relaxed">
                    {lawyer.bio}
                  </p>

                  <div className="space-y-2 py-3 border-y border-slate-100 text-xs text-slate-600">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center space-x-1.5 text-slate-500">
                        <Briefcase className="w-3.5 h-3.5" />
                        <span>Experience</span>
                      </span>
                      <strong className="text-slate-900">{lawyer.yearsOfExperience} Years</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center space-x-1.5 text-slate-500">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Location</span>
                      </span>
                      <strong className="text-slate-900">
                        {lawyer.location?.city}, {lawyer.location?.state}
                      </strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center space-x-1.5 text-slate-500">
                        <IndianRupee className="w-3.5 h-3.5" />
                        <span>Consultation Fee</span>
                      </span>
                      <strong className="text-navy-900 font-bold">
                        ₹{lawyer.consultationFee?.toLocaleString('en-IN')}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-500">
                    {lawyer.availableSlotsCount} slot(s) available
                  </span>
                  <button
                    onClick={() => handleOpenLawyerModal(lawyer)}
                    className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-navy-900 text-white hover:bg-navy-800 transition-colors"
                  >
                    View Profile & Slots
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Lawyer Full Profile Modal */}
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title={selectedLawyer?.name || 'Advocate Profile'}
          maxWidth="max-w-2xl"
        >
          {selectedLawyer && (
            <div className="space-y-5">
              <div className="flex items-start justify-between pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-xl font-bold font-serif text-navy-950">{selectedLawyer.name}</h3>
                  <div className="text-xs font-semibold text-gold-700">{selectedLawyer.specialization}</div>
                  <div className="text-xs text-slate-500 mt-0.5">Bar Enrollment: {selectedLawyer.barRegistrationNumber}</div>
                </div>
                <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Bar Verified</span>
                </span>
              </div>

              {/* Bio & Qualifications */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Professional Biography
                </h4>
                <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  {selectedLawyer.bio}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <div className="text-slate-400">Qualifications</div>
                  <div className="font-semibold text-slate-900 mt-0.5">{selectedLawyer.qualifications}</div>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <div className="text-slate-400">Jurisdiction</div>
                  <div className="font-semibold text-slate-900 mt-0.5">{selectedLawyer.location?.city}, {selectedLawyer.location?.state}</div>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <div className="text-slate-400">Disclosed Fee</div>
                  <div className="font-bold text-navy-950 mt-0.5">₹{selectedLawyer.consultationFee?.toLocaleString('en-IN')}</div>
                </div>
              </div>

              {/* Available Slots Section */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center justify-between">
                  <span>Upcoming Available Consultation Slots</span>
                  <span className="text-[10px] text-slate-400 font-normal">Requires active complaint case acceptance to book</span>
                </h4>

                {lawyerDetailsLoading ? (
                  <div className="py-4 text-center text-xs text-slate-500">Loading published calendar slots...</div>
                ) : lawyerSlots.length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-50 text-center text-xs text-slate-500 border border-slate-200">
                    No active consultation slots published at this moment.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto p-1">
                    {lawyerSlots.slice(0, 9).map((slot) => (
                      <div
                        key={slot._id}
                        className="p-2.5 rounded-lg border border-slate-200 bg-white text-xs flex items-center justify-between"
                      >
                        <div>
                          <div className="font-semibold text-slate-900">{slot.date}</div>
                          <div className="text-slate-500 text-[11px]">{slot.startTime} - {slot.endTime}</div>
                        </div>
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Banner */}
              <div className="p-4 rounded-xl bg-navy-950 text-white flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-semibold">Need advice from {selectedLawyer.name}?</div>
                  <div className="text-slate-400 text-[11px]">Submit your complaint to request case review and book a consultation.</div>
                </div>
                <Link
                  to="/register/client"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold whitespace-nowrap"
                >
                  Submit Complaint &rarr;
                </Link>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </div>
  );
};

export default BrowseLawyersPage;
