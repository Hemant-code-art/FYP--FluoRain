import { useLanguage } from "../context/LanguageContext";
import React from 'react';
import { ArrowUpRight, HeartHandshake, Phone, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import FluoRainBrand from './FluoRainBrand';

const navigation = [
  ['The Problem', 'problem'],
  ['User Journey', 'journey'],
  ['Chautari', 'community'],
  ['Counselors', 'professionals'],
  ['Why FluoRain', 'why']
];

export default function Footer() {
  const { t: translate } = useLanguage();
  const { setCurrentView } = useApp();

  return (
    <footer className="border-t border-slate-200 bg-[#edf4f3] text-slate-700">
      <div className="mx-auto max-w-7xl px-5 pb-8 pt-12 sm:px-8 sm:pt-16 lg:px-10">
        <div className="grid gap-10 border-b border-slate-300/70 pb-10 md:grid-cols-[1.35fr_0.8fr_1fr]">
          <div className="max-w-sm">
            <button onClick={() => { setCurrentView('landing'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="flex items-center gap-3 text-left">
              <FluoRainBrand compact />
            </button>
            <p className="mt-5 text-sm leading-6 text-slate-600">{translate("A Nepal-focused space to explore mental well-being, find peer support in Chautari, and learn about professional care.")}</p>
            <p className="mt-4 text-xs font-medium text-slate-500">{translate("For your better mental health, go with the Fluo.")}</p>
          </div>

          <nav aria-label={translate("Footer navigation")}>
            <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">{translate("Explore")}</h2>
            <ul className="mt-4 space-y-3">{navigation.map(([label, view]) => <li key={view}><button onClick={() => { setCurrentView(view); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="text-sm text-slate-600 transition hover:text-sky-800">{translate(label)}</button></li>)}</ul>
          </nav>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">{translate("Urgent support in Nepal")}</h2>
            <a href="tel:1166" className="mt-4 flex items-start gap-3 rounded-lg border border-slate-200 bg-white/75 p-4 transition hover:border-sky-300">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
              <span><span className="block text-sm font-bold text-[#183748]">{translate("National Suicide Prevention Helpline")}</span><span className="mt-1 block text-sm text-sky-800">{translate("1166 · 24/7 toll-free")}</span></span>
            </a>
            <a href="tel:16600102005" className="mt-2 flex items-start gap-3 rounded-lg border border-slate-200 bg-white/75 p-4 transition hover:border-sky-300">
              <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
              <span><span className="block text-sm font-bold text-[#183748]">{translate("TPO Nepal support")}</span><span className="mt-1 block text-sm text-sky-800">16600102005</span></span>
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-4 pt-6 text-xs leading-5 text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-3xl"><ShieldCheck className="mr-1 inline h-3.5 w-3.5 text-sky-700" />{' '}{translate("FluoRain’s chatbot offers general information only. It does not diagnose or replace professional care. The eSewa flow shown in this project is a simulation.")}</p>
          <div className="flex shrink-0 items-center gap-4"><span>© {new Date().getFullYear()}{' '}{translate("FluoRain Nepal")}</span><button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="inline-flex items-center gap-1 font-semibold text-sky-800 hover:text-sky-600">{translate("Back to top")}{' '}<ArrowUpRight className="h-3.5 w-3.5" /></button></div>
        </div>
      </div>
    </footer>
  );
}
