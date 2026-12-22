import { useLanguage } from "../context/LanguageContext";
import React, { useState } from 'react';
import { AlertCircle, Users, Lock, HelpCircle, Footprints, ShieldAlert, BookOpen, Quote } from 'lucide-react';

export default function ProblemSection() {
  const { t: translate } = useLanguage();
  const [activeCard, setActiveCard] = useState(null);

  const problems = [
    {
      num: 1,
      title: "Social stigma",
      description: "Many people hesitate to talk openly about stress, anxiety, relationships, or personal struggles because of fear of judgment.",
      icon: Users,
      nepalContext: "In Nepali families, admitting psychological distress is often dismissed as 'kamjor man' (weak mind) or 'paagalpan'. Fear of family shame ('samaj le k bhanchha?') keeps thousands suffering in silence."
    },
    {
      num: 2,
      title: "Privacy concerns",
      description: "People may want support but feel uncomfortable sharing their identity when discussing sensitive personal issues.",
      icon: Lock,
      nepalContext: "Kathmandu and urban communities have tight social circles. People worry clinic staff, acquaintances, or mutual friends might discover they are seeking therapy."
    },
    {
      num: 3,
      title: "“Where do I start?” problem",
      description: "Students and young adults may recognize that they are struggling but may not know whether they need professional help or whom to approach.",
      icon: HelpCircle,
      nepalContext: "Is it burnout? Depression? Or normal college exam panic? Most Nepali youth have never had mental health education and don't know whether to search for a psychiatrist, psychologist, or counselor."
    },
    {
      num: 4,
      title: "Difficult first step",
      description: "Finding a suitable psychologist or counselor and deciding to book an appointment can feel overwhelming for a first-time user.",
      icon: Footprints,
      nepalContext: "Cold-calling a hospital OPD or walking into a psychiatric ward can feel terrifying. The friction of the very first step paralyzes those who need gentle help the most."
    },
    {
      num: 5,
      title: "Limited early-stage support",
      description: "Existing healthcare platforms generally focus on finding and booking healthcare professionals, while users may need guidance and reassurance before reaching that stage.",
      icon: ShieldAlert,
      nepalContext: "Existing doctor booking apps treat mental health like an orthopedic appointment: pure transaction. There is no compassionate space to explore feelings before paying for a doctor."
    },
    {
      num: 6,
      title: "Nepali youth face different pressures",
      description: "Academic expectations, career uncertainty, family expectations, relationships, financial concerns, and social pressure can affect young people’s well-being.",
      icon: BookOpen,
      nepalContext: "Hyper-competitive TU/IOE/IOM board exams, Loksewa failure dread, societal pressure to migrate to Australia/USA/Canada, and parental marriage scrutiny create a unique mental health storm."
    }
  ];

  return (
    <section id="problem" className="py-16 sm:py-24 bg-white border-b border-sky-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="max-w-3xl mb-12">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#0F2942] tracking-tight mb-4">
            {translate("The Problem")}
          </h2>
          <p className="text-xl sm:text-2xl font-bold text-slate-800 mb-3">
            {translate("Mental health support can be difficult to approach in Nepal")}
          </p>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
            {translate("For many people, the biggest challenge is not only finding a professional — it is feeling comfortable enough to take the first step.")}
          </p>
          
          <div className="mt-8 flex items-center gap-3">
            <span className="text-sm font-bold text-sky-700 uppercase tracking-widest">
              {translate("Why the first step feels hard")}
            </span>
            <div className="flex-1 h-px bg-sky-100"></div>
          </div>
        </div>

        {/* 6 Problem Cards Grid in Baby Blue and White */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {problems.map((item) => {
            const Icon = item.icon;
            const isSelected = activeCard === item.num;

            return (
              <div
                key={item.num}
                onClick={() => setActiveCard(isSelected ? null : item.num)}
                className={`relative rounded-2xl p-6 transition-all cursor-pointer border-2 ${
                  isSelected 
                    ? 'border-sky-500 bg-sky-50/50 shadow-md ring-2 ring-sky-200' 
                    : 'border-sky-200/90 bg-white hover:border-sky-400 hover:shadow-soft'
                }`}
              >
                <div className="flex items-start space-x-4">
                  
                  {/* Big Number Pill in Baby Blue */}
                  <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-sky-100 text-sky-700 font-extrabold text-lg flex items-center justify-center border border-sky-200">
                    {item.num}
                  </div>

                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-[#0F2942] mb-2 flex items-center justify-between">
                      <span>{translate(item.title)}</span>
                      <Icon className="w-4 h-4 text-sky-500" />
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {item.description}
                    </p>

                    {/* Cultural Reality Toggle */}
                    <div className="mt-3 pt-3 border-t border-sky-100 flex items-center justify-between text-xs">
                      <span className="font-semibold text-sky-600 flex items-center gap-1">
                        <Quote className="w-3 h-3 text-sky-400" />
                        {isSelected ? 'Hide Ground Reality' : 'View Nepal Ground Reality'}
                      </span>
                      <span className="text-slate-400">{translate("Click to")}{' '}{translate(isSelected ? 'collapse' : 'read')}</span>
                    </div>

                    {isSelected && (
                      <div className="mt-3 p-3.5 bg-white rounded-xl border border-sky-200 text-xs text-slate-700 leading-relaxed shadow-2xs">
                        <p className="font-bold text-[#0F2942] mb-1">{translate("In the Nepali Community:")}</p>
                        {item.nepalContext}
                      </div>
                    )}

                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom synthesis note */}
        <div className="mt-10 bg-[#F0F8FF] rounded-2xl p-6 border border-sky-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-sm text-slate-700">
            <strong className="text-[#0F2942] font-bold">{translate("Conclusion:")}</strong>{' '}{translate("A clinical directory alone cannot solve mental health in Nepal without first solving")}{' '}<span className="text-sky-600 font-bold">{translate("stigma, fear, and guidance")}</span>.
          </div>
          <a
            href="#solution-journey"
            className="text-xs font-bold text-sky-600 hover:text-sky-800 whitespace-nowrap underline"
          >
            {translate("See how FluoRain bridges this gap ↓")}
          </a>
        </div>

      </div>
    </section>
  );
}
