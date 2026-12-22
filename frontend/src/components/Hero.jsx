import { useLanguage } from "../context/LanguageContext";
import React from 'react';
import { useApp } from '../context/AppContext';

const support = [
  ['Alias-first Chautari privacy', 'चौतारीमा गोप्य वा सार्वजनिक पहिचान'],
  ['Nepal-based counselors', 'नेपाली मनोविद् र परामर्शदाता'],
  ['Non-diagnostic AI guidance', 'सामान्य जानकारी र मार्गदर्शन मात्र']
];

export default function Hero() {
  const { t: translate } = useLanguage();
  const { setIsChatOpen, setCurrentView } = useApp();

  return (
    <section className="stitch-container stitch-hero">
      <div className="stitch-split stitch-hero-grid">
        <div>
          <p className="stitch-label"><span lang="ne">नेपालको मानसिक स्वास्थ्य साथ</span>{' '}{translate("· Nepal Mental Well-being")}</p>
          <h1>{translate("A gentler place to begin")}</h1>
          <p className="stitch-intro">{translate("Whether you want quiet peer reflection in Chautari (")}<span lang="ne">चौतारी</span>{translate("), general guidance from Fluo AI, or a session with a Nepali counselor, you choose where to start.")}</p>
          <div className="stitch-actions">
            <button type="button" className="stitch-button stitch-primary" onClick={() => setIsChatOpen(true)}>{translate("Talk with Fluo AI")}</button>
            <button type="button" className="stitch-button" onClick={() => setCurrentView('professionals')}>{translate("Explore counselors")}</button>
          </div>
        </div>
        <aside className="hero-support-panel" aria-label={translate("Ways to find support")}>
          <div className="hero-support-heading"><strong><span lang="ne">चौतारी · आजको साथ</span></strong><small>{translate("Nepal · NPT")}</small></div>
          {[
            ['Chautari (चौतारी) Peer Space', 'Read quietly or share under an anonymous alias', 'Open feed', () => setCurrentView('community')],
            ['Fluo AI (फ्लुओ एआई)', 'General wellbeing guidance · Non-diagnostic', 'Ask now', () => setIsChatOpen(true)],
            ['Nepal-based counselors', 'Browse specialties, availability, and session fees', 'View slots', () => setCurrentView('professionals')]
          ].map(([title, detail, label, action]) => (
            <button key={title} type="button" onClick={action} className="hero-support-row">
              <span><strong>{translate(title)}</strong><small>{translate(detail)}</small></span><span className="hero-support-action">{translate(label)} →</span>
            </button>
          ))}
          <p className="hero-support-foot">{translate("Choose the kind of support that feels right for you.")}</p>
        </aside>
      </div>
      <div className="stitch-support">
        {support.map(([title, nepali]) => (
          <div key={title}><strong>{translate(title)}</strong><p lang="ne">{nepali}</p></div>
        ))}
      </div>
    </section>
  );
}
