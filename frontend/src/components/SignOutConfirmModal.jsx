import { useLanguage } from "../context/LanguageContext";
import React from 'react';
import { LogOut, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

export default function SignOutConfirmModal() {
  const { t: translate } = useLanguage();
  const { logout } = useAuth();
  const {
    isSignOutConfirmOpen,
    setIsSignOutConfirmOpen,
    setIsProfileOpen,
    setCurrentView,
    showToast
  } = useApp();

  if (!isSignOutConfirmOpen) return null;

  const handleCancel = () => {
    setIsSignOutConfirmOpen(false);
  };

  const handleConfirmSignOut = () => {
    setIsSignOutConfirmOpen(false);
    setIsProfileOpen(false);
    logout();
    showToast('Signed out successfully.');
    setCurrentView('landing');
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs animate-fade-in"
      onClick={handleCancel}
    >
      <div
        className="fluo-dialog relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-sky-200 overflow-hidden p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={handleCancel}
          className="absolute top-4 right-4 p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-sky-50 transition"
          aria-label={translate("Close")}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center text-center space-y-3 pt-1">
          <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200 text-sky-600 flex items-center justify-center shadow-2xs">
            <LogOut className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-extrabold text-[#0F2942] tracking-tight">
            {translate("Are you sure you want to sign out?")}
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            {translate("You will need to sign in again with your email and password to access your dashboard.")}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={handleCancel}
            className="py-2.5 px-4 rounded-xl text-xs font-bold text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 transition"
          >
            {translate("No")}
          </button>
          <button
            type="button"
            onClick={handleConfirmSignOut}
            className="py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-sm transition flex items-center justify-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{translate("Sign Out")}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
