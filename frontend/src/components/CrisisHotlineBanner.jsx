import { useLanguage } from "../context/LanguageContext";
import React, { useState } from 'react';
import { Phone, AlertCircle, X, ChevronDown, ChevronUp } from 'lucide-react';
import { HELPLINES_NEPAL } from '../data/mockDatabase';

export default function CrisisHotlineBanner() {
  const { t: translate } = useLanguage();
  const [isExpanded, setIsExpanded] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="stitch-crisis border-b text-xs md:text-sm">
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-2 font-medium">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-sky-600" />
          <span>
            <strong className="text-[#075985]">{translate("Crisis Support in Nepal:")}</strong>{' '}{translate("If you or someone you know is in acute distress, call National Helpline")}{' '}
            <a href="tel:1166" className="underline font-bold text-sky-700 hover:text-sky-900">
              {translate("1166 (24/7 Toll-Free)")}
            </a>{' '}
            {translate("or TPO Nepal at")}{' '}
            <a href="tel:16600102005" className="underline font-bold text-sky-700 hover:text-sky-900">
              16600102005
            </a>.
          </span>
        </div>

        <div className="flex items-center space-x-2.5 ml-auto">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            aria-expanded={isExpanded}
            aria-controls="crisis-details"
            className="flex items-center space-x-1 bg-white/80 hover:bg-white text-sky-800 border border-sky-200 px-3 py-1 rounded-full text-xs font-semibold shadow-2xs transition"
          >
            <span>{translate("All Nepal Helplines")}</span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={() => setDismissed(true)}
            className="text-sky-400 hover:text-sky-700 p-0.5 rounded transition"
            title={translate("Dismiss banner")}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isExpanded && (
        <div id="crisis-details" className="bg-white border-t border-[#BAE6FD] px-4 py-3.5 shadow-inner">
          <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            {HELPLINES_NEPAL.map((line, idx) => (
              <div key={idx} className="bg-[#F0F8FF] p-3 rounded-xl border border-[#BAE6FD] shadow-2xs">
                <div className="font-bold text-[#075985]">{line.name}</div>
                <div className="text-xl font-extrabold tracking-wider text-sky-600 my-1">
                  <a href={`tel:${line.number}`} className="hover:underline flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" />
                    {line.number}
                  </a>
                </div>
                <div className="text-slate-600 font-medium">{line.available}</div>
                <div className="text-slate-400 text-[11px]">{line.operator}</div>
              </div>
            ))}
          </div>
          <p className="text-center text-[11px] text-sky-700/80 mt-2.5 font-medium">
            {translate("FluoRain is an early-stage supportive platform and is not an emergency crisis intervention service.")}
          </p>
        </div>
      )}
    </div>
  );
}
