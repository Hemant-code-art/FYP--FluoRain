import React from 'react';
import { Check, X, Sparkles } from 'lucide-react';

export default function FluoDifference() {
  return (
    <section id="comparison" className="py-16 sm:py-24 bg-white border-b border-sky-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="max-w-3xl mb-12">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#0F2942] tracking-tight mb-4">
            The FluoRain Difference
          </h2>
          <p className="text-base sm:text-lg text-slate-600 font-medium leading-relaxed">
            Why traditional healthcare portals fail first-time mental health seekers in Nepal, and how FluoRain redesigns the entire emotional journey.
          </p>
        </div>

        {/* Side-by-Side Comparison from Slide 6 in Baby Blue & White */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          
          {/* Card 1: Conventional Platforms */}
          <div className="bg-[#F8FBFE] rounded-3xl p-7 sm:p-8 border border-slate-200/90 flex flex-col justify-between">
            <div>
              <div className="inline-block px-3 py-1 rounded-md bg-slate-200/80 text-slate-700 font-extrabold text-[11px] uppercase tracking-wider mb-4">
                CONVENTIONAL PLATFORMS
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">
                Traditional booking apps
              </h3>
              <p className="text-xs font-semibold text-slate-500 mb-6">
                Focus primarily on clinical administration and scheduling
              </p>

              <ul className="space-y-4 text-sm text-slate-600">
                <li className="flex items-start space-x-3">
                  <div className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <X className="w-3.5 h-3.5" />
                  </div>
                  <span><strong>Immediate requirement for full identity verification:</strong> Users must submit legal name, citizenship or phone number upfront before asking a single question.</span>
                </li>

                <li className="flex items-start space-x-3">
                  <div className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <X className="w-3.5 h-3.5" />
                  </div>
                  <span><strong>Transactional doctor directory search:</strong> Cold, clinical list of OPD schedules without context or emotional safety.</span>
                </li>

                <li className="flex items-start space-x-3">
                  <div className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <X className="w-3.5 h-3.5" />
                  </div>
                  <span><strong>Assumes the user already knows what diagnosis to look for:</strong> Requires picking from confusing psychiatric diagnostic codes.</span>
                </li>

                <li className="flex items-start space-x-3">
                  <div className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <X className="w-3.5 h-3.5" />
                  </div>
                  <span><strong>No warm entry point or conversational pre-care guidance:</strong> Leaves struggling individuals feeling intimidated and abandoned.</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-200 text-xs text-slate-400 font-medium">
              Result: Over 82% drop-off rate before first appointment in Nepal.
            </div>
          </div>

          {/* Card 2: The FluoRain Difference in Baby Blue & White */}
          <div className="bg-gradient-to-b from-[#F0F8FF] to-white rounded-3xl p-7 sm:p-8 border-2 border-sky-400 shadow-baby flex flex-col justify-between">
            <div>
              <div className="inline-block px-3.5 py-1 rounded-md bg-sky-500 text-white font-extrabold text-[11px] uppercase tracking-wider mb-4 shadow-2xs">
                THE FLUORAIN DIFFERENCE
              </div>
              <h3 className="text-2xl font-bold text-[#0F2942] mb-2">
                FluoRain platform model
              </h3>
              <p className="text-xs font-semibold text-sky-700 mb-6">
                Supports the critical emotional journey before the first booking
              </p>

              <ul className="space-y-4 text-sm text-slate-700">
                <li className="flex items-start space-x-3">
                  <div className="w-5 h-5 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span><strong>Anonymous participation lowers psychological hesitation:</strong> Explore and ask questions using a shielded pseudonym before ever sharing private details.</span>
                </li>

                <li className="flex items-start space-x-3">
                  <div className="w-5 h-5 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span><strong>Peer community discussions normalize shared challenges:</strong> Seeing other Nepali students talk about exam or abroad pressure removes isolation.</span>
                </li>

                <li className="flex items-start space-x-3">
                  <div className="w-5 h-5 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span><strong>AI chatbot provides zero-stigma exploratory orientation:</strong> Empathetic preliminary listening that gently suggests suitable support categories.</span>
                </li>

                <li className="flex items-start space-x-3">
                  <div className="w-5 h-5 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span><strong>Smoother, informed transition to verified professional therapy:</strong> Seamless eSewa checkout and video/voice teleconsultation without awkward reception lines.</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-4 border-t border-sky-200 text-xs font-bold text-sky-700">
              Result: Gentle, stigma-free bridge from private hesitation to professional healing.
            </div>
          </div>

        </div>

        {/* 3 Bottom Callout Cards in Baby Blue and White */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card A: EXPECTED OUTCOME */}
          <div className="bg-[#F0F8FF] rounded-2xl p-6 border border-sky-200">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-sky-700 block mb-2">
              EXPECTED OUTCOME
            </span>
            <p className="text-sm font-bold text-slate-800 leading-relaxed">
              A private, approachable path to guidance, community support and simpler appointment booking for Nepali youth.
            </p>
          </div>

          {/* Card B: IMPLEMENTATION NOTES */}
          <div className="bg-white rounded-2xl p-6 border border-sky-200 shadow-2xs">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-sky-700 block mb-2">
              IMPLEMENTATION NOTES
            </span>
            <p className="text-sm font-bold text-slate-800 leading-relaxed">
              Pilot with student users across universities in Nepal, validate privacy and moderation flows, and refine the handoff to qualified care.
            </p>
          </div>

          {/* Card C: CHATBOT SAFETY LIMITATION */}
          <div className="bg-sky-50 rounded-2xl p-6 border border-sky-200">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-sky-700 block mb-2">
              CHATBOT SAFETY LIMITATION
            </span>
            <p className="text-sm font-bold text-slate-800 leading-relaxed">
              The chatbot offers general guidance only. It does not diagnose conditions or replace professional clinical care.
            </p>
          </div>

        </div>

      </div>
    </section>
  );
}
