import React, { useState } from 'react';
import { 
  HeartHandshake, 
  MapPin, 
  Video, 
  Phone, 
  Building2, 
  Calendar, 
  ShieldCheck, 
  Search
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ProfessionalCare() {
  const { therapists, openBookingModal, activeSpecialtyFilter, setActiveSpecialtyFilter } = useApp();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMode, setSelectedMode] = useState('All');
  const [selectedCity, setSelectedCity] = useState('All');

  const specialties = [
    'All',
    'Academic Stress',
    'Anxiety & Panic',
    'Career Uncertainty',
    'Nepali Youth Pressures',
    'Depression',
    'Relationship & Heartbreak'
  ];

  const filteredTherapists = therapists.filter(t => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = 
      t.name.toLowerCase().includes(q) ||
      t.title.toLowerCase().includes(q) ||
      t.specialties.some(s => s.toLowerCase().includes(q)) ||
      t.bio.toLowerCase().includes(q);

    const matchesSpecialty = 
      activeSpecialtyFilter === 'All' ||
      t.specialties.some(s => s.toLowerCase().includes(activeSpecialtyFilter.toLowerCase()));

    const matchesMode = 
      selectedMode === 'All' ||
      t.consultationModes.includes(selectedMode);

    const matchesCity = 
      selectedCity === 'All' ||
      t.location.toLowerCase().includes(selectedCity.toLowerCase());

    return matchesSearch && matchesSpecialty && matchesMode && matchesCity;
  });

  return (
    <section id="professionals" className="py-16 sm:py-24 bg-[#F0F8FF] border-b border-sky-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="max-w-3xl mb-12">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#0F2942] tracking-tight mb-4">
            Connect with Licensed Professionals
          </h2>
          <p className="text-base sm:text-lg text-slate-600 font-medium leading-relaxed">
            Browse mental health professionals who have registered with FluoRain. Profile and booking details appear as they are completed.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white rounded-2xl p-4 sm:p-6 border border-sky-200 shadow-soft mb-10 space-y-4">
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Search Input */}
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-sky-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by counselor name, concern (e.g. 'anxiety', 'CBT', 'exams')..."
                className="w-full pl-10 pr-4 py-2.5 bg-[#F0F8FF]/50 border border-sky-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-400/40"
              />
            </div>

            {/* Mode Selector without emojis */}
            <div className="md:col-span-3">
              <select
                value={selectedMode}
                onChange={(e) => setSelectedMode(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F0F8FF]/50 border border-sky-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-400/40"
              >
                <option value="All">All Consultation Modes</option>
                <option value="Video Call">Video Call (Online)</option>
                <option value="Voice Call">Voice Call (Private Audio)</option>
                <option value="In-Person Clinic">In-Person Clinic</option>
              </select>
            </div>

            {/* City Selector */}
            <div className="md:col-span-3">
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F0F8FF]/50 border border-sky-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-400/40"
              >
                <option value="All">All Locations in Nepal</option>
                <option value="Kathmandu">Kathmandu</option>
                <option value="Lalitpur">Lalitpur</option>
                <option value="Pokhara">Pokhara</option>
              </select>
            </div>
          </div>

          {/* Specialty Filter Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto pt-2 no-scrollbar text-xs">
            <span className="font-bold text-sky-700 mr-2 flex-shrink-0">Specialties:</span>
            {specialties.map(spec => (
              <button
                key={spec}
                onClick={() => setActiveSpecialtyFilter(spec)}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-medium transition ${
                  activeSpecialtyFilter === spec
                    ? 'bg-sky-500 text-white font-bold shadow-xs'
                    : 'bg-sky-50 text-sky-800 hover:bg-sky-100 border border-sky-200/60'
                }`}
              >
                {spec}
              </button>
            ))}
          </div>

        </div>

        {/* Therapists Cards Grid (Clean Initials Badges, No AI images) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredTherapists.map(therapist => (
            <div
              key={therapist.id}
              className="bg-white rounded-3xl border border-sky-200 hover:border-sky-400 p-6 sm:p-7 shadow-soft hover:shadow-card transition-all flex flex-col justify-between"
            >
              <div>
                
                {/* Header: Clean Initials Badge, Name, Credentials */}
                <div className="flex items-start space-x-4 mb-4">
                  <div className="relative flex-shrink-0">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-sky-100 to-sky-200 text-sky-800 font-extrabold text-xl flex items-center justify-center border-2 border-sky-300 shadow-sm">
                      {therapist.initials}
                    </div>
                    <span className="absolute -bottom-1 -right-1 bg-sky-500 text-white p-1 rounded-full shadow" title="Professional credentials submitted; verification pending">
                      <ShieldCheck className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold text-[#0F2942] leading-snug">
                        {therapist.name}
                      </h3>
                      <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-md border ${therapist.verificationStatus === 'Verified' ? 'text-emerald-800 bg-emerald-50 border-emerald-200' : 'text-amber-800 bg-amber-50 border-amber-200'}`}>
                        {therapist.verificationStatus === 'Verified' ? 'Credentials verified' : 'Credentials pending review'}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-sky-600 mb-1">
                      {therapist.title}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                      <span className="bg-sky-50 px-2 py-0.5 rounded font-medium text-sky-800 border border-sky-100">
                        {therapist.license}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Location & Languages */}
                <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-slate-500 mb-4 py-2 border-y border-sky-100">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-sky-400" />
                    {therapist.location}
                  </span>
                  <span>
                    {therapist.languages.length > 0 && <>Languages: <strong className="text-slate-700">{therapist.languages.join(', ')}</strong></>}
                  </span>
                </div>

                {/* Bio */}
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {therapist.bio}
                </p>
                {therapist.profileReady && <p className="mb-4 text-xs text-slate-500">Available: {therapist.availableDays.join(', ')} · {therapist.availableSlots.join(', ')}</p>}

                {/* Specialty Tags */}
                <div className="flex flex-wrap gap-1.5 mb-5">
                  {therapist.specialties.map((tag, idx) => (
                    <span
                      key={idx}
                      className="text-[11px] font-medium bg-sky-50 text-sky-800 px-2.5 py-0.5 rounded-md border border-sky-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Consultation Modes */}
                <div className="mb-4">
                  <span className="text-[11px] font-bold text-sky-700 uppercase tracking-wider block mb-1.5">
                    Available Consultation Modes
                  </span>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {therapist.consultationModes.map((mode, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F0F8FF] text-slate-700 font-medium border border-sky-100"
                      >
                        {mode.includes('Video') && <Video className="w-3.5 h-3.5 text-sky-600" />}
                        {mode.includes('Voice') && <Phone className="w-3.5 h-3.5 text-sky-600" />}
                        {mode.includes('Clinic') && <Building2 className="w-3.5 h-3.5 text-sky-600" />}
                        <span>{mode}</span>
                      </span>
                    ))}
                    {therapist.consultationModes.length === 0 && <span className="text-xs text-slate-500">Consultation options not set yet</span>}
                  </div>
                </div>

              </div>

              {/* Bottom Booking Action Bar */}
              <div className="pt-4 border-t border-sky-100 flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-slate-400">Consultation fee</div>
                  <div className="text-sm font-semibold text-slate-600">{therapist.feeNpr ? `Rs. ${therapist.feeNpr.toLocaleString()} NPR` : 'Not set yet'}</div>
                </div>

                <button
                  onClick={() => openBookingModal(therapist)}
                  disabled={!therapist.profileReady}
                  title={!therapist.profileReady ? 'Booking will be available after the professional completes their profile.' : undefined}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-sky-300/30 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none disabled:hover:scale-100"
                >
                  <Calendar className="w-4 h-4" />
                  <span>{therapist.profileReady ? 'Book Appointment' : 'Profile setup pending'}</span>
                </button>
              </div>

            </div>
          ))}
        </div>

        {filteredTherapists.length === 0 && (
          <div className="text-center py-12 bg-white rounded-3xl border border-sky-200">
            {therapists.length === 0 ? (
              <p className="text-slate-500 text-sm">No counselor profiles have been added yet.</p>
            ) : (
              <>
                <p className="text-slate-500 text-sm">No counselors matched your exact filters.</p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setActiveSpecialtyFilter('All');
                    setSelectedMode('All');
                    setSelectedCity('All');
                  }}
                  className="mt-3 text-xs font-bold text-sky-600 underline"
                >
                  Reset all filters
                </button>
              </>
            )}
          </div>
        )}

      </div>
    </section>
  );
}
