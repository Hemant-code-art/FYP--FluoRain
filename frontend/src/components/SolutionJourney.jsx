import { useLanguage } from "../context/LanguageContext";
import React, { useState } from 'react';
import { 
  UserCheck, 
  MessageCircle, 
  Bot, 
  Sparkles, 
  Stethoscope, 
  CalendarCheck, 
  ArrowRight,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

export default function SolutionJourney() {
  const { t: translate } = useLanguage();
  const { isAnonymous, toggleAnonymousMode, user } = useAuth();
  const { setIsChatOpen, openChatWithPrompt } = useApp();
  const [activeStep, setActiveStep] = useState(2);

  const journeySteps = [
    {
      step: 1,
      badge: "PRIVACY",
      title: "Choose privacy",
      description: "Participate using an anonymous or public identity, giving users more control over how they show up.",
      icon: UserCheck,
      actionText: isAnonymous ? `${translate("Anonymous Active")} (${user.anonymousAlias})` : "Switch to Anonymous",
      action: toggleAnonymousMode
    },
    {
      step: 2,
      badge: "CHAUTARI",
      title: "Talk with Chautari",
      description: "Share experiences and learn from others in a moderated environment.",
      icon: MessageCircle,
      actionText: "Visit Chautari",
      action: () => {
        const el = document.getElementById('community');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    },
    {
      step: 3,
      badge: "GUIDANCE",
      title: "Get initial guidance",
      description: "Use an AI chatbot to discuss concerns and receive general mental-health information.",
      icon: Bot,
      actionText: "Open Fluo AI Chat",
      action: () => setIsChatOpen(true)
    },
    {
      step: 4,
      badge: "NEXT STEPS",
      title: "Understand what may help",
      description: "Receive suggestions about relevant types of professionals when appropriate.",
      icon: Sparkles,
      actionText: "See Suggested Care Types",
      action: () => {
        openChatWithPrompt("What type of mental health professional should I look for based on stress and anxiety?");
      }
    },
    {
      step: 5,
      badge: "PROFESSIONAL CARE",
      title: "Connect with professionals",
      description: "Explore psychologists and counselors based on their areas of practice.",
      icon: Stethoscope,
      actionText: "Browse Specialists in Nepal",
      action: () => {
        const el = document.getElementById('professionals');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    },
    {
      step: 6,
      badge: "BOOKING",
      title: "Book appointments",
      description: "Schedule, cancel, or reschedule appointments in one platform with eSewa integration.",
      icon: CalendarCheck,
      actionText: "View Available Slots",
      action: () => {
        const el = document.getElementById('professionals');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  ];

  return (
    <section id="solution-journey" className="py-16 sm:py-24 bg-[#F0F8FF] border-b border-sky-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="max-w-4xl mb-12">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#0F2942] tracking-tight mb-4">
            {translate("The Solution")}
          </h2>
          <p className="text-base sm:text-xl text-slate-700 font-medium leading-relaxed">
            {translate("FluoRain creates a Nepal-focused digital space where people can explore their concerns privately, receive general guidance, connect through Chautari, and move toward professional support when appropriate.")}
          </p>

          <div className="w-full h-px bg-sky-200 my-6"></div>

          {/* User Journey Flow Arrow Chain from Slide 3 in pristine white & baby blue */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-sky-200 shadow-soft">
            <span className="text-xs font-extrabold uppercase tracking-widest text-sky-600/70 block mb-2">
              {translate("Linear End-to-End User Journey")}
            </span>
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700">
              <span className="bg-sky-50 text-sky-900 px-3 py-1.5 rounded-lg border border-sky-200">
                {translate("1. Concern or struggle")}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-sky-400" />
              <span className="bg-sky-50 text-sky-900 px-3 py-1.5 rounded-lg border border-sky-200">
                {translate("2. Anonymous / Public account")}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-sky-400" />
              <span className="bg-sky-50 text-sky-900 px-3 py-1.5 rounded-lg border border-sky-200">
                {translate("3. Chautari or AI Chatbot")}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-sky-400" />
              <span className="bg-sky-50 text-sky-900 px-3 py-1.5 rounded-lg border border-sky-200">
                {translate("4. General info & guidance")}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-sky-400" />
              <span className="bg-sky-50 text-sky-900 px-3 py-1.5 rounded-lg border border-sky-200">
                {translate("5. Relevant professional category")}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-sky-400" />
              <span className="bg-sky-50 text-sky-900 px-3 py-1.5 rounded-lg border border-sky-200">
                {translate("6. Appointment booking (eSewa)")}
              </span>
            </div>
          </div>
        </div>

        {/* 6 Solution Blocks matching Slide 3 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {journeySteps.map((step) => {
            const Icon = step.icon;
            const isHovered = activeStep === step.step;

            return (
              <div
                key={step.step}
                onMouseEnter={() => setActiveStep(step.step)}
                className={`bg-white rounded-2xl p-6 border transition-all duration-300 flex flex-col justify-between ${
                  isHovered 
                    ? 'border-sky-400 shadow-card -translate-y-1' 
                    : 'border-sky-200/80 hover:border-sky-300 shadow-soft'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[11px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-md bg-sky-50 text-sky-800 border border-sky-200/70">
                      {step.badge}
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-[#0F2942] mb-2">
                    {step.title}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-sky-100">
                  <button
                    onClick={step.action}
                    className="w-full text-left flex items-center justify-between text-xs font-bold text-sky-600 hover:text-sky-800 transition group"
                  >
                    <span>{translate(step.actionText)}</span>
                    <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
