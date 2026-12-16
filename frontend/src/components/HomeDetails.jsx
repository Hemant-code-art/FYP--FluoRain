import React, { useState } from 'react';
import { ArrowRight, Bot, CalendarDays, Check, ChevronDown, GraduationCap, HeartHandshake, MessageCircle, ShieldCheck, Sparkles, UserRound } from 'lucide-react';
import { useApp } from '../context/AppContext';

const offers = [
  { icon: UserRound, title: 'Privacy choices', description: 'Choose an anonymous alias or use your public profile as you take part.', page: 'journey', action: 'Learn about the journey' },
  { icon: MessageCircle, title: 'Chautari', description: 'Explore conversations about study pressure, relationships, family, and life decisions.', page: 'community', action: 'Visit Chautari' },
  { icon: Bot, title: 'Fluo AI guidance', description: 'Get general information and supportive prompts. Fluo AI does not diagnose.', page: 'why', action: 'How FluoRain helps' },
  { icon: HeartHandshake, title: 'Counselor directory', description: 'Browse sample professional profiles and appointment options in the directory.', page: 'professionals', action: 'Browse counselors' }
];

export default function HomeDetails() {
  const { setCurrentView, setIsChatOpen, therapists, posts } = useApp();
  const [openFaq, setOpenFaq] = useState(0);
  const faqs = [
    ['Can Fluo AI diagnose a mental health condition?', 'No. Fluo AI shares general information and supportive next steps. It does not diagnose or replace care from a qualified professional.'],
    ['Do I need an account to explore the site?', 'You can browse public information and the counselor directory without signing in. You need a patient account to book an appointment.'],
    ['Can I use an anonymous name in Chautari?', 'The platform supports anonymous aliases for Chautari participation. Avoid including identifying details in posts.'],
    ['Is eSewa payment live?', 'The current eSewa flow is a demonstration simulation. It does not process a real payment.'],
    ['What should I do if I need urgent help in Nepal?', 'Call Nepal’s National Suicide Prevention Helpline at 1166 or TPO Nepal at 16600102005. If there is immediate danger, contact local emergency services or a trusted person nearby.']
  ];
  const previewTherapists = therapists.slice(0, 3);
  const previewPosts = posts.slice(0, 2);

  return (
    <div>
      <section className="bg-white px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-teal-700">What you can find here</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#17364B] sm:text-4xl">Support for wherever you are starting</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">Explore a few ways to find information, peer support in Chautari, and professional care in one place.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {offers.map(({ icon: Icon, title, description, page, action }) => (
              <article key={title} className="flex flex-col rounded-3xl border border-slate-200 bg-[#FAFCFD] p-6 transition hover:-translate-y-1 hover:border-sky-200 hover:shadow-lg hover:shadow-sky-100/70">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8F5F5] text-[#126B82]"><Icon className="h-5 w-5" /></div>
                <h3 className="mt-5 text-lg font-bold text-[#17364B]">{title}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">{description}</p>
                <button onClick={() => setCurrentView(page)} className="mt-5 inline-flex items-center gap-2 text-left text-xs font-bold text-[#126B82] hover:text-sky-700">
                  {action} <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#F2F8FA] px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-teal-700">A place to start</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#17364B] sm:text-4xl">You don’t need the perfect words.</h2>
            <p className="mt-4 max-w-lg text-base leading-7 text-slate-600">Study pressure, relationships, family expectations, and career choices are some topics you can explore with FluoRain.</p>
            <button onClick={() => setCurrentView('community')} className="mt-6 inline-flex items-center gap-2 font-bold text-[#126B82]">Explore Chautari <ArrowRight className="h-4 w-4" /></button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { icon: GraduationCap, title: 'Study & exams', text: 'Pressure, focus, and expectations' },
              { icon: HeartHandshake, title: 'Relationships', text: 'Family, friends, and belonging' },
              { icon: Sparkles, title: 'Life decisions', text: 'Career direction and uncertainty' },
              { icon: MessageCircle, title: 'Getting started', text: 'Finding words for what feels hard' }
            ].map(({ icon: Icon, title, text }) => <article key={title} className="rounded-2xl border border-sky-100 bg-white p-5"><Icon className="h-5 w-5 text-sky-600" /><h3 className="mt-4 font-bold text-[#17364B]">{title}</h3><p className="mt-1 text-sm text-slate-600">{text}</p></article>)}
          </div>
        </div>
      </section>

      <section className="bg-white px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-9 flex items-end justify-between gap-4"><div><p className="text-xs font-extrabold uppercase tracking-[0.16em] text-teal-700">Professional support</p><h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#17364B] sm:text-4xl">Explore counselor profiles</h2></div><button onClick={() => setCurrentView('professionals')} className="hidden items-center gap-2 text-sm font-bold text-[#126B82] sm:flex">View directory <ArrowRight className="h-4 w-4" /></button></div>
          <p className="mb-6 max-w-2xl text-sm leading-6 text-slate-600">The profiles below are sample project data. Confirm credentials independently before seeking care.</p>
          <div className="grid gap-4 md:grid-cols-3">
            {previewTherapists.map((person) => <article key={person.id} className="overflow-hidden rounded-3xl border border-sky-100 bg-[#F9FCFD] transition hover:-translate-y-1 hover:shadow-lg hover:shadow-sky-100"><div className="flex items-center gap-4 bg-gradient-to-r from-sky-100 to-white p-5"><div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-white bg-sky-500 text-lg font-black text-white shadow-sm">{person.initials}</div><div><span className="rounded-full bg-white px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-sky-700">Sample profile</span><h3 className="mt-2 font-bold leading-snug text-[#17364B]">{person.name}</h3><p className="text-xs text-slate-600">{person.title}</p></div></div><div className="p-5"><p className="text-xs font-bold uppercase tracking-wider text-slate-400">Areas of focus</p><div className="mt-2 flex flex-wrap gap-2">{person.specialties.slice(0, 2).map((tag) => <span key={tag} className="rounded-full border border-sky-100 bg-white px-2.5 py-1 text-[11px] text-slate-600">{tag}</span>)}</div><p className="mt-4 text-xs text-slate-500">{person.location}</p><button onClick={() => setCurrentView('professionals')} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#126B82]">See profile & booking options <ArrowRight className="h-4 w-4" /></button></div></article>)}
          </div>
          <button onClick={() => setCurrentView('professionals')} className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#126B82] sm:hidden">View counselor directory <ArrowRight className="h-4 w-4" /></button>
        </div>
      </section>

      <section className="bg-[#EAF4FC] px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div><p className="text-xs font-extrabold uppercase tracking-[0.16em] text-sky-700">How it works</p><h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#17364B] sm:text-4xl">A few small steps, on your terms</h2><p className="mt-4 max-w-lg text-base leading-7 text-slate-600">Begin with privacy and information. Professional booking is there if and when you want it.</p><button onClick={() => setCurrentView('journey')} className="mt-6 inline-flex items-center gap-2 rounded-full bg-sky-500 px-5 py-3 text-sm font-bold text-white hover:bg-sky-600">See the full journey <ArrowRight className="h-4 w-4" /></button></div>
          <div className="grid gap-3 sm:grid-cols-2">{[
            { number: '01', icon: ShieldCheck, title: 'Choose your privacy', text: 'Use an anonymous alias or public profile.' },
            { number: '02', icon: MessageCircle, title: 'Explore Chautari', text: 'Read or join peer discussions.' },
            { number: '03', icon: Bot, title: 'Get general guidance', text: 'Use Fluo AI for information, not diagnosis.' },
            { number: '04', icon: CalendarDays, title: 'Connect when ready', text: 'Browse counselors and booking options.' }
          ].map(({ number, icon: Icon, title, text }) => <article key={number} className="rounded-2xl border border-sky-100 bg-white p-5"><div className="flex items-center justify-between"><span className="text-xs font-extrabold tracking-widest text-sky-600">{number}</span><Icon className="h-5 w-5 text-[#126B82]" /></div><h3 className="mt-4 font-bold text-[#17364B]">{title}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{text}</p></article>)}</div>
        </div>
      </section>

      <section className="bg-white px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2"><div><p className="text-xs font-extrabold uppercase tracking-[0.16em] text-teal-700">Chautari</p><h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#17364B] sm:text-4xl">A place to share and listen</h2><p className="mt-4 max-w-xl text-base leading-7 text-slate-600">Join conversations around everyday challenges and offer supportive responses. Chautari examples are marked as sample content.</p><button onClick={() => setCurrentView('community')} className="mt-6 inline-flex items-center gap-2 font-bold text-[#126B82]">Visit Chautari <ArrowRight className="h-4 w-4" /></button></div>
          <div className="space-y-3">{previewPosts.map((post) => <article key={post.id} className="rounded-2xl border border-sky-100 bg-[#F8FBFF] p-5"><div className="flex items-center justify-between gap-3"><span className="rounded-full bg-sky-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-sky-800">{post.category}</span><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Sample discussion</span></div><h3 className="mt-3 font-bold leading-6 text-[#17364B]">{post.title}</h3><p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{post.content}</p><p className="mt-3 text-xs text-slate-500">Posted as {post.authorAlias || 'an anonymous member'}</p></article>)}</div>
        </div>
      </section>

      <section className="bg-[#F2F8FA] px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2"><div className="order-2 rounded-[2rem] border border-white bg-white p-6 shadow-xl shadow-sky-100 lg:order-1"><div className="flex items-center gap-3 border-b border-sky-100 pb-4"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500 text-white"><Sparkles className="h-5 w-5" /></div><div><p className="font-bold text-[#17364B]">Fluo AI</p><p className="text-xs text-slate-500">General information and supportive prompts</p></div></div><div className="mt-5 max-w-sm rounded-2xl rounded-tl-sm bg-sky-50 p-4 text-sm leading-6 text-slate-700">You can start with what feels most important right now. We can explore a small next step together.</div><div className="mt-4 ml-auto max-w-xs rounded-2xl rounded-tr-sm bg-[#EAF4FC] p-4 text-sm text-slate-600">I feel overwhelmed with exams.</div><p className="mt-5 flex items-center gap-2 text-xs text-slate-500"><ShieldCheck className="h-4 w-4 text-sky-600" /> Not a diagnosis or a replacement for professional care</p></div>
          <div className="order-1 lg:order-2"><p className="text-xs font-extrabold uppercase tracking-[0.16em] text-sky-700">Fluo AI support</p><h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#17364B] sm:text-4xl">A starting point for your questions</h2><p className="mt-4 max-w-xl text-base leading-7 text-slate-600">Use the chatbot to explore general mental health information and possible next steps, with crisis resources available when needed.</p><button onClick={() => setIsChatOpen(true)} className="mt-6 inline-flex items-center gap-2 rounded-full bg-sky-500 px-5 py-3 text-sm font-bold text-white hover:bg-sky-600"><Sparkles className="h-4 w-4" /> Explore Fluo AI</button></div>
        </div>
      </section>

      <section className="bg-white px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="mx-auto max-w-7xl"><div className="mb-8 max-w-2xl"><p className="text-xs font-extrabold uppercase tracking-[0.16em] text-teal-700">Chautari voices</p><h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#17364B] sm:text-4xl">Stories will grow with Chautari</h2><p className="mt-3 text-sm leading-6 text-slate-600">These testimonial cards are placeholders for future, consented feedback. They are not real patient reviews.</p></div><div className="grid gap-4 md:grid-cols-3">{[
            ['“A place to begin when I’m unsure what kind of support I need.”', 'Sample placeholder · Chautari member'],
            ['“I can explore options at my own pace before deciding what comes next.”', 'Sample placeholder · Chautari member'],
            ['“It helps to see that other people face similar pressures.”', 'Sample placeholder · Chautari member']
          ].map(([quote, attribution], index) => <article key={attribution + index} className={`rounded-3xl border border-sky-100 p-6 sm:p-7 ${index === 1 ? 'bg-[#EAF4FC]' : 'bg-[#F9FCFD]'}`}><div className="text-3xl font-semibold text-sky-500">“</div><blockquote className="mt-2 min-h-20 text-base font-medium leading-7 text-[#17364B]">{quote.replaceAll('“', '').replaceAll('”', '')}</blockquote><p className="mt-5 border-t border-sky-100 pt-4 text-[10px] font-bold uppercase tracking-wider text-slate-500">{attribution}</p></article>)}</div></div>
      </section>

      <section className="bg-[#F2F8FA] px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="mx-auto max-w-3xl"><div className="mb-8 text-center"><p className="text-xs font-extrabold uppercase tracking-[0.16em] text-teal-700">Questions & answers</p><h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#17364B] sm:text-4xl">Frequently asked questions</h2></div><div className="space-y-3">{faqs.map(([question, answer], index) => <article key={question} className="rounded-2xl border border-sky-100 bg-white"><button aria-expanded={openFaq === index} onClick={() => setOpenFaq(openFaq === index ? -1 : index)} className="flex w-full items-center justify-between gap-4 p-5 text-left font-bold text-[#17364B]"><span>{question}</span><ChevronDown className={`h-5 w-5 shrink-0 text-sky-600 transition-transform ${openFaq === index ? 'rotate-180' : ''}`} /></button>{openFaq === index && <p className="px-5 pb-5 text-sm leading-6 text-slate-600">{answer}</p>}</article>)}</div></div>
      </section>

      <section className="bg-[#FBFCEB] px-5 py-14 sm:px-8 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-8 text-center sm:grid-cols-3 sm:text-left">
          <div><p className="text-3xl font-semibold tracking-tight text-[#126B82]">Nepal</p><p className="mt-1 text-sm text-slate-600">Designed around local context</p></div>
          <div><p className="text-3xl font-semibold tracking-tight text-[#126B82]">4 ways to explore</p><p className="mt-1 text-sm text-slate-600">Privacy, Chautari, guidance, and counselors</p></div>
          <div><p className="text-lg font-bold text-[#126B82]">Early project stage</p><p className="mt-1 text-sm leading-6 text-slate-600">Real patient and consultation totals are not available yet.</p></div>
        </div>
      </section>

      <section className="bg-white px-5 py-12 sm:px-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 rounded-3xl bg-[#E9F5F6] p-7 sm:flex-row sm:items-center sm:p-10">
          <div><p className="text-xs font-extrabold uppercase tracking-[0.16em] text-teal-700">A note about Fluo AI</p><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-700">It shares general mental health information and possible next steps. It is not a diagnosis or a replacement for professional care.</p></div>
          <button onClick={() => setCurrentView('why')} className="shrink-0 rounded-full border border-[#126B82]/30 bg-white px-5 py-3 text-sm font-bold text-[#126B82] hover:bg-sky-50">Why FluoRain</button>
        </div>
      </section>
    </div>
  );
}
