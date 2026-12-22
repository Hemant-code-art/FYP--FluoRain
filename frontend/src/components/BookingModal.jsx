import { useLanguage } from "../context/LanguageContext";
import React, { useEffect, useState } from 'react';
import { 
  X, 
  Calendar, 
  Clock, 
  Video, 
  Phone, 
  Building2, 
  Lock, 
  CreditCard
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

export default function BookingModal() {
  const { t: translate } = useLanguage();
  const { isBookingOpen, closeBookingModal, bookingTherapist, initiatePayment } = useApp();
  const { user, isAnonymous } = useAuth();
  const [selectedMode, setSelectedMode] = useState('');
  const [selectedDay, setSelectedDay] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [useAnonymousIdentity, setUseAnonymousIdentity] = useState(isAnonymous);
  const [clientNotes, setClientNotes] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!bookingTherapist) return;
    setSelectedMode(bookingTherapist.consultationModes?.[0] || '');
    setSelectedSlot(bookingTherapist.availableSlots?.[0] || '');
    setSelectedDay('');
    setUseAnonymousIdentity(isAnonymous);
    setFormError('');
  }, [bookingTherapist, isAnonymous]);

  if (!isBookingOpen || !bookingTherapist) return null;

  const handleProceedToPayment = (e) => {
    e.preventDefault();
    const selectedWeekday = new Date(`${selectedDay}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long' });
    if (!bookingTherapist.availableDays.includes(selectedWeekday)) {
      setFormError('Choose a date on one of this professional’s available weekdays.');
      return;
    }

    initiatePayment({
      therapist: bookingTherapist,
      selectedMode,
      selectedDay,
      selectedSlot,
      clientName: useAnonymousIdentity ? `Anonymous (${user.anonymousAlias})` : user.fullName,
      clientEmail: user.email,
      clientPhone: user.phone,
      notes: clientNotes,
      feeNpr: bookingTherapist.feeNpr
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/40 backdrop-blur-xs animate-fade-in">
      <div role="dialog" aria-modal="true" aria-labelledby="booking-heading" className="fluo-booking relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-sky-200 max-h-[92vh] flex flex-col">
        
        {/* Modal Header in Baby Blue */}
        <div className="px-6 py-4 dialog-header text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-xl bg-white/20 text-white font-extrabold text-sm flex items-center justify-center border border-white/40 shadow-inner">
              {bookingTherapist.initials}
            </div>
            <div>
              <h3 id="booking-heading" className="font-bold text-base leading-tight">{translate("Book Consultation")}</h3>
              <p className="text-xs text-sky-100">{bookingTherapist.name} · {bookingTherapist.title}</p>
            </div>
          </div>
          <button
            onClick={closeBookingModal}
            aria-label={translate("Close booking")}
            className="p-1.5 text-white/80 hover:text-white rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleProceedToPayment} className="fluo-booking-form overflow-y-auto flex-1 text-sm"><div className="fluo-booking-options space-y-6">
          
          {/* Consultation Mode Selector */}
          <div>
            <label className="block text-xs font-bold text-sky-800 uppercase tracking-wider mb-2">
              {translate("1. Select Consultation Mode")}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {bookingTherapist.consultationModes.map((mode, i) => {
                const isSelected = selectedMode === mode;
                return (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedMode(mode)}
                    className={`p-3 rounded-xl border text-center transition flex flex-col items-center justify-center gap-1.5 ${
                      isSelected
                        ? 'border-sky-500 bg-sky-50 text-sky-900 font-bold shadow-xs ring-1 ring-sky-400'
                        : 'border-sky-200 hover:border-sky-300 text-slate-600 bg-white'
                    }`}
                  >
                    {mode.includes('Video') && <Video className={`w-4 h-4 ${isSelected ? 'text-sky-600' : 'text-slate-400'}`} />}
                    {mode.includes('Voice') && <Phone className={`w-4 h-4 ${isSelected ? 'text-sky-600' : 'text-slate-400'}`} />}
                    {mode.includes('Clinic') && <Building2 className={`w-4 h-4 ${isSelected ? 'text-sky-600' : 'text-slate-400'}`} />}
                    <span className="text-xs">{translate(mode)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date & Time Slot Picker */}
          <div>
            <label className="block text-xs font-bold text-sky-800 uppercase tracking-wider mb-2">
              {translate("2. Select Available Day & Time Slot")}
            </label>
            
            <p className="mb-2 text-xs text-slate-500">{translate("Available weekdays:")}{' '}{bookingTherapist.availableDays.join(', ')}</p>
            <input type="date" aria-label={translate("Consultation date")} required min={new Date().toISOString().slice(0, 10)} value={selectedDay} onChange={(e) => { setSelectedDay(e.target.value); setFormError(''); }} className="mb-3 rounded-xl border border-sky-200 px-3 py-2 text-sm" />

            {/* Slots */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {bookingTherapist.availableSlots.map((slot, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-pressed={selectedSlot === slot}
                  onClick={() => setSelectedSlot(slot)}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border text-center transition ${
                    selectedSlot === slot
                      ? 'border-sky-500 bg-sky-500 text-white shadow-xs'
                      : 'border-sky-200 bg-[#F0F8FF]/60 text-slate-700 hover:bg-sky-50'
                  }`}
                >
                  <Clock className="w-3 h-3 inline mr-1 opacity-70" />
                  {slot}
                </button>
              ))}
            </div>
            {formError && <p role="alert" className="mt-2 text-xs font-semibold text-rose-700">{translate(formError)}</p>}
          </div>

          {/* Privacy & Identity Option in Baby Blue */}
          <div className="bg-[#F0F8FF] rounded-2xl p-4 border border-sky-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-sky-800 uppercase tracking-wider flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-sky-500" />
                {translate("3. Privacy & Booking Identity")}
              </span>
              <span className="text-[10px] font-semibold text-sky-700 bg-white px-2.5 py-0.5 rounded-full border border-sky-200">
                {translate("Zero Stigma")}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="identityMode"
                  checked={useAnonymousIdentity}
                  onChange={() => setUseAnonymousIdentity(true)}
                  className="w-4 h-4 text-sky-500 focus:ring-sky-400"
                />
                <span className="text-xs font-medium text-slate-800">
                  {translate("Book as")}{' '}<strong>{translate("Anonymous (")}{user.anonymousAlias})</strong>
                </span>
              </label>

              <label className="flex items-center space-x-2 cursor-pointer ml-4">
                <input
                  type="radio"
                  name="identityMode"
                  checked={!useAnonymousIdentity}
                  onChange={() => setUseAnonymousIdentity(false)}
                  className="w-4 h-4 text-sky-500 focus:ring-sky-400"
                />
                <span className="text-xs font-medium text-slate-800">
                  {translate("Use Real Name (")}{user.fullName})
                </span>
              </label>
            </div>

            <p className="text-[11px] text-slate-500 leading-normal">
              {useAnonymousIdentity 
                ? 'Your legal identity and contact details remain strictly masked. The counselor only sees your pseudonym and clinical session token.' 
                : 'Your profile name will be shared with the clinic reception for in-person records.'}
            </p>
          </div>

          {/* Confidential Pre-Care Note */}
          <div>
            <label className="block text-xs font-bold text-sky-800 uppercase tracking-wider mb-1">
              {translate("4. Brief Confidential Note (Optional)")}
            </label>
            <textarea
              rows={2}
              value={clientNotes}
              onChange={(e) => setClientNotes(e.target.value)}
              placeholder="e.g. Overwhelmed by college exams and insomnia, first time seeking support..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 text-xs focus:outline-none focus:ring-2 focus:ring-sky-400/40"
            />
          </div>

          </div>
          <aside className="fluo-booking-summary" aria-label={translate("Booking summary")}>
            <h4>{translate("Booking summary")}</h4>
            <dl><dt>{translate("Consultation")}</dt><dd>{translate(selectedMode) || translate("Choose a mode")}</dd><dt>{translate("Date")}</dt><dd>{selectedDay || translate("Choose a date")}</dd><dt>{translate("Time (NPT)")}</dt><dd>{selectedSlot || translate("Choose a time")}</dd></dl>
          <div className="bg-sky-50 rounded-2xl p-4 border border-sky-200 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-sky-950">
                {translate("Total Session Fee (50 mins)")}
              </div>
              <div className="text-[11px] text-sky-700">
                {translate("eSewa payment simulation")}
              </div>
            </div>
            <div className="text-right">
              <span className="text-xl font-black text-sky-900">
                Rs. {bookingTherapist.feeNpr.toLocaleString()}
              </span>
              <span className="text-xs text-sky-700 font-semibold block">NPR</span>
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-2 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={closeBookingModal}
              className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-800"
            >
              {translate("Cancel")}
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-3 bg-[#60bb46] hover:bg-[#52a63b] text-white text-xs sm:text-sm font-extrabold rounded-xl shadow-md transition-all hover:scale-[1.02]"
            >
              <span>{translate("Continue to eSewa")}</span>
              <CreditCard className="w-4 h-4" />
            </button>
          </div>

          </aside>
        </form>

      </div>
    </div>
  );
}
