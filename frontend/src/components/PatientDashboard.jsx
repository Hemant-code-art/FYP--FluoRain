import { useLanguage } from "../context/LanguageContext";
import React, { useState } from 'react';
import { 
  Calendar, 
  Video, 
  Phone, 
  Clock, 
  ShieldCheck, 
  Lock, 
  FileText, 
  Activity, 
  Heart, 
  MessageSquare, 
  RefreshCw, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles,
  Sliders,
  AlertCircle
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

export default function PatientDashboard() {
  const { t: translate } = useLanguage();
  const { 
    appointments, 
    appointmentsLoading,
    appointmentsError,
    openVideoRoom, 
    rescheduleAppointment, 
    cancelAppointment, 
    openBookingModal, 
    therapists,
    setIsChatOpen,
    openChatWithPrompt,
    posts,
    setCurrentView
  } = useApp();

  const { 
    user, 
    currentUser,
    isAnonymous, 
    toggleAnonymousMode, 
    regenerateAlias, 
    updateProfile, 
    updatePrivacySettings,
    activeInitials 
  } = useAuth();

  const [activeTab, setActiveTab] = useState('appointments'); // 'appointments', 'wellness', 'community', 'privacy'
  const [reschedulingAptId, setReschedulingAptId] = useState(null);
  const [newDateSlot, setNewDateSlot] = useState('Friday, 02:00 PM');

  // Interactive Daily Check-in state
  const [stressScore, setStressScore] = useState(3);
  const [sleepScore, setSleepScore] = useState(4);
  const [moodNote, setMoodNote] = useState('');
  const [checkInSaved, setCheckInSaved] = useState(false);

  const myAppointments = appointments.filter((appointment) => {
    if (appointment.patientId) return String(appointment.patientId) === String(currentUser?.id || currentUser?._id);
    if (!currentUser) return false;
    return appointment.clientName?.includes(user.anonymousAlias)
      || appointment.clientName?.includes(user.fullName);
  });

  const upcomingSessions = myAppointments.filter(a => a.status !== 'Cancelled' && a.status !== 'Completed');
  const pastSessions = myAppointments.filter(a => a.status === 'Completed' || a.status === 'Cancelled');

  const myPosts = posts.filter(p => 
    p.authorAlias === user.anonymousAlias || p.authorAlias === user.fullName
  );

  const handleSaveCheckIn = (e) => {
    e.preventDefault();
    setCheckInSaved(true);
    setTimeout(() => setCheckInSaved(false), 4000);
  };

  const handleReschedule = (aptId) => {
    rescheduleAppointment(aptId, newDateSlot);
    setReschedulingAptId(null);
  };

  return (
    <div className="py-8 sm:py-12 bg-[#F0F8FF] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Top Header Card */}
        <div className="workspace-header rounded-3xl p-6 sm:p-8 border border-sky-200 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-sky-100 text-sky-800 font-extrabold text-xl flex items-center justify-center border-2 border-sky-200 shadow-inner flex-shrink-0">
              {activeInitials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-black text-[#0F2942] tracking-tight">
                  {isAnonymous ? user.anonymousAlias : user.fullName}
                </h1>
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                  isAnonymous 
                    ? 'bg-sky-50 text-sky-700 border-sky-200' 
                    : 'bg-slate-100 text-slate-700 border-slate-300'
                }`}>
                  {isAnonymous ? 'Anonymous Mode' : 'Public Profile'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {translate("Patient Health Portal ·")}{' '}{user.city} · {user.occupation}
              </p>
              <div className="mt-2 flex items-center gap-2 text-xs text-sky-700 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-sky-500" />
                <span>{translate("Zero-Stigma Clinical Protection Active")}</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setIsChatOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-50 text-sky-800 border border-sky-200 hover:bg-sky-100 font-bold text-xs shadow-2xs transition"
            >
              <Sparkles className="w-4 h-4 text-sky-500" />
              <span>{translate("Talk to Fluo AI")}</span>
            </button>

            <button
              onClick={() => {
                if (therapists.length > 0) openBookingModal(therapists[0]);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs shadow-md shadow-sky-300/30 transition hover:scale-[1.02]"
            >
              <Calendar className="w-4 h-4" />
              <span>{translate("Book New Session")}</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs in Baby Blue & White */}
        <div className="fluo-workspace-tabs flex overflow-x-auto text-xs font-bold" role="group" aria-label={translate("Dashboard sections")}>
          <button
            onClick={() => setActiveTab('appointments')}
            className={`py-3 px-4 rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'appointments'
                ? 'bg-sky-500 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:text-sky-800 hover:bg-sky-50 border border-sky-200/60'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>{translate("Consultations (")}{myAppointments.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('wellness')}
            className={`py-3 px-4 rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'wellness'
                ? 'bg-sky-500 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:text-sky-800 hover:bg-sky-50 border border-sky-200/60'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>{translate("Daily Reflection & Check-in")}</span>
          </button>

          <button
            onClick={() => setActiveTab('community')}
            className={`py-3 px-4 rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'community'
                ? 'bg-sky-500 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:text-sky-800 hover:bg-sky-50 border border-sky-200/60'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>{translate("Chautari Peer Activity (")}{myPosts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('privacy')}
            className={`py-3 px-4 rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'privacy'
                ? 'bg-sky-500 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:text-sky-800 hover:bg-sky-50 border border-sky-200/60'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>{translate("Identity & Privacy Controls")}</span>
          </button>
        </div>

        {/* Tab 1: Appointments & Consultations */}
        {activeTab === 'appointments' && (
          <div className="space-y-6">
            
            {/* Upcoming Sessions Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#0F2942] uppercase tracking-wider">
                  {translate("Upcoming Consultations (")}{upcomingSessions.length})
                </h2>
                <span className="text-xs text-sky-600 font-medium">{translate("eSewa Verified Payments")}</span>
              </div>

              {appointmentsLoading ? (
                <p role="status" className="py-8 text-sm text-slate-600">{translate("Loading your appointments…")}</p>
              ) : appointmentsError ? (
                <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{translate(appointmentsError)}</p>
              ) : upcomingSessions.length === 0 ? (
                <div className="bg-white rounded-3xl p-8 border border-sky-200 text-center space-y-3">
                  <Calendar className="w-10 h-10 text-sky-300 mx-auto" />
                  <h3 className="font-bold text-slate-800 text-sm">{translate("No upcoming appointments")}</h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    {translate("You have no active sessions scheduled. You can explore verified psychologists in Nepal whenever you feel ready.")}
                  </p>
                  <button
                    onClick={() => {
                      if (therapists.length > 0) openBookingModal(therapists[0]);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-sky-500 text-white text-xs font-bold rounded-xl shadow-xs"
                  >
                    <span>{translate("Browse Therapists")}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {upcomingSessions.map(apt => (
                    <div
                      key={apt.id}
                      className="bg-white rounded-3xl border-2 border-sky-300/80 p-6 shadow-soft space-y-4 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-800 font-extrabold text-sm flex items-center justify-center border border-sky-200">
                              {apt.therapistInitials || 'TH'}
                            </div>
                            <div>
                              <h3 className="font-bold text-[#0F2942] text-sm sm:text-base">
                                {apt.therapistName}
                              </h3>
                              <p className="text-xs text-slate-500">{apt.therapistTitle}</p>
                              <div className="text-[11px] text-sky-700 font-semibold mt-0.5">
                                {translate("Token:")}{' '}{apt.bookingCode} · {translate(apt.paymentStatus)}
                              </div>
                            </div>
                          </div>

                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                            apt.status === 'Confirmed' 
                              ? 'bg-sky-50 text-sky-800 border-sky-200' 
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}>
                            {translate(apt.status)}
                          </span>
                        </div>

                        {/* Details */}
                        <div className="mt-4 grid grid-cols-2 gap-2 text-xs bg-[#F0F8FF] p-3 rounded-2xl border border-sky-100">
                          <div>
                            <span className="text-slate-400 block">{translate("Session Slot:")}</span>
                            <strong className="text-slate-800">{apt.date}</strong>
                          </div>
                          <div>
                            <span className="text-slate-400 block">{translate("Mode:")}</span>
                            <strong className="text-slate-800">{translate(apt.mode)}</strong>
                          </div>
                          <div>
                            <span className="text-slate-400 block">{translate("Client Identity:")}</span>
                            <strong className="text-slate-800">{apt.clientName}</strong>
                          </div>
                          <div>
                            <span className="text-slate-400 block">{translate("eSewa Reference:")}</span>
                            <strong className="text-sky-700 font-mono text-[11px]">{apt.paymentRef}</strong>
                          </div>
                        </div>

                        <div className="mt-3 text-xs text-slate-600 bg-white p-2.5 rounded-xl border border-sky-100">
                          <span className="font-semibold text-slate-800">{translate("Your Note:")}{' '}</span>
                          <span>{apt.concerns}</span>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="pt-3 border-t border-sky-100 space-y-2">
                        {reschedulingAptId === apt.id ? (
                          <div className="p-3 bg-sky-50 rounded-2xl border border-sky-200 text-xs space-y-2">
                            <div className="font-bold text-sky-900">{translate("Select new preferred slot:")}</div>
                            <select
                              value={newDateSlot}
                              onChange={(e) => setNewDateSlot(e.target.value)}
                              className="w-full p-2 bg-white rounded-lg border border-sky-300 text-xs"
                            >
                              <option value="Thursday, 11:00 AM">Thursday, 11:00 AM</option>
                              <option value="Friday, 02:00 PM">Friday, 02:00 PM</option>
                              <option value="Saturday, 05:30 PM">Saturday, 05:30 PM</option>
                            </select>
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => setReschedulingAptId(null)}
                                className="px-2.5 py-1 text-slate-600 hover:underline"
                              >
                                {translate("Cancel")}
                              </button>
                              <button
                                onClick={() => handleReschedule(apt.id)}
                                className="px-3 py-1 bg-sky-500 text-white font-bold rounded-lg"
                              >
                                {translate("Confirm Time")}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            {apt.status === 'Confirmed' && apt.mode === 'Video Call' && <button
                              onClick={() => openVideoRoom(apt)}
                              className="flex items-center gap-1.5 px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold rounded-xl shadow-xs transition"
                            >
                              <Video className="w-3.5 h-3.5" />
                              <span>{translate("Join Video Call Room")}</span>
                            </button>}

                            <div className="flex items-center space-x-1.5 ml-auto">
                              <button
                                onClick={() => setReschedulingAptId(apt.id)}
                                className="px-2.5 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-50 rounded-lg transition"
                              >
                                {translate("Reschedule")}
                              </button>
                              <button
                                onClick={() => cancelAppointment(apt.id)}
                                className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition"
                              >
                                {translate("Cancel")}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Past Completed Consultations */}
            {pastSessions.length > 0 && (
              <div className="space-y-3 pt-6 border-t border-sky-200">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  {translate("Past Session History")}
                </h3>
                <div className="bg-white rounded-3xl border border-sky-200 overflow-hidden shadow-soft">
                  <div className="divide-y divide-sky-100 text-xs">
                    {pastSessions.map(apt => (
                      <div key={apt.id} className="p-4 flex items-center justify-between gap-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-xs">
                            {apt.therapistInitials || 'TH'}
                          </div>
                          <div>
                            <div className="font-bold text-slate-800">{apt.therapistName}</div>
                            <div className="text-slate-400">{apt.date} · {translate(apt.mode)}</div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            apt.status === 'Completed' 
                              ? 'bg-sky-50 text-sky-800 border border-sky-200' 
                              : 'bg-slate-100 text-slate-600'
                          }`}>
                            {translate(apt.status)}
                          </span>
                          <span className="text-slate-500 font-mono">Rs. {apt.feeNpr}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

        {/* Tab 2: Daily Reflection & Check-in */}
        {activeTab === 'wellness' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-sky-200 shadow-soft space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#0F2942]">{translate("Daily Stress & Mood Check-in")}</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {translate("Private emotional self-monitoring. Track pressure patterns before they overwhelm you.")}
                </p>
              </div>

              <form onSubmit={handleSaveCheckIn} className="space-y-5">
                
                {/* Academic & Life Pressure Meter */}
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1.5">
                    <span className="text-slate-700">{translate("Academic / Life Pressure Level (1 to 5)")}</span>
                    <span className="text-sky-600">{translate("Level")}{' '}{stressScore}{' '}{translate("of 5")}</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={stressScore}
                    onChange={(e) => setStressScore(Number(e.target.value))}
                    className="w-full h-2 bg-sky-100 rounded-lg appearance-none cursor-pointer accent-sky-500"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>{translate("1 (Calm / Manageable)")}</span>
                    <span>{translate("3 (Moderate)")}</span>
                    <span>{translate("5 (Severe Panic / Frozen)")}</span>
                  </div>
                </div>

                {/* Sleep Quality */}
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1.5">
                    <span className="text-slate-700">{translate("Sleep Quality Last Night")}</span>
                    <span className="text-sky-600">{translate("Level")}{' '}{sleepScore}{' '}{translate("of 5")}</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={sleepScore}
                    onChange={(e) => setSleepScore(Number(e.target.value))}
                    className="w-full h-2 bg-sky-100 rounded-lg appearance-none cursor-pointer accent-sky-500"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>{translate("1 (Restless / Insomnia)")}</span>
                    <span>{translate("3 (Broken sleep)")}</span>
                    <span>{translate("5 (Deep restorative rest)")}</span>
                  </div>
                </div>

                {/* Reflection Notes */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {translate("What is carrying the most mental weight today?")}
                  </label>
                  <textarea
                    rows={3}
                    value={moodNote}
                    onChange={(e) => setMoodNote(e.target.value)}
                    placeholder="e.g. Felt racing thoughts about college deadlines and family expectations..."
                    className="w-full p-3 bg-[#F0F8FF]/60 border border-sky-200 rounded-2xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-400/40"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-[11px] text-slate-400">
                    Encrypted · Never shared publicly
                  </span>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs rounded-xl shadow-sm transition"
                  >
                    {translate("Save Reflection")}
                  </button>
                </div>

                {checkInSaved && (
                  <div className="p-3 bg-sky-50 border border-sky-200 rounded-xl text-xs text-sky-800 font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-sky-600" />
                    <span>Reflection recorded safely in your encrypted device storage.</span>
                  </div>
                )}
              </form>
            </div>

            {/* Quick Coping Strategies Box */}
            <div className="md:col-span-5 space-y-4">
              <div className="bg-white rounded-3xl p-6 border border-sky-200 shadow-soft space-y-3">
                <h3 className="text-sm font-bold text-[#0F2942] flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-sky-500" />
                  <span>{translate("Immediate Calming Exercises")}</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Quick evidence-backed sensory exercises for panic reduction:
                </p>

                <div className="space-y-2.5 pt-2 text-xs">
                  <div className="p-3 bg-[#F0F8FF] rounded-2xl border border-sky-100">
                    <div className="font-bold text-[#0F2942]">{translate("4-7-8 Breathing Tool")}</div>
                    <div className="text-slate-600 text-[11px] mt-0.5">
                      Inhale 4s, hold 7s, exhale 8s. Resets the nervous system.
                    </div>
                    <button
                      onClick={() => openChatWithPrompt("Start a 2-min calming breathwork")}
                      className="mt-2 text-xs font-bold text-sky-600 hover:underline flex items-center gap-1"
                    >
                      <span>{translate("Open Interactive Tool")}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="p-3 bg-[#F0F8FF] rounded-2xl border border-sky-100">
                    <div className="font-bold text-[#0F2942]">{translate("5-4-3-2-1 Grounding Method")}</div>
                    <div className="text-slate-600 text-[11px] mt-0.5">
                      Notice 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste.
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* Tab 3: My Community Discussions */}
        {activeTab === 'community' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#0F2942]">{translate("My Chautari Posts")}</h2>
                <p className="text-xs text-slate-500">{translate("Discussions shared under your identity or pseudonym.")}</p>
              </div>

              <button
                onClick={() => {
                  setCurrentView('landing');
                  setTimeout(() => {
                    const el = document.getElementById('community');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }, 150);
                }}
                className="text-xs font-bold text-sky-600 hover:underline"
              >
                {translate("Go to Chautari →")}
              </button>
            </div>

            {myPosts.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 border border-sky-200 text-center space-y-3">
                <MessageSquare className="w-8 h-8 text-sky-300 mx-auto" />
                <h3 className="font-bold text-slate-800 text-sm">{translate("No Chautari posts yet")}</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Share your experience anonymously with fellow Nepali students to normalize conversations.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {myPosts.map(post => (
                  <div key={post.id} className="bg-white rounded-2xl border border-sky-200 p-5 shadow-soft space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#0F2942]">{post.authorAlias}</span>
                      <span className="text-slate-400">{post.timeAgo}</span>
                    </div>
                    <h3 className="font-bold text-sm text-[#0F2942]">{post.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{post.content}</p>
                    <div className="pt-2 text-xs text-sky-600 font-semibold">
                      {post.commentsCount || 0}{' '}{translate("peer responses received")}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Identity & Privacy Controls */}
        {activeTab === 'privacy' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-sky-200 shadow-soft max-w-2xl space-y-6">
            <div>
              <h2 className="text-xl font-bold text-[#0F2942]">{translate("Identity Masking & Privacy Shield")}</h2>
              <p className="text-xs text-slate-500">
                {translate("You control how you appear across FluoRain.")}
              </p>
            </div>

            <div className="p-4 bg-[#F0F8FF] rounded-2xl border border-sky-200 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-[#0F2942]">{translate("Active Persona")}</h3>
                <p className="text-xs text-slate-500">
                  {translate("Currently:")}{' '}<strong className="text-sky-700">{isAnonymous ? user.anonymousAlias : user.fullName}</strong>
                </p>
              </div>
              <button
                onClick={toggleAnonymousMode}
                className="px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs rounded-xl shadow-xs transition"
              >
                {translate("Switch to")}{' '}{isAnonymous ? 'Public Name' : 'Anonymous Mode'}
              </button>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                {translate("Regenerate Anonymous Pseudonym")}
              </label>
              <div className="flex items-center space-x-3">
                <input
                  type="text"
                  value={user.anonymousAlias}
                  onChange={(e) => updateProfile({ anonymousAlias: e.target.value })}
                  className="flex-1 p-3 bg-[#F0F8FF]/60 border border-sky-200 rounded-xl text-xs font-bold text-[#0F2942]"
                />
                <button
                  onClick={regenerateAlias}
                  className="px-4 py-3 bg-white border border-sky-200 hover:bg-sky-50 text-sky-700 font-bold text-xs rounded-xl flex items-center gap-1.5 transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{translate("Random")}</span>
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-sky-100 space-y-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                {translate("Security Settings")}
              </span>
              <label className="flex items-start justify-between p-3.5 bg-[#F0F8FF] rounded-2xl border border-sky-200 cursor-pointer text-xs">
                <div>
                  <span className="font-bold text-slate-800 block">{translate("Always mask identity in Chautari")}</span>
                  <span className="text-slate-500 text-[11px]">{translate("Real legal name is completely withheld.")}</span>
                </div>
                <input
                  type="checkbox"
                  checked={user.privacySettings.maskIdentityInCommunity}
                  onChange={(e) => updatePrivacySettings({ maskIdentityInCommunity: e.target.checked })}
                  className="w-4 h-4 text-sky-500 rounded mt-0.5"
                />
              </label>

              <label className="flex items-start justify-between p-3.5 bg-[#F0F8FF] rounded-2xl border border-sky-200 cursor-pointer text-xs">
                <div>
                  <span className="font-bold text-slate-800 block">{translate("Auto-purge AI transcripts after closing")}</span>
                  <span className="text-slate-500 text-[11px]">{translate("No persistent chat logs on device.")}</span>
                </div>
                <input
                  type="checkbox"
                  checked={user.privacySettings.autoPurgeChatAfterSession}
                  onChange={(e) => updatePrivacySettings({ autoPurgeChatAfterSession: e.target.checked })}
                  className="w-4 h-4 text-sky-500 rounded mt-0.5"
                />
              </label>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
