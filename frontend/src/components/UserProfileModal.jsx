import { useLanguage } from "../context/LanguageContext";
import React, { useState } from 'react';
import { 
  X, 
  Shield, 
  Lock, 
  RefreshCw, 
  Sliders,
  User,
  LogOut,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  Mail,
  Phone,
  MapPin,
  Briefcase
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

export default function UserProfileModal() {
  const { t: translate } = useLanguage();
  const { 
    currentUser,
    user, 
    isAnonymous, 
    toggleAnonymousMode, 
    regenerateAlias, 
    updateProfile, 
    updatePrivacySettings,
    activeInitials
  } = useAuth();

  const { 
    isProfileOpen, 
    setIsProfileOpen,
    setIsSignOutConfirmOpen,
    setCurrentView
  } = useApp();

  // Tabs: 'settings' (Profile & Identity) | 'privacy' (Privacy & Security Controls)
  const [activeTab, setActiveTab] = useState('settings');

  if (!isProfileOpen) return null;

  const handleLogout = () => {
    setIsSignOutConfirmOpen(true);
  };

  const handleGoToDashboard = () => {
    setIsProfileOpen(false);
    const role = currentUser?.role || 'patient';
    if (role === 'admin') setCurrentView('admin');
    else if (role === 'doctor') setCurrentView('consultant');
    else setCurrentView('patient');
  };

  const userRole = currentUser?.role || 'patient';
  const displayName = isAnonymous ? user.anonymousAlias : (user.fullName || 'Fluo User');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/40 backdrop-blur-xs animate-fade-in">
      <div className="fluo-dialog relative w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-sky-200 flex flex-col max-h-[90vh]">
        
        {/* Header in Baby Blue Gradient */}
        <div className="px-6 py-5 dialog-header text-white flex items-center justify-between">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/20 text-white font-extrabold flex items-center justify-center text-base border border-white/30 shadow-inner">
              {activeInitials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg leading-tight text-white truncate max-w-[220px]">
                  {displayName}
                </h3>
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/25 text-white border border-white/30">
                  {userRole}
                </span>
              </div>
              <p className="text-xs text-sky-100 font-medium mt-0.5">
                {user.email || 'Confidential Mental Health Account'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsProfileOpen(false)}
            className="p-1.5 text-white/80 hover:text-white rounded-xl hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation (Settings & Privacy only - No booking history) */}
        <div className="flex border-b border-sky-100 px-6 bg-[#F0F8FF]/60 text-xs font-bold">
          <button
            onClick={() => setActiveTab('settings')}
            className={`py-3.5 px-4 border-b-2 transition flex items-center gap-2 ${
              activeTab === 'settings'
                ? 'border-sky-500 text-sky-700 bg-white/80'
                : 'border-transparent text-slate-500 hover:text-sky-800'
            }`}
          >
            <Sliders className="w-4 h-4 text-sky-500" />
            <span>{translate("Profile & Persona Settings")}</span>
          </button>

          <button
            onClick={() => setActiveTab('privacy')}
            className={`py-3.5 px-4 border-b-2 transition flex items-center gap-2 ${
              activeTab === 'privacy'
                ? 'border-sky-500 text-sky-700 bg-white/80'
                : 'border-transparent text-slate-500 hover:text-sky-800'
            }`}
          >
            <Shield className="w-4 h-4 text-sky-500" />
            <span>{translate("Privacy & Security Controls")}</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5 text-sm bg-white">
          
          {/* TAB 1: Profile & Persona Settings */}
          {activeTab === 'settings' && (
            <div className="space-y-5">
              
              {/* Identity Masking Mode Toggle */}
              {userRole === 'patient' && (
                <div className="p-4 bg-[#F0F8FF] rounded-2xl border border-sky-200 flex items-center justify-between gap-4">
                  <div>
                    <h4 className="font-bold text-[#0F2942] text-xs sm:text-sm">{translate("Anonymous Identity Shield")}</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {translate("Switch between your random pseudonym in Chautari and your real legal profile.")}
                    </p>
                  </div>

                  <button
                    onClick={toggleAnonymousMode}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 ${
                      isAnonymous
                        ? 'bg-sky-500 text-white shadow-xs'
                        : 'bg-white border border-sky-200 text-sky-800 hover:bg-sky-50'
                    }`}
                  >
                    {isAnonymous ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{isAnonymous ? 'Masked' : 'Public'}</span>
                  </button>
                </div>
              )}

              {/* Persona Pseudonym Generator */}
              {userRole === 'patient' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-sky-900 uppercase tracking-wider">
                      {translate("Anonymous Chautari Alias")}
                    </label>
                    <button
                      onClick={regenerateAlias}
                      className="text-xs text-sky-600 font-bold hover:underline flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3 text-sky-500" />
                      <span>{translate("Generate Random")}</span>
                    </button>
                  </div>

                  <div className="flex items-center space-x-2.5">
                    <input
                      type="text"
                      value={user.anonymousAlias || 'CalmBreeze'}
                      onChange={(e) => updateProfile({ anonymousAlias: e.target.value })}
                      className="flex-1 px-4 py-2.5 bg-[#F0F8FF]/60 border border-sky-200 rounded-xl text-xs sm:text-sm font-bold text-[#0F2942] focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-400"
                    />
                    <div className="w-10 h-10 rounded-xl bg-sky-100 border border-sky-200 flex items-center justify-center font-bold text-sky-800 text-xs shadow-inner">
                      {activeInitials}
                    </div>
                  </div>
                </div>
              )}

              {/* User Real Account Details (Settings) */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-sky-800 uppercase tracking-wider">
                  {translate("Account Details")}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 bg-[#F0F8FF]/50 rounded-xl border border-sky-100 flex items-center gap-2.5">
                    <User className="w-4 h-4 text-sky-500 shrink-0" />
                    <div className="truncate">
                      <span className="text-slate-400 block text-[10px]">{translate("Full Name")}</span>
                      <strong className="text-slate-800">{user.fullName || 'Anonymous Patient'}</strong>
                    </div>
                  </div>

                  <div className="p-3 bg-[#F0F8FF]/50 rounded-xl border border-sky-100 flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-sky-500 shrink-0" />
                    <div className="truncate">
                      <span className="text-slate-400 block text-[10px]">{translate("Email Address")}</span>
                      <strong className="text-slate-800">{user.email || 'No email available'}</strong>
                    </div>
                  </div>

                  <div className="p-3 bg-[#F0F8FF]/50 rounded-xl border border-sky-100 flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-sky-500 shrink-0" />
                    <div className="truncate">
                      <span className="text-slate-400 block text-[10px]">{translate("Contact (Nepal)")}</span>
                      <strong className="text-slate-800">{user.phone || '+977 9841234567'}</strong>
                    </div>
                  </div>

                  <div className="p-3 bg-[#F0F8FF]/50 rounded-xl border border-sky-100 flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-sky-500 shrink-0" />
                    <div className="truncate">
                      <span className="text-slate-400 block text-[10px]">{translate("Region")}</span>
                      <strong className="text-slate-800">{user.city || 'Kathmandu, Nepal'}</strong>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: Privacy & Security Controls */}
          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <span className="text-xs font-bold text-sky-800 uppercase tracking-wider block">
                {translate("Data Sovereignty & Privacy Controls")}
              </span>

              <div className="space-y-3">
                <label className="flex items-start justify-between p-3.5 bg-[#F0F8FF] rounded-2xl border border-sky-200 cursor-pointer">
                  <div className="pr-4">
                    <span className="font-bold text-[#0F2942] text-xs block">
                      {translate("Always mask identity in Chautari")}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {translate("Ensures your real name and email never leak into forum questions or comments.")}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={user.privacySettings?.maskIdentityInCommunity ?? true}
                    onChange={(e) => updatePrivacySettings({ maskIdentityInCommunity: e.target.checked })}
                    className="w-4 h-4 text-sky-500 rounded mt-0.5"
                  />
                </label>

                <label className="flex items-start justify-between p-3.5 bg-[#F0F8FF] rounded-2xl border border-sky-200 cursor-pointer">
                  <div className="pr-4">
                    <span className="font-bold text-[#0F2942] text-xs block">
                      {translate("Auto-purge AI chat transcripts upon session close")}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Leaves zero persistent conversation history on our server or device.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={user.privacySettings?.autoPurgeChatAfterSession ?? false}
                    onChange={(e) => updatePrivacySettings({ autoPurgeChatAfterSession: e.target.checked })}
                    className="w-4 h-4 text-sky-500 rounded mt-0.5"
                  />
                </label>

                <label className="flex items-start justify-between p-3.5 bg-[#F0F8FF] rounded-2xl border border-sky-200 cursor-pointer">
                  <div className="pr-4">
                    <span className="font-bold text-[#0F2942] text-xs block">
                      {translate("Share confidential pre-care reflection with counselor")}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {translate("Allows therapist to read your brief concerns before your telehealth call starts.")}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={user.privacySettings?.shareEmotionalLogWithTherapist ?? true}
                    onChange={(e) => updatePrivacySettings({ shareEmotionalLogWithTherapist: e.target.checked })}
                    className="w-4 h-4 text-sky-500 rounded mt-0.5"
                  />
                </label>
              </div>

              <div className="p-3.5 bg-sky-50 rounded-2xl border border-sky-200 text-xs text-sky-900 flex items-center gap-3">
                <Shield className="w-5 h-5 text-sky-600 shrink-0" />
                <span className="text-[11px] text-slate-600 leading-relaxed">
                  <strong>Zero-Stigma Architecture:</strong> FluoRain adheres to psychological confidentiality standards. Encrypted on device.
                </span>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer with Dashboard Shortcut and Log Out Option */}
        <div className="p-4 px-6 border-t border-sky-100 bg-[#F0F8FF]/50 flex items-center justify-between gap-3">
          <button
            onClick={handleGoToDashboard}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 hover:text-sky-900 bg-white px-3.5 py-2 rounded-xl border border-sky-200 shadow-2xs hover:bg-sky-50 transition"
          >
            <span>{translate("Go to")}{' '}{userRole === 'doctor' ? 'Doctor' : userRole === 'admin' ? 'Admin' : 'Patient'}{' '}{translate("Dashboard")}</span>
            <ArrowRight className="w-3.5 h-3.5 text-sky-600" />
          </button>

          {/* Log Out Option */}
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100/80 px-3.5 py-2 rounded-xl border border-red-200 transition"
          >
            <LogOut className="w-3.5 h-3.5 text-red-500" />
            <span>{translate("Sign Out")}</span>
          </button>
        </div>

      </div>
    </div>
  );
}
