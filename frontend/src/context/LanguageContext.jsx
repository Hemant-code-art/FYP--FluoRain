import React, { createContext, useContext, useEffect, useState } from 'react';
import nepaliText from '../data/nepali.txt?raw';

const nepali = new Map(nepaliText.trim().split(/\r?\n/).map(line => {
  const boundary = line.indexOf('|');
  return [line.slice(0, boundary), line.slice(boundary + 1)];
}));
const LanguageContext = createContext(null);
const storageKey = 'fluorain-nav-language';

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try { return localStorage.getItem(storageKey) === 'ne' ? 'ne' : 'en'; }
    catch { return 'en'; }
  });
  useEffect(() => {
    document.documentElement.lang = language;
    try { localStorage.setItem(storageKey, language); } catch {}
  }, [language]);
  const t = (text) => language === 'ne' ? nepali.get(text) ?? text : text;
  return <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>;
}

export const useLanguage = () => useContext(LanguageContext);
