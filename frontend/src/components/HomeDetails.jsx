import { useLanguage } from "../context/LanguageContext";
import React from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useApp } from '../context/AppContext';
import CounselorCard from './CounselorCard';

const services = [
  ['चौतारी', 'Peer space', 'Chautari Community', 'Read and join moderated community discussions. Participate under an alias or your public name.', 'Explore Chautari', 'community'],
  ['सहयोग', 'Guidance', 'Fluo AI Guidance', 'Explore questions about stress, sleep, or support options with general, non-diagnostic guidance.', 'Try Fluo AI', 'ai'],
  ['परामर्श', 'Clinical care', 'Verified Counselors', 'Browse professional profiles by specialty, location, or consultation mode. View fees in NPR.', 'Browse directory', 'professionals']
];

const steps = [
  ['Choose your privacy', 'Use an anonymous alias or your public profile in Chautari.'],
  ['Explore Chautari', 'Read peer conversations or share your own experience.'],
  ['Get general guidance', 'Ask Fluo AI a question when you want a starting point.'],
  ['Connect when ready', 'Browse counselors and choose an available consultation.']
];

const faqs = [
  ['Do I need an account to get started?', 'You can browse public information, Chautari, and the counselor directory. Sign in as a patient to book a consultation.'],
  ['Can I use an alias in Chautari?', 'Yes. Choose to post anonymously or use your public name before sharing. Avoid putting identifying details in posts.'],
  ['Can Fluo AI diagnose a condition?', 'No. Fluo AI offers general guidance and does not replace care from a qualified professional.'],
  ['Will the eSewa flow charge me?', 'The current eSewa flow is a simulation. It does not process a real payment.']
];

function ActionLink({ children, onClick }) {
  return <button type="button" className="stitch-link" onClick={onClick}>{children}<ArrowRight size={15} aria-hidden="true" /></button>;
}

export default function HomeDetails() {
  const { t: translate } = useLanguage();
  const { setCurrentView, setIsChatOpen, therapists, posts, postsError, openBookingModal } = useApp();
  const go = (view) => view === 'ai' ? setIsChatOpen(true) : setCurrentView(view);
  const counselors = therapists.filter((person) => person.verificationStatus === 'Verified').slice(0, 3);
  const recentPost = posts[0];

  return (
    <div className="stitch-details">
      <section className="stitch-container stitch-section">
        <p className="stitch-label"><span lang="ne">सेवाहरू</span>{' '}{translate("/ Services")}</p>
        <h2>{translate("Support designed around privacy and pace")}</h2>
        <p className="stitch-intro">{translate("Move between community conversations, guided reflection, and professional care in any order.")}</p>
        <div className="stitch-services">
          {services.map(([nepali, label, title, description, action, view]) => (
            <article key={view}>
              <p className="stitch-label"><span lang="ne">{nepali}</span> · {translate(label)}</p>
              <h3>{translate(title)}</h3>
              <p>{translate(description)}</p>
              <ActionLink onClick={() => go(view)}>{translate(action)}</ActionLink>
            </article>
          ))}
        </div>
      </section>

      <section className="stitch-band">
        <div className="stitch-container stitch-section">
          <div className="stitch-heading-row">
            <div><p className="stitch-label">{translate("Professional support")}</p><h2>{translate("Verified counselors ready to listen")}</h2></div>
            <ActionLink onClick={() => go('professionals')}>{translate("View counselor directory")}</ActionLink>
          </div>
          {counselors.length ? (
            <div className="stitch-counselors">
              {counselors.map((person) => <CounselorCard key={person.id} counselor={person} onBook={openBookingModal} />)}
            </div>
          ) : <p className="stitch-card">{translate("Visit the directory for current counselor availability.")}</p>}
        </div>
      </section>

      <section className="stitch-container stitch-section stitch-split">
        <div>
          <p className="stitch-label">{translate("How it works")}</p>
          <h2>{translate("Begin in any order you choose")}</h2>
          <ul className="stitch-steps">
            {steps.map(([title, detail]) => <li key={title}><strong>{translate(title)}</strong><p>{translate(detail)}</p></li>)}
          </ul>
          <ActionLink onClick={() => go('journey')}>{translate("See how it works")}</ActionLink>
        </div>
        <div className="stitch-card stitch-community">
          <p className="stitch-label"><span lang="ne">चौतारी</span>{' '}{translate("/ Community")}</p>
          <h3>{translate("Recent in Chautari")}</h3>
          {recentPost ? (
            <article>
              <p className="stitch-label">{translate(recentPost.category)}</p>
              <h4>{recentPost.title}</h4>
              <p className="line-clamp-2">{recentPost.content}</p>
              <p className="stitch-meta">{recentPost.authorAlias || translate("Anonymous")} · {recentPost.commentsCount || 0}{' '}{translate("replies")}</p>
            </article>
          ) : <p>{postsError ? translate("Discussions are temporarily unavailable here.") : translate("Visit Chautari to explore peer conversations.")}</p>}
          <ActionLink onClick={() => go('community')}>{translate("Visit Chautari")}</ActionLink>
        </div>
      </section>

      <section className="stitch-band">
        <div className="stitch-container stitch-section stitch-split">
          <div>
            <p className="stitch-label">{translate("Guided reflection")}</p>
            <h2>{translate("Meet Fluo AI")}</h2>
            <p className="stitch-intro">{translate("A starting point for reflection and general mental health questions. It does not diagnose or replace professional care.")}</p>
            <div className="stitch-actions"><button type="button" className="stitch-button stitch-primary" onClick={() => go('ai')}>{translate("Talk with Fluo AI")}</button></div>
            <div className="stitch-card stitch-voices"><h3>{translate("Chautari voices")}</h3><p>{translate("Community feedback will be shared here with permission.")}</p></div>
          </div>
          <div className="stitch-faq">
            <h3>{translate("Frequently asked questions")}</h3>
            {faqs.map(([question, answer]) => (
              <details key={question}>
                <summary>{translate(question)}<ChevronDown size={16} aria-hidden="true" /></summary>
                <p>{translate(answer)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="stitch-container stitch-section stitch-closing">
        <h2>{translate("Take your next step at your own pace")}</h2>
        <div className="stitch-actions">
          <button type="button" className="stitch-button stitch-primary" onClick={() => go('professionals')}>{translate("Explore counselors")}</button>
          <button type="button" className="stitch-button" onClick={() => go('why')}>{translate("Why FluoRain")}</button>
        </div>
      </section>
    </div>
  );
}
