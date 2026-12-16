import React from 'react';
import { ArrowDown, ArrowRight, HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Hero() {
  const { setIsChatOpen, setCurrentView } = useApp();

  return (
    <main className="bg-[#F6F9F8]">
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[1fr_0.92fr] lg:gap-16 lg:px-10 lg:py-16">
        <div className="max-w-2xl py-2 lg:py-8">
          <p className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-sky-200/80 bg-white/75 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.17em] text-sky-800 shadow-sm shadow-sky-900/[0.03]"><span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-30 motion-reduce:animate-none" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" /></span> Mental well-being support, shaped for Nepal</p>
          <h1 className="max-w-[11ch] font-display text-[3.35rem] leading-[1.02] tracking-[-0.045em] text-[#183748] sm:text-6xl lg:text-[4.65rem]">A gentler place to <em className="relative whitespace-nowrap font-normal text-sky-700">begin<span className="absolute -bottom-1 left-0 h-[3px] w-[62%] rounded-full bg-emerald-500/65" />.</em></h1>
          <p className="mt-7 max-w-[35rem] text-base leading-7 text-slate-600 sm:text-[1.1rem] sm:leading-8">Explore what’s on your mind, find peer support in <span className="font-semibold text-[#315967]">Chautari</span>, and discover professional care when you feel ready.</p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <button onClick={() => setIsChatOpen(true)} className="group inline-flex min-h-13 items-center justify-center gap-2.5 rounded-xl border border-sky-700 bg-sky-700 px-5 py-3 text-sm font-bold text-white shadow-md shadow-sky-900/10 transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-800 hover:bg-sky-800 hover:shadow-lg hover:shadow-sky-900/15 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/60"><Sparkles className="h-4 w-4" /> Talk with Fluo AI <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></button>
            <button onClick={() => setCurrentView('professionals')} className="group inline-flex min-h-13 items-center justify-center gap-2 rounded-xl border border-slate-300/90 bg-white/80 px-5 py-3 text-sm font-bold text-[#183748] transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-400 hover:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/50">Explore counselors <ArrowRight className="h-4 w-4 text-sky-700 transition-transform group-hover:translate-x-1" /></button>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-t border-slate-200 pt-5 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-sky-700" /> Anonymous options</span>
            <span className="inline-flex items-center gap-2"><HeartHandshake className="h-4 w-4 text-sky-700" /> General, non-diagnostic guidance</span>
          </div>
        </div>

        <figure className="mx-auto w-full max-w-[35rem] lg:mr-0">
          <div className="overflow-hidden rounded-[1.4rem] border border-[#D7E4DE] bg-[#EAF2EC] shadow-soft">
            <div className="flex items-center justify-between border-b border-[#D7E4DE] bg-white/75 px-5 py-4 sm:px-7">
              <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-sky-700">A FluoRain path</p><p className="mt-1 text-sm font-semibold text-[#183748]">Start wherever you are</p></div>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-100 text-sky-800"><HeartHandshake className="h-4 w-4" /></span>
            </div>
            <svg viewBox="0 0 600 560" role="img" aria-label="An illustrated path from privacy through Chautari and Fluo AI to counselor support" className="block h-auto w-full">
              <rect width="600" height="560" fill="#EAF2EC" />
              <path d="M0 175 C112 114 180 166 262 125 C367 72 450 123 600 38 L600 0 L0 0Z" fill="#DDEAE1" />
              <path d="M0 440 C126 350 232 464 334 379 C433 296 491 367 600 292 L600 560 L0 560Z" fill="#DCE9DF" />
              <path d="M-30 90 C106 44 156 102 278 67 S480 56 638 4 M-25 120 C100 72 173 132 286 96 S478 87 633 34 M-20 150 C97 106 184 162 298 127 S485 116 630 68" fill="none" stroke="#C9DCCF" strokeWidth="2" />
              <path d="M-22 474 C92 397 190 492 315 422 S483 402 627 324 M-25 505 C93 430 196 526 324 454 S488 435 630 355 M-24 536 C96 464 207 558 336 486 S492 468 632 388" fill="none" stroke="#C4D9CB" strokeWidth="2" />
              <path d="M78 493 C186 481 102 410 217 383 C331 356 154 316 303 278 C432 245 302 213 464 171 C518 157 489 113 534 81" fill="none" stroke="#FFFFFF" strokeWidth="20" strokeLinecap="round" />
              <path d="M78 493 C186 481 102 410 217 383 C331 356 154 316 303 278 C432 245 302 213 464 171 C518 157 489 113 534 81" fill="none" stroke="#4F8290" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 12" />
              <g fontFamily="DM Sans, sans-serif" fill="#244452">
                <g><circle cx="78" cy="493" r="17" fill="#fff" /><circle cx="78" cy="493" r="10" fill="#4F8290" /><text x="111" y="498" fontSize="16" fontWeight="700">Choose your privacy</text><text x="111" y="518" fontSize="12" fill="#657A78">Anonymous or public</text></g>
                <g><circle cx="217" cy="383" r="17" fill="#fff" /><circle cx="217" cy="383" r="10" fill="#86AFA2" /><text x="249" y="388" fontSize="16" fontWeight="700">Chautari</text><text x="249" y="408" fontSize="12" fill="#657A78">Peer support</text></g>
                <g><circle cx="303" cy="278" r="17" fill="#fff" /><circle cx="303" cy="278" r="10" fill="#4F8290" /><text x="335" y="283" fontSize="16" fontWeight="700">Fluo AI</text><text x="335" y="303" fontSize="12" fill="#657A78">General guidance</text></g>
                <g><circle cx="464" cy="171" r="17" fill="#fff" /><circle cx="464" cy="171" r="10" fill="#86AFA2" /><text x="425" y="130" fontSize="16" fontWeight="700">Counselors</text><text x="425" y="149" fontSize="12" fill="#657A78">When you feel ready</text></g>
              </g>
              <circle cx="534" cy="81" r="5" fill="#315967" />
            </svg>
            <figcaption className="border-t border-[#D7E4DE] bg-white/80 px-5 py-3 text-xs leading-5 text-slate-600 sm:px-7">There’s no single right order. Explore the support that feels useful to you.</figcaption>
          </div>
          <span className="mt-3 hidden items-center justify-end gap-2 text-xs font-medium text-slate-500 lg:flex"><ArrowDown className="h-4 w-4" /> Explore FluoRain</span>
        </figure>
      </section>
      <div className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl divide-y divide-slate-200 px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-8 lg:px-10">
          {[
            ['01', 'Choose your privacy', 'Anonymous or public participation'],
            ['02', 'Explore support', 'Chautari and general guidance'],
            ['03', 'Connect when ready', 'Counselor profiles and booking options']
          ].map(([step, title, detail]) => <div key={step} className="flex gap-4 py-5 sm:px-5 lg:px-8"><span className="pt-0.5 text-xs font-bold tracking-widest text-sky-700">{step}</span><div><p className="text-sm font-bold text-[#183748]">{title}</p><p className="mt-1 text-xs leading-5 text-slate-500">{detail}</p></div></div>)}
        </div>
      </div>
    </main>
  );
}
