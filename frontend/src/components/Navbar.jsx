import React, { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronRight, HeartHandshake, LogIn, Menu, MessageCircle, ShieldCheck, Sparkles, Stethoscope, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import FluoRainBrand from './FluoRainBrand';

const serviceGroups = [
  {
    id: 'care', title: 'Counseling & appointments', icon: HeartHandshake,
    description: 'Browse sample counselor profiles and learn about booking options.',
    links: [{ label: 'Browse counselors', view: 'professionals' }, { label: 'How booking works', view: 'journey' }]
  },
  {
    id: 'chautari', title: 'Chautari', icon: MessageCircle,
    description: 'Explore peer discussions and choose how you participate.',
    links: [{ label: 'Visit Chautari', view: 'community' }, { label: 'Privacy and participation', view: 'why' }]
  },
  {
    id: 'guidance', title: 'Fluo AI guidance', icon: Sparkles,
    description: 'Start with general information and supportive prompts.',
    links: [{ label: 'Talk with Fluo AI', action: 'chat' }, { label: 'AI safety and limits', view: 'why' }]
  },
  {
    id: 'about', title: 'About FluoRain', icon: ShieldCheck,
    description: 'Understand the approach and the steps from exploration to care.',
    links: [{ label: 'How it works', view: 'journey' }, { label: 'Why FluoRain', view: 'why' }, { label: 'The problem we address', view: 'problem' }]
  }
];

export default function Navbar() {
  const { currentUser, isAuthenticated, activeInitials } = useAuth();
  const { setIsProfileOpen, setIsSignOutConfirmOpen, setIsChatOpen, currentView, setCurrentView } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [activeService, setActiveService] = useState('care');

  const userRole = currentUser?.role;
  const isMarketingView = ['landing', 'problem', 'journey', 'community', 'professionals', 'why'].includes(currentView);
  const pageTitles = { problem: 'The Problem', journey: 'User Journey', community: 'Chautari', professionals: 'Counselors', why: 'Why FluoRain' };
  const activeGroup = serviceGroups.find((group) => group.id === activeService) || serviceGroups[0];

  const goTo = (view) => {
    setCurrentView(view);
    setMobileMenuOpen(false);
    setServicesOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const runLink = (link) => {
    if (link.action === 'chat') {
      setIsChatOpen(true);
      setMobileMenuOpen(false);
      setServicesOpen(false);
      return;
    }
    goTo(link.view);
  };

  const handleSignOut = () => {
    setMobileMenuOpen(false);
    setIsSignOutConfirmOpen(true);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <button onClick={() => goTo('landing')} className="flex shrink-0 items-center gap-2.5 text-left" aria-label="FluoRain home">
          <FluoRainBrand subtitle />
        </button>

        {isMarketingView ? (
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            <div className="relative" onMouseEnter={() => setServicesOpen(true)} onMouseLeave={() => setServicesOpen(false)}>
              <button
                aria-haspopup="true"
                aria-expanded={servicesOpen}
                onClick={() => setServicesOpen((open) => !open)}
                onFocus={() => setServicesOpen(true)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-semibold transition ${servicesOpen ? 'bg-sky-100 text-sky-900' : 'text-slate-700 hover:bg-slate-50 hover:text-sky-800'}`}
              >
                Services <ChevronDown className={`h-4 w-4 transition-transform ${servicesOpen ? 'rotate-180' : ''}`} />
              </button>
              {servicesOpen && (
                <div className="absolute left-0 top-full z-50 pt-2" style={{ width: 'min(44rem, calc(100vw - 2rem))' }}>
                  <div className="grid min-h-[17rem] grid-cols-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl" style={{ gridTemplateColumns: 'minmax(13rem, 0.9fr) 1.25fr' }}>
                    <div className="border-r border-slate-200 bg-[#F6F9F8] p-3">
                      <p className="px-3 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">Explore FluoRain</p>
                      <div className="space-y-1">
                        {serviceGroups.map(({ id, title, icon: Icon }) => (
                          <button key={id} onMouseEnter={() => setActiveService(id)} onFocus={() => setActiveService(id)} onClick={() => setActiveService(id)} className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-3 text-left text-sm transition ${activeService === id ? 'bg-sky-100 font-bold text-sky-900' : 'text-slate-700 hover:bg-white'}`}>
                            <span className="flex items-center gap-2.5"><Icon className="h-4 w-4 text-sky-700" />{title}</span><ChevronRight className="h-4 w-4 text-sky-700" />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="p-6">
                      <p className="text-xs font-bold uppercase tracking-[0.13em] text-sky-700">{activeGroup.title}</p>
                      <p className="mt-2 max-w-sm text-sm leading-6 text-slate-600">{activeGroup.description}</p>
                      <div className="mt-5 space-y-1">
                        {activeGroup.links.map((link) => <button key={link.label} onClick={() => runLink(link)} className="group flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition hover:bg-sky-50 hover:text-sky-900"><span>{link.label}</span><ArrowRight className="h-4 w-4 text-sky-700 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" /></button>)}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <button onClick={() => goTo('journey')} className="rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-sky-800">How it works</button>
            <button onClick={() => goTo('consultant')} className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-sky-800"><Stethoscope className="h-4 w-4" /> For clinicians</button>
            <button onClick={() => goTo('why')} className="rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-sky-800">Why FluoRain</button>
          </nav>
        ) : (
          <div className="hidden items-center gap-3 lg:flex">
            <button onClick={() => goTo('landing')} className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-semibold text-sky-800 transition hover:bg-sky-50">Return to FluoRain</button>
            <span className="text-xs text-slate-500">{pageTitles[currentView] || (currentView === 'login' ? 'Sign in' : `${currentView === 'consultant' ? 'Clinician' : currentView} dashboard`)}</span>
          </div>
        )}

        <div className="flex shrink-0 items-center gap-2">
          <button onClick={() => setIsChatOpen(true)} className="hidden items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-sky-800 transition hover:bg-sky-50 sm:inline-flex"><Sparkles className="h-4 w-4" /> Fluo AI</button>
          {isAuthenticated ? (
            <div className="flex items-center gap-1.5">
              <button onClick={() => goTo(userRole === 'admin' ? 'admin' : userRole === 'doctor' ? 'consultant' : 'patient')} title="Open dashboard" className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-sky-900 transition hover:bg-sky-50"><span className="flex h-7 w-7 items-center justify-center rounded-md bg-sky-700 text-[10px] text-white">{activeInitials}</span><span className="hidden capitalize sm:inline">{userRole}</span></button>
              <button onClick={() => setIsProfileOpen(true)} title="Profile and settings" className="rounded-lg border border-slate-200 p-2.5 text-slate-600 transition hover:border-sky-300 hover:bg-sky-50"><User className="h-4 w-4" /></button>
            </div>
          ) : (
            <div className="hidden items-center gap-1 sm:flex"><button onClick={() => goTo('login')} className="rounded-lg px-3 py-2 text-sm font-semibold text-sky-800 transition hover:bg-sky-50">Sign in</button><button onClick={() => goTo('login')} className="rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-sky-800">Get started</button></div>
          )}
          <button onClick={() => setMobileMenuOpen((open) => !open)} aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileMenuOpen} className="rounded-lg p-2 text-slate-700 transition hover:bg-slate-100 lg:hidden">{mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden">
          <div className="mx-auto max-w-7xl">
            {isAuthenticated && <div className="mb-3 flex items-center justify-between rounded-lg bg-[#F6F9F8] p-3"><button onClick={() => goTo(userRole === 'admin' ? 'admin' : userRole === 'doctor' ? 'consultant' : 'patient')} className="flex items-center gap-2.5 text-left"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-700 text-xs font-bold text-white">{activeInitials}</span><span><span className="block text-sm font-bold text-[#183748]">{currentUser.fullName}</span><span className="text-xs capitalize text-slate-500">{userRole} dashboard</span></span></button><button onClick={handleSignOut} className="text-xs font-semibold text-red-700">Sign out</button></div>}
            <details className="group border-b border-slate-100 py-2"><summary className="flex cursor-pointer list-none items-center justify-between py-2 text-sm font-bold text-[#183748]">Services<ChevronDown className="h-4 w-4 transition group-open:rotate-180" /></summary><div className="space-y-1 pb-2 pl-3">{serviceGroups.map(({ id, title, links }) => <div key={id} className="py-1"><p className="py-1 text-xs font-bold uppercase tracking-wide text-slate-500">{title}</p>{links.map((link) => <button key={link.label} onClick={() => runLink(link)} className="block w-full rounded-md px-2 py-2 text-left text-sm text-slate-700 hover:bg-sky-50">{link.label}</button>)}</div>)}</div></details>
            <button onClick={() => goTo('journey')} className="block w-full border-b border-slate-100 py-3 text-left text-sm font-semibold text-slate-700">How it works</button>
            <button onClick={() => goTo('consultant')} className="block w-full border-b border-slate-100 py-3 text-left text-sm font-semibold text-slate-700">For clinicians</button>
            <button onClick={() => goTo('why')} className="block w-full py-3 text-left text-sm font-semibold text-slate-700">Why FluoRain</button>
            {!isAuthenticated && <div className="mt-3 grid grid-cols-2 gap-2"><button onClick={() => goTo('login')} className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-sky-800">Sign in</button><button onClick={() => goTo('login')} className="rounded-lg bg-sky-700 px-3 py-2.5 text-sm font-bold text-white">Get started</button></div>}
          </div>
        </div>
      )}
    </header>
  );
}
