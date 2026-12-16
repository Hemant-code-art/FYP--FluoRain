import React from 'react';
import { 
  Code2, 
  Server, 
  Database, 
  Workflow, 
  GitBranch, 
  Cpu, 
  ShieldCheck
} from 'lucide-react';

export default function TechStackSection() {
  const stackItems = [
    {
      layer: "Frontend",
      tech: "React.js + Tailwind CSS",
      icon: Code2,
      desc: "Responsive component hierarchy, modular UI tokens, accessible modal overlays, and soothing baby blue & white aesthetic."
    },
    {
      layer: "Backend",
      tech: "Node.js + Express.js",
      icon: Server,
      desc: "RESTful architecture, asynchronous event loop, sensitive word moderation filters, and role-based access controllers."
    },
    {
      layer: "Data and access",
      tech: "MongoDB + JWT authentication",
      icon: Database,
      desc: "NoSQL document schema for threaded peer conversations, booking records, and stateless pseudonymous JWT token sessions."
    },
    {
      layer: "Integration",
      tech: "REST API + AI/LLM API + esewa API",
      icon: Workflow,
      desc: "Multi-service integration: conversational AI guidance with grounding rules, Nepal official eSewa payment gateway simulation."
    },
    {
      layer: "Collaboration",
      tech: "Git + GitHub",
      icon: GitBranch,
      desc: "Version-controlled branching workflow, commit milestones, issues tracking, and FYP academic submission repo."
    }
  ];

  return (
    <section className="py-16 sm:py-24 bg-gradient-to-b from-[#F0F8FF] to-white border-b border-sky-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="max-w-3xl mb-12">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#0F2942] tracking-tight mb-4">
            Tools & Technologies
          </h2>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
            Implementation uses a modular web stack to support privacy, community, guidance, and professional booking.
          </p>
        </div>

        {/* Stack Table & Cards in Baby Blue & White */}
        <div className="bg-white rounded-3xl border border-sky-200 p-6 sm:p-8 overflow-hidden shadow-soft">
          <div className="space-y-4">
            {stackItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <div
                  key={index}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:p-5 rounded-2xl bg-[#F0F8FF]/70 border border-sky-200/80 hover:border-sky-400 hover:bg-white transition-all gap-4"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-2xl bg-white text-sky-600 flex items-center justify-center flex-shrink-0 border border-sky-200 shadow-2xs">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-sky-600 block">
                        {item.layer}
                      </span>
                      <h4 className="text-base sm:text-lg font-bold text-[#0F2942]">
                        {item.tech}
                      </h4>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 max-w-md sm:text-right font-normal">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Interactive Integration Badges */}
          <div className="mt-8 pt-6 border-t border-sky-100 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-sky-500" />
              <span>Full compliance with Nepali Digital Healthcare Privacy Guidelines</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="px-3 py-1 bg-sky-50 text-sky-800 border border-sky-200 rounded-full font-bold">
                eSewa API Integrated
              </span>
              <span className="px-3 py-1 bg-sky-100 text-sky-900 border border-sky-300 rounded-full font-bold">
                AI / LLM API Connected
              </span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
