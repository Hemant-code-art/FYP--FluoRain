import { useLanguage } from "../context/LanguageContext";
import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SPECIALTIES } from '../data/specialties';
import CounselorCard from './CounselorCard';

export default function ProfessionalCare() {
  const { t: translate } = useLanguage();
  const { therapists, openBookingModal, activeSpecialtyFilter, setActiveSpecialtyFilter } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMode, setSelectedMode] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const cities = [...new Set(therapists.map((person) => person.location).filter(Boolean))].sort();
  const query = searchQuery.trim().toLowerCase();
  const results = therapists.filter((person) => {
    const searchable = [person.name, person.title, person.bio, ...person.specialties].join(' ').toLowerCase();
    return searchable.includes(query)
      && (activeSpecialtyFilter === 'All' || person.specialties.some((specialty) => specialty.toLowerCase().includes(activeSpecialtyFilter.toLowerCase())))
      && (!selectedMode || person.consultationModes.includes(selectedMode))
      && (!selectedCity || person.location === selectedCity);
  });

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedMode('');
    setSelectedCity('');
    setActiveSpecialtyFilter('All');
  };

  return (
    <section id="professionals" className="fluo-directory">
      <div className="stitch-container stitch-section">
        <p className="stitch-label"><span lang="ne">परामर्शदाता सूची</span>{' '}{translate("· Counselors Directory")}</p>
        <h1>{translate("Explore Counselors")}</h1>
        <div className="directory-heading">
          <p>{translate("Find psychologists and counselors across Nepal by specialty, location, and consultation mode.")}</p>
          <span role="status">{results.length} {results.length === 1 ? 'counselor' : 'counselors'}</span>
        </div>
        <div className="directory-filters">
          <label className="directory-search">
            <Search size={16} aria-hidden="true" />
            <input type="search" aria-label={translate("Search by name or specialty")} placeholder={translate("Search by name or specialty")} value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} />
          </label>
          <select aria-label={translate("Consultation mode")} value={selectedMode} onChange={(event) => setSelectedMode(event.target.value)}>
            <option value="">{translate("All consultation modes")}</option>
            {['Video Call', 'Voice Call', 'In-Person Clinic'].map((mode) => <option key={mode} value={mode}>{translate(mode)}</option>)}
          </select>
          <select aria-label={translate("Location")} value={selectedCity} onChange={(event) => setSelectedCity(event.target.value)}>
            <option value="">{translate("All locations")}</option>
            {cities.map((city) => <option key={city}>{city}</option>)}
          </select>
        </div>
        <div className="directory-specialties" role="group" aria-label={translate("Specialties")}>
          {['All', ...SPECIALTIES].map((specialty) => (
            <button key={specialty} type="button" aria-pressed={activeSpecialtyFilter === specialty} onClick={() => setActiveSpecialtyFilter(specialty)}>
              {specialty === 'All' ? translate("All specialties") : translate(specialty)}
            </button>
          ))}
        </div>
        {results.length > 0 ? (
          <div className="directory-grid">
            {results.map((person) => <CounselorCard key={person.id} counselor={person} onBook={openBookingModal} />)}
          </div>
        ) : (
          <div className="stitch-card mt-6">
            <p>{therapists.length ? translate("No counselors match these filters.") : translate("No counselor profiles are available yet.")}</p>
            {therapists.length > 0 && <button type="button" className="stitch-link" onClick={resetFilters}>{translate("Clear filters")}</button>}
          </div>
        )}
      </div>
    </section>
  );
}
