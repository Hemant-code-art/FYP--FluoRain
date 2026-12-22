import { useLanguage } from "../context/LanguageContext";
import React from 'react';

export default function FluoRainBrand({ subtitle = false, compact = false }) {
  const { t: translate } = useLanguage();
  return (
    <span className="inline-flex flex-col items-start">
      <span className={`relative block font-bold leading-none tracking-[-0.065em] text-[#183748] ${compact ? 'text-[1.3rem]' : 'text-[1.55rem]'}`}>
        Fluo<span className="bg-gradient-to-r from-sky-700 via-[#147D91] to-[#258B78] bg-clip-text text-transparent">Rain</span>
        <span className="absolute -bottom-[0.28em] left-[0.02em] h-[2px] w-[40%] rounded-full bg-gradient-to-r from-sky-600 to-emerald-500/70" />
      </span>
      {subtitle && <span className="mt-1.5 hidden text-[9px] font-semibold tracking-[0.015em] text-slate-500 sm:inline">{typeof subtitle === 'string' ? subtitle : translate("For your better mental health, go with the Fluo.")}</span>}
    </span>
  );
}
