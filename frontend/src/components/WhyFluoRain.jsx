import { useLanguage } from "../context/LanguageContext";
import React from 'react';
import { ArrowRight, HeartHandshake, LockKeyhole, MessageCircle, ShieldCheck, Sparkles, Stethoscope } from 'lucide-react';
import { useApp } from '../context/AppContext';

const reasons = [
  { icon: LockKeyhole, title: 'Start privately', description: 'Choose an anonymous or public identity and take the first step at a pace that feels comfortable.' },
  { icon: MessageCircle, title: 'Find understanding', description: 'Share experiences and hear from Chautari, shaped around the pressures young people face in Nepal.' },
  { icon: Sparkles, title: 'Explore what may help', description: 'Use Fluo AI for general information and supportive next steps, without a diagnosis.' },
  { icon: Stethoscope, title: 'Connect when you are ready', description: 'Browse professional profiles and move toward an appointment when that feels right for you.' }
];

export default function WhyFluoRain() {
  const { t: translate } = useLanguage();
  const { setCurrentView, setIsChatOpen } = useApp();

  const goToJourney = () => {
    setCurrentView('landing');
    setTimeout(() => document.getElementById('solution-journey')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
  };

  return (
    <div className="bg-[#F0F8FF]">
      <section className="relative overflow-hidden border-b border-sky-100 bg-gradient-to-br from-white via-sky-50 to-blue-100">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sky-200/40 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-sky-700">
              <HeartHandshake className="h-4 w-4" />{' '}{translate("A gentler first step")}
            </div>
            <h1 className="text-4xl font-black tracking-tight text-[#0F2942] sm:text-6xl">{translate("Why")}{' '}<span className="text-sky-500">{translate("FluoRain?")}</span></h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600 sm:text-xl">
              {translate("Asking for mental health support can feel difficult when privacy matters or you are not sure where to begin. FluoRain brings early guidance, peer support, and professional care into one approachable journey for people in Nepal.")}
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <button onClick={goToJourney} className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-sky-200 transition hover:bg-sky-600">
                {translate("Explore the user journey")}{' '}<ArrowRight className="h-4 w-4" />
              </button>
              <button onClick={() => setIsChatOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-sky-200 bg-white px-5 py-3 text-sm font-bold text-sky-800 transition hover:bg-sky-50">
                <Sparkles className="h-4 w-4" />{' '}{translate("Talk with Fluo AI")}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-sky-600">{translate("Support on your terms")}</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-[#0F2942] sm:text-4xl">{translate("You can begin before you know exactly what you need.")}</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map(({ icon: Icon, title, description }, index) => (
            <article key={title} className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-sky-100">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 ring-1 ring-sky-100"><Icon className="h-5 w-5" /></div>
              <p className="text-xs font-bold uppercase tracking-widest text-sky-500">0{index + 1}</p>
              <h3 className="mt-2 text-lg font-extrabold text-[#0F2942]">{translate(title)}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">{translate(description)}</p>
            </article>
          ))}
        </div>
        <div className="mt-8 flex items-start gap-4 rounded-2xl border border-sky-200 bg-sky-50 p-5 sm:p-6">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" />
          <p className="text-sm leading-6 text-slate-700">FluoRain’s chatbot provides general information only. It does not diagnose conditions or replace professional care. If you need urgent help in Nepal, call the National Suicide Prevention Helpline at <a className="font-bold text-sky-700 underline" href="tel:1166">1166</a>.</p>
        </div>
      </section>
    </div>
  );
}
