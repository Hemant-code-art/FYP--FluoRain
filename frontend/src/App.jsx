import { useLanguage } from "./context/LanguageContext";
import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider, useApp } from './context/AppContext';
import CrisisHotlineBanner from './components/CrisisHotlineBanner';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ProblemSection from './components/ProblemSection';
import SolutionJourney from './components/SolutionJourney';
import CommunityChautari from './components/CommunityChautari';
import ProfessionalCare from './components/ProfessionalCare';
import WhyFluoRain from './components/WhyFluoRain';
import HomeDetails from './components/HomeDetails';
import Footer from './components/Footer';

// 3 Dashboards
import PatientDashboard from './components/PatientDashboard';
import ConsultantDashboard from './components/ConsultantDashboard';
import AdminDashboard from './components/AdminDashboard';

// Login Page
import LoginPage from './components/LoginPage';

// Modals
import AIChatbotModal from './components/AIChatbotModal';
import BookingModal from './components/BookingModal';
import EsewaModal from './components/EsewaModal';
import UserProfileModal from './components/UserProfileModal';
import SignOutConfirmModal from './components/SignOutConfirmModal';
import VideoCallRoom from './components/VideoCallRoom';

// Icons for Access Guard
import { AlertTriangle, ShieldAlert, ArrowLeft, LogIn, Lock } from 'lucide-react';

function ProtectedDashboard({ requiredRole, children }) {
  const { isAuthenticated, currentUser, authReady } = useAuth();
  const { setCurrentView } = useApp();

  if (!authReady) {
    return <div className="flex min-h-[50vh] items-center justify-center text-sm font-medium text-slate-600" role="status">Verifying your session…</div>;
  }

  // 1. Not Authenticated -> Show Login Page
  if (!isAuthenticated) {
    return (
      <div className="py-6">
        <div className="max-w-xl mx-auto mb-4 px-4">
          <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 flex items-center gap-3 text-xs text-sky-800">
            <Lock className="w-5 h-5 text-sky-600 shrink-0" />
            <div>
              <strong className="block font-bold">Authentication Required</strong>
              <span>You must log in with your email and password to access this dashboard.</span>
            </div>
          </div>
        </div>
        <LoginPage />
      </div>
    );
  }

  // 2. Role Check: Admin has access to everything; Doctor has access to consultant; Patient has access to patient
  const userRole = currentUser?.role;
  const isAuthorized = 
    userRole === 'admin' || 
    (requiredRole === 'patient' && (userRole === 'patient' || userRole === 'doctor')) ||
    (requiredRole === 'consultant' && userRole === 'doctor') ||
    (requiredRole === userRole);

  if (!isAuthorized) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-sky-200 p-8 shadow-xl text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-extrabold text-[#0F2942]">
            Role Permission Required
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            You are currently logged in as <strong className="text-sky-700 capitalize">{userRole}</strong> ({currentUser?.email}). 
            The <strong className="capitalize">{requiredRole}</strong> dashboard requires specific credentials.
          </p>
          <div className="pt-2 flex flex-col gap-2">
            <button
              onClick={() => setCurrentView('login')}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-sky-500 hover:bg-sky-600 transition shadow-sm flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>Log in with another account</span>
            </button>
            <button
              onClick={() => setCurrentView('landing')}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-slate-600 bg-sky-50 hover:bg-sky-100 border border-sky-200 transition"
            >
              Return to Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}

function MainLayout() {
  const { t: translate } = useLanguage();
  const { toast, currentView } = useApp();

  return (
    <div className="stitch-shell min-h-screen flex flex-col relative">
      {/* 1. Nepal Emergency Helplines Bar */}
      <CrisisHotlineBanner />

      {/* 2. Top Navigation Bar with Role & Dashboard Switcher */}
      <Navbar />

      {/* 3. Main Views & Dashboards */}
      <main className="flex-1 min-w-0" data-view={currentView}>
        {/* Dedicated Login View */}
        {currentView === 'login' && <LoginPage />}

        {currentView === 'problem' && <ProblemSection />}
        {currentView === 'journey' && <SolutionJourney />}
        {currentView === 'community' && <CommunityChautari />}
        {currentView === 'professionals' && <ProfessionalCare />}

        {/* Why FluoRain page */}
        {currentView === 'why' && <WhyFluoRain />}

        {/* Protected Patient Dashboard */}
        {currentView === 'patient' && (
          <ProtectedDashboard requiredRole="patient">
            <PatientDashboard />
          </ProtectedDashboard>
        )}

        {/* Protected Consultant Dashboard */}
        {currentView === 'consultant' && (
          <ProtectedDashboard requiredRole="consultant">
            <ConsultantDashboard />
          </ProtectedDashboard>
        )}

        {/* Protected Admin Dashboard */}
        {currentView === 'admin' && (
          <ProtectedDashboard requiredRole="admin">
            <AdminDashboard />
          </ProtectedDashboard>
        )}

        {/* Landing Page */}
        {currentView === 'landing' && <><Hero /><HomeDetails /></>}
      </main>

      {/* 4. Footer */}
      <Footer />

      {/* Modals & Overlays */}
      <AIChatbotModal />
      <BookingModal />
      <EsewaModal />
      <UserProfileModal />
      <SignOutConfirmModal />
      <VideoCallRoom />

      {/* Centered warning for access restrictions; brief toasts remain unobtrusive. */}
      {toast?.type === 'warning' ? (
        <div className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center px-4 py-8" role="presentation">
          <section role="alert" aria-labelledby="warning-title" aria-describedby="warning-message" className="w-full max-w-md animate-in fade-in zoom-in-95 duration-200 overflow-hidden rounded-2xl border border-amber-200 bg-white p-7 text-center shadow-2xl shadow-slate-900/20 sm:p-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 text-amber-700"><AlertTriangle className="h-7 w-7" /></div>
            <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-amber-700">{translate("Booking notice")}</p>
            <h2 id="warning-title" className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#183748]">{translate("Appointment booking unavailable")}</h2>
            <p id="warning-message" className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-600">{translate(toast.message)}</p>
          </section>
        </div>
      ) : toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce">
          <div className="px-5 py-3.5 rounded-2xl shadow-baby text-xs sm:text-sm font-bold border flex items-center space-x-2.5 bg-sky-500 text-white border-sky-300">
            <span>{translate(toast.message)}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <MainLayout />
      </AppProvider>
    </AuthProvider>
  );
}
