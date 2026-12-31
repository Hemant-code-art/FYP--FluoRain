import { useLanguage } from "../context/LanguageContext";
import React, { useState } from 'react';
import { 
  Calendar, 
  Video, 
  Phone, 
  Clock, 
  ShieldCheck, 
  CheckCircle2, 
  FileText, 
  DollarSign, 
  Sliders, 
  User, 
  Check, 
  ArrowRight, 
  Plus, 
  AlertCircle
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_CONSULTANT } from '../data/mockDatabase';
import DoctorProfileEditor from './DoctorProfileEditor';

export default function ConsultantDashboard() {
  const { t: translate } = useLanguage();
  const { currentUser } = useAuth();
  const { 
    appointments, 
    openVideoRoom, 
    completeAppointment, 
    clinicalNotes, 
    clinicalNotesLoading,
    clinicalNotesError,
    addClinicalNote,
    consultantSlots, 
    toggleConsultantSlot,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState('roster'); // 'roster', 'notes', 'schedule', 'earnings'
  const [activeConsultant, setActiveConsultant] = useState(() => {
    if (currentUser && currentUser.role === 'doctor') {
      return {
        id: currentUser.id || currentUser._id,
        name: currentUser.fullName,
        title: currentUser.title || 'Senior Clinical Psychologist',
        license: currentUser.license || 'NMC Reg. #38421',
        initials: currentUser.avatarInitials || 'SS',
        feeNpr: 1800,
        balanceNpr: 14400,
        esewaId: currentUser.phone || '9851098765'
      };
    }
    return DEFAULT_CONSULTANT;
  });
  const [isAcceptingPatients, setIsAcceptingPatients] = useState(true);

  // Clinical Note Form state
  const [selectedAptId, setSelectedAptId] = useState('');
  const [noteSummary, setNoteSummary] = useState('');
  const [noteHomework, setNoteHomework] = useState('');
  const [noteFollowUp, setNoteFollowUp] = useState('In 7 days');
  const [savingNote, setSavingNote] = useState(false);
  const [noteSourceId, setNoteSourceId] = useState(() => crypto.randomUUID());

  // Clinical records and sessions belong to the signed-in clinician.
  const consultantAppointments = appointments.filter((appointment) => appointment.therapistId === activeConsultant.id);

  const completedCount = consultantAppointments.filter(a => a.status === 'Completed').length;
  const totalRevenueNpr = consultantAppointments
    .filter(a => a.status !== 'Cancelled')
    .reduce((sum, a) => sum + (a.feeNpr || activeConsultant.feeNpr), 0);

  const handleCreateNote = async (e) => {
    e.preventDefault();
    if (!noteSummary.trim()) return;

    const apt = consultantAppointments.find(a => a.id === selectedAptId);
    if (!apt || savingNote) return;

    setSavingNote(true);
    const saved = await addClinicalNote({
      appointmentId: apt.id,
      clientName: apt ? apt.clientName : 'Client Session',
      therapistId: activeConsultant.id,
      summary: noteSummary.trim(),
      homework: noteHomework.trim() || 'Mindful breathing practice.',
      nextStep: noteFollowUp.trim(),
      sourceId: noteSourceId
    });

    setSavingNote(false);
    if (!saved) return;
    setNoteSourceId(crypto.randomUUID());
    setNoteSummary('');
    setNoteHomework('');
  };

  const handleWithdrawEsewa = () => {
    showToast(`Payout request of Rs. ${totalRevenueNpr.toLocaleString()} NPR submitted to eSewa ID ${activeConsultant.esewaNumber}.`);
  };

  return (
    <div className="py-8 sm:py-12 bg-[#F0F8FF] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Top Header Card */}
        <div className="workspace-header rounded-3xl p-6 sm:p-8 border border-sky-200 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-sky-400 to-sky-600 text-white font-extrabold text-2xl flex items-center justify-center border-2 border-sky-300 shadow-sm flex-shrink-0">
              {activeConsultant.initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-black text-[#0F2942] tracking-tight">
                  {activeConsultant.name}
                </h1>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200">
                  {activeConsultant.license}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {activeConsultant.title} · {activeConsultant.location} · {activeConsultant.experience} Experience
              </p>
              <div className="mt-2 flex items-center gap-3 text-xs">
                <span className="font-semibold text-sky-700 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-sky-500" />
                  NMC Verified Practitioner
                </span>
                <span className="text-slate-300">•</span>
                <span className="text-slate-600">Rate: Rs. {activeConsultant.feeNpr} NPR / 50 min</span>
              </div>
            </div>
          </div>

          {/* Availability Toggle */}
          <div className="flex items-center space-x-3 bg-[#F0F8FF] p-3 rounded-2xl border border-sky-200 self-start md:self-auto">
            <span className="text-xs font-bold text-slate-700">Online Consultations:</span>
            <button
              onClick={() => setIsAcceptingPatients(!isAcceptingPatients)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                isAcceptingPatients 
                  ? 'bg-sky-500 text-white shadow-2xs' 
                  : 'bg-slate-200 text-slate-600'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${isAcceptingPatients ? 'bg-white animate-pulse' : 'bg-slate-400'}`}></span>
              <span>{isAcceptingPatients ? 'Available' : 'Paused'}</span>
            </button>
          </div>
        </div>

        {/* 4 Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-sky-200 shadow-soft">
            <div className="text-xs font-bold uppercase tracking-wider text-sky-600">{translate("Active Bookings")}</div>
            <div className="text-2xl font-black text-[#0F2942] mt-1">{consultantAppointments.length}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{translate("Roster total")}</div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-sky-200 shadow-soft">
            <div className="text-xs font-bold uppercase tracking-wider text-sky-600">{translate("Sessions Completed")}</div>
            <div className="text-2xl font-black text-[#0F2942] mt-1">{completedCount}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Telemetry verified</div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-sky-200 shadow-soft">
            <div className="text-xs font-bold uppercase tracking-wider text-sky-600">{translate("eSewa Revenue")}</div>
            <div className="text-2xl font-black text-[#0F2942] mt-1">Rs. {totalRevenueNpr.toLocaleString()}</div>
            <div className="text-[11px] text-sky-600 mt-0.5">NPR verified</div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-sky-200 shadow-soft">
            <div className="text-xs font-bold uppercase tracking-wider text-sky-600">{translate("Client Rating")}</div>
            <div className="text-2xl font-black text-[#0F2942] mt-1">4.9 / 5.0</div>
            <div className="text-[11px] text-slate-400 mt-0.5">84 verified reviews</div>
          </div>
        </div>

        {/* Navigation Tabs in Baby Blue & White */}
        <div className="fluo-workspace-tabs flex overflow-x-auto text-xs font-bold" role="group" aria-label={translate("Dashboard sections")}>
          <button onClick={() => setActiveTab('profile')} className={`py-3 px-4 rounded-xl transition whitespace-nowrap ${activeTab === 'profile' ? 'bg-sky-500 text-white' : 'bg-white text-slate-600 border border-sky-200/60'}`}>{translate("Profile & Booking")}</button>
          <button
            onClick={() => setActiveTab('roster')}
            className={`py-3 px-4 rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'roster'
                ? 'bg-sky-500 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:text-sky-800 hover:bg-sky-50 border border-sky-200/60'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>{translate("Patient Roster (")}{consultantAppointments.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('notes')}
            className={`py-3 px-4 rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'notes'
                ? 'bg-sky-500 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:text-sky-800 hover:bg-sky-50 border border-sky-200/60'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>{translate("Clinical Records (")}{clinicalNotes.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('schedule')}
            className={`py-3 px-4 rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'schedule'
                ? 'bg-sky-500 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:text-sky-800 hover:bg-sky-50 border border-sky-200/60'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{translate("Availability Slots")}</span>
          </button>

          <button
            onClick={() => setActiveTab('earnings')}
            className={`py-3 px-4 rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'earnings'
                ? 'bg-sky-500 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:text-sky-800 hover:bg-sky-50 border border-sky-200/60'
            }`}
          >
            <DollarSign className="w-4 h-4" />
            <span>{translate("eSewa Payouts & Settlement")}</span>
          </button>
        </div>

        {/* Tab 1: Patient Roster */}
        {activeTab === 'roster' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F2942] uppercase tracking-wider">
                {translate("Booked Consultations")}
              </h2>
              <span className="text-xs text-sky-700 font-semibold">
                Client privacy protected via pseudonymous handles
              </span>
            </div>

            <div className="space-y-4">
              {consultantAppointments.map(apt => (
                <div
                  key={apt.id}
                  className="bg-white rounded-3xl border border-sky-200 p-6 shadow-soft space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center space-x-3.5">
                      <div className="w-12 h-12 rounded-2xl bg-[#F0F8FF] text-sky-800 font-bold flex items-center justify-center text-sm border border-sky-200">
                        {apt.clientName.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-[#0F2942] text-base">{apt.clientName}</h3>
                          <span className="text-[10px] font-semibold text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-full border border-sky-200">
                            {apt.bookingCode}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {apt.date} · {translate(apt.mode)} · <strong className="text-sky-700 font-mono">Rs. {apt.feeNpr} NPR</strong>
                        </p>
                      </div>
                    </div>

                    <span className={`self-start sm:self-auto text-xs font-bold px-3 py-1 rounded-full ${
                      apt.status === 'Confirmed'
                        ? 'bg-sky-50 text-sky-800 border border-sky-200'
                        : apt.status === 'Completed'
                        ? 'bg-slate-100 text-slate-700 border border-slate-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}>
                      {translate(apt.status)}
                    </span>
                  </div>

                  {/* Pre-care Patient Note */}
                  <div className="bg-[#F0F8FF] p-3.5 rounded-2xl border border-sky-100 text-xs">
                    <span className="font-bold text-[#0F2942]">Patient's Confidential Concern: </span>
                    <span className="text-slate-700">{apt.concerns}</span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center justify-between pt-2 border-t border-sky-100 gap-3 text-xs">
                    <div className="flex items-center space-x-2">
                      {apt.status === 'Confirmed' && apt.mode === 'Video Call' && <button
                        onClick={() => openVideoRoom(apt)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl shadow-xs transition"
                      >
                        <Video className="w-3.5 h-3.5" />
                        <span>{translate("Start Telehealth Session")}</span>
                      </button>}

                      {apt.status !== 'Completed' && (
                        <button
                          onClick={() => completeAppointment(apt.id)}
                          className="px-3.5 py-2 bg-white hover:bg-sky-50 border border-sky-200 text-sky-800 font-bold rounded-xl transition"
                        >
                          {translate("Mark as Completed")}
                        </button>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        setSelectedAptId(apt.id);
                        setActiveTab('notes');
                      }}
                      className="text-xs font-bold text-sky-600 hover:underline flex items-center gap-1"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{translate("Write Clinical Note")}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: Clinical Records & Notes */}
        {activeTab === 'notes' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            
            {/* Form to add note */}
            <div className="md:col-span-6 bg-white rounded-3xl p-6 sm:p-8 border border-sky-200 shadow-soft space-y-5">
              <div>
                <h2 className="text-xl font-bold text-[#0F2942]">{translate("New Clinical Consultation Note")}</h2>
                <p className="text-xs text-slate-500">
                  {translate("Save consultation notes for your patient sessions.")}
                </p>
              </div>

              <form onSubmit={handleCreateNote} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {translate("Select Patient Session")}
                  </label>
                  <select
                    required
                    value={selectedAptId}
                    onChange={(e) => setSelectedAptId(e.target.value)}
                    className="w-full p-2.5 bg-[#F0F8FF]/60 border border-sky-200 rounded-xl focus:bg-white focus:outline-none"
                  >
                    <option value="" disabled>{translate("Select a patient session")}</option>
                    {consultantAppointments.map(a => (
                      <option key={a.id} value={a.id}>
                        {a.clientName} ({a.bookingCode} - {a.date})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {translate("Therapeutic Observations & Diagnostic Impression")}
                  </label>
                  <textarea
                    maxLength={10000}
                    rows={4}
                    required
                    value={noteSummary}
                    onChange={(e) => setNoteSummary(e.target.value)}
                    placeholder="e.g. Client presented with acute panic symptoms triggered by engineering finals. Introduced cognitive reframing..."
                    className="w-full p-3 bg-[#F0F8FF]/60 border border-sky-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-400/40"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {translate("Prescribed Coping Homework / Exercises")}
                  </label>
                  <input
                    type="text"
                    value={noteHomework}
                    maxLength={3000}
                    onChange={(e) => setNoteHomework(e.target.value)}
                    placeholder="e.g. 4-7-8 breathing practice twice daily, worry journal"
                    className="w-full p-2.5 bg-[#F0F8FF]/60 border border-sky-200 rounded-xl focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {translate("Follow-up Recommendation")}
                  </label>
                  <input
                    type="text"
                    value={noteFollowUp}
                    maxLength={1000}
                    onChange={(e) => setNoteFollowUp(e.target.value)}
                    placeholder="e.g. Schedule review session in 7 to 10 days"
                    className="w-full p-2.5 bg-[#F0F8FF]/60 border border-sky-200 rounded-xl focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingNote || clinicalNotesLoading || !selectedAptId}
                  className="w-full py-3 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl shadow-xs transition"
                >
                  {savingNote ? translate("Saving…") : translate("Save Clinical Record")}
                </button>
              </form>
            </div>

            {/* List of past clinical notes */}
            <div className="md:col-span-6 space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                {translate("Saved Patient Records (")}{clinicalNotes.length})
              </h3>

              <div className="space-y-3">
                {clinicalNotesLoading && <p role="status" className="text-sm text-slate-600">{translate("Loading clinical records…")}</p>}
                {clinicalNotesError && <p role="alert" className="text-sm text-rose-700">{translate(clinicalNotesError)}</p>}
                {clinicalNotes.map(n => (
                  <div key={n.id} className="bg-white rounded-2xl border border-sky-200 p-5 shadow-soft space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <strong className="text-[#0F2942]">{n.clientName}</strong>
                      <span className="text-slate-400">{n.date}</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed">{n.summary}</p>
                    <div className="pt-2 border-t border-sky-100 flex items-center justify-between text-[11px]">
                      <span className="text-sky-700 font-semibold">{translate("Homework:")}{' '}{n.homework}</span>
                      <span className="text-slate-500">{n.nextStep}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* Tab 3: Availability & Slot Manager */}
        {activeTab === 'schedule' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-sky-200 shadow-soft max-w-2xl space-y-6">
            <div>
              <h2 className="text-xl font-bold text-[#0F2942]">{translate("Manage Practice Hours & Booking Slots")}</h2>
              <p className="text-xs text-slate-500">
                Turn booking windows on or off. Patients will see these live in their booking calendar.
              </p>
            </div>

            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                {translate("Daily Consultation Time Slots")}
              </span>

              {Object.entries(consultantSlots).map(([slot, isEnabled]) => (
                <div
                  key={slot}
                  onClick={() => toggleConsultantSlot(slot)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                    isEnabled
                      ? 'bg-sky-50 border-sky-300 text-sky-900 shadow-2xs'
                      : 'bg-[#F8FBFE] border-slate-200 text-slate-400'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Clock className={`w-4 h-4 ${isEnabled ? 'text-sky-500' : 'text-slate-400'}`} />
                    <span className="font-bold text-sm">{slot}</span>
                  </div>

                  <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
                    isEnabled 
                      ? 'bg-white text-sky-700 border-sky-200' 
                      : 'bg-slate-100 text-slate-500 border-slate-200'
                  }`}>
                    {isEnabled ? 'Open for Booking' : 'Closed'}
                  </span>
                </div>
              ))}
            </div>

            <div className="p-4 bg-[#F0F8FF] rounded-2xl border border-sky-100 text-xs text-slate-600">
              <strong className="text-[#0F2942] block mb-1">{translate("Standard Session Length: 50 minutes")}</strong>
              Buffer interval of 10 minutes is automatically applied between video appointments.
            </div>
          </div>
        )}

        {activeTab === 'profile' && <DoctorProfileEditor />}

        {/* Tab 4: eSewa Payouts & Settlement */}
        {activeTab === 'earnings' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-sky-200 shadow-soft max-w-2xl space-y-6">
            <div>
              <h2 className="text-xl font-bold text-[#0F2942]">{translate("eSewa Practitioner Payouts")}</h2>
              <p className="text-xs text-slate-500">
                Direct digital remittance via Nepal's official eSewa digital wallet gateway.
              </p>
            </div>

            <div className="p-6 bg-gradient-to-r from-sky-50 to-[#F0F8FF] rounded-3xl border border-sky-200 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-800">{translate("Available Payout Balance")}</span>
                <span className="text-xs text-sky-600 font-semibold">Zero Commission Period (FYP)</span>
              </div>
              <div className="text-3xl sm:text-4xl font-black text-[#0F2942]">
                Rs. {totalRevenueNpr.toLocaleString()} <span className="text-sm font-semibold text-slate-500">NPR</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-sky-200/60">
                <div>
                  <span className="text-slate-500 block">{translate("Registered eSewa Wallet:")}</span>
                  <strong className="text-slate-800 font-mono">{activeConsultant.esewaNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">{translate("Account Status:")}</span>
                  <strong className="text-sky-700">{translate("Verified Practitioner")}</strong>
                </div>
              </div>
            </div>

            <button
              onClick={handleWithdrawEsewa}
              className="w-full py-3.5 bg-sky-500 hover:bg-sky-600 text-white font-extrabold text-sm rounded-xl shadow-md shadow-sky-300/30 transition hover:scale-[1.01]"
            >
              {translate("Request Settlement to eSewa Wallet")}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
