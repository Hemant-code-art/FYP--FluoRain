import { useLanguage } from "../context/LanguageContext";
import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Send, 
  Bot, 
  Sparkles, 
  ShieldAlert, 
  RefreshCw, 
  ArrowRight,
  Wind,
  PhoneCall
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

export default function AIChatbotModal() {
  const { t: translate } = useLanguage();
  const { isChatOpen, setIsChatOpen, chatPrefill, setActiveSpecialtyFilter } = useApp();
  const { user, isAnonymous } = useAuth();

  const [messages, setMessages] = useState([
    {
      id: 'm_welcome',
      sender: 'bot',
      text: "Namaste, I am Fluo, your private mental well-being companion.\n\nWhether you're feeling academic burnout, overwhelmed by family or career expectations, or just need a safe space to untangle your thoughts without judgment—I am here to listen.",
      suggestedOptions: [
        "Exam anxiety & study pressure",
        "Feeling stuck about career / abroad",
        "Start a 2-min calming breathwork",
        "What type of therapist do I need?"
      ],
      time: 'Just now'
    }
  ]);

  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState('Inhale');
  const [breathCount, setBreathCount] = useState(4);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (chatPrefill && isChatOpen) {
      handleUserSend(chatPrefill);
    }
  }, [chatPrefill, isChatOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, breathingActive]);

  useEffect(() => {
    let timer;
    if (breathingActive) {
      timer = setInterval(() => {
        setBreathCount(prev => {
          if (prev <= 1) {
            setBreathPhase(current => {
              if (current === 'Inhale (4s)') {
                return 'Hold (7s)';
              } else if (current === 'Hold (7s)') {
                return 'Exhale slowly (8s)';
              } else {
                return 'Inhale (4s)';
              }
            });
            return 4;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [breathingActive]);

  if (!isChatOpen) return null;

  const handleUserSend = async (textToSend) => {
    const text = textToSend || inputValue.trim();
    if (!text) return;

    const userMessage = {
      id: `usr_${Date.now()}`,
      sender: 'user',
      text,
      time: 'Just now'
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    const lower = text.toLowerCase();

    if (lower.includes('breath') || lower.includes('breathing') || lower.includes('calm down') || lower.includes('panic')) {
      setTimeout(() => {
        setIsTyping(false);
        setBreathingActive(true);
        setBreathPhase('Inhale (4s)');
        setBreathCount(4);
        setMessages(prev => [
          ...prev,
          {
            id: `bot_${Date.now()}`,
            sender: 'bot',
            text: "Let's pause together right now. Follow the gentle rhythm below to help your nervous system step down from high alert:",
            isBreathingWidget: true,
            time: 'Just now'
          }
        ]);
      }, 700);
      return;
    }

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      });

      if (response.ok) {
        const data = await response.json();
        setTimeout(() => {
          setIsTyping(false);
          setMessages(prev => [
            ...prev,
            {
              id: `bot_${Date.now()}`,
              sender: 'bot',
              text: data.reply,
              suggestedAction: data.suggestedAction,
              recommendedSpecialty: data.recommendedSpecialty,
              isCrisis: data.isCrisis,
              time: 'Just now'
            }
          ]);
        }, 800);
        return;
      }
    } catch (e) {
      // Fallback
    }

    setTimeout(() => {
      setIsTyping(false);

      let replyText = "Thank you for sharing that with me. It takes courage to put feelings into words, especially when you've been carrying them alone.";
      let suggestedAction = null;
      let recommendedSpecialty = null;
      let isCrisis = false;

      if (lower.includes('exam') || lower.includes('study') || lower.includes('ioe') || lower.includes('fail') || lower.includes('tu') || lower.includes('college')) {
        replyText = "Academic pressure in Nepal can feel suffocating—especially with families equating exam grades with your whole future. Please take a deep breath and remember: an exam is a snapshot of one syllabus, not a verdict on your life or value.\n\nGrounding check: Unclench your jaw, drop your shoulders, and drink a glass of water. Would you like to connect with a youth counselor who specializes in student exam stress?";
        suggestedAction = 'browse_therapists';
        recommendedSpecialty = 'Academic Stress';
      } else if (lower.includes('abroad') || lower.includes('visa') || lower.includes('australia') || lower.includes('career') || lower.includes('future')) {
        replyText = "The pressure to follow the crowd to Australia or the US can make anyone feel inadequate. Remember that success isn't one predetermined flight ticket. You are allowed to build your own timeline.\n\nOur counselors often guide Nepali youth through this exact crossroads with complete neutrality and care.";
        suggestedAction = 'browse_therapists';
        recommendedSpecialty = 'Career Uncertainty';
      } else if (lower.includes('suicide') || lower.includes('kill myself') || lower.includes('end my life') || lower.includes('marna')) {
        replyText = "Please stay. Your pain is real, but you do not have to endure it alone. Please connect right away with compassionate humans in Nepal:\n\nNational Suicide Prevention Helpline: 1166 (24/7 Toll-Free)\nTPO Nepal Psychosocial Help: 16600102005 (Toll-Free)";
        isCrisis = true;
      } else if (lower.includes('therapist') || lower.includes('psychologist') || lower.includes('start') || lower.includes('help')) {
        replyText = "FluoRain's counselor directory will show professionals after their real profiles have been added. You can explore the available care options once a counselor is listed.";
        suggestedAction = 'browse_therapists';
      }

      setMessages(prev => [
        ...prev,
        {
          id: `bot_${Date.now()}`,
          sender: 'bot',
          text: replyText,
          suggestedAction,
          recommendedSpecialty,
          isCrisis,
          time: 'Just now'
        }
      ]);
    }, 900);
  };

  const handleBookSpecialist = (specialty) => {
    setIsChatOpen(false);
    if (specialty) {
      setActiveSpecialtyFilter(specialty);
    }
    const el = document.getElementById('professionals');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/40 backdrop-blur-xs animate-fade-in">
      <div className="fluo-chat-dialog fluo-dialog relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl flex flex-col h-[90vh] max-h-[750px] overflow-hidden border border-sky-200">
        
        {/* Chat Header in Baby Blue */}
        <div className="px-5 py-4 dialog-header text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="relative w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center border border-white/30 shadow-inner">
              <Bot className="w-5 h-5 text-white" />
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-white border-2 border-sky-500 rounded-full"></span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base tracking-tight text-white">{translate("Fluo Guide (AI)")}</h3>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-white/25 text-white px-2.5 py-0.5 rounded-full">
                  {translate("Zero Stigma")}
                </span>
              </div>
              <p className="text-xs text-sky-100 font-medium">
                {translate("Talking anonymously as")}{' '}<span className="font-bold underline text-white">{isAnonymous ? user.anonymousAlias : user.fullName}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                setMessages([
                  {
                    id: 'm_welcome',
                    sender: 'bot',
                    text: "Conversation refreshed. I am here whenever you're ready to share.",
                    time: 'Just now'
                  }
                ]);
                setBreathingActive(false);
              }}
              className="p-2 text-white/80 hover:text-white rounded-xl hover:bg-white/10 transition"
              title={translate("Clear conversation")}
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsChatOpen(false)}
              className="p-2 text-white/80 hover:text-white rounded-xl hover:bg-white/10 transition"
              title={translate("Close chat")}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Safety Disclaimer Banner in Baby Blue */}
        <div className="bg-[#F0F8FF] border-b border-sky-200 px-4 py-2.5 flex items-center justify-between text-xs text-sky-900">
          <div className="flex items-center space-x-1.5 font-medium">
            <ShieldAlert className="w-4 h-4 text-sky-600 flex-shrink-0" />
            <span>
              <strong>{translate("Safety Note:")}</strong>{' '}{translate("Fluo offers general guidance only.")}{' '}<u>{translate("No diagnosis or prescription")}</u>{translate(". For crisis call")}{' '}<strong>1166</strong>.
            </span>
          </div>
          <span className="hidden sm:inline-block text-[11px] text-sky-700 bg-white px-2 py-0.5 rounded border border-sky-200 font-semibold">
            {translate("Confidential")}
          </span>
        </div>

        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-[#F0F8FF]/30">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-soft ${
                  m.sender === 'user'
                    ? 'bg-sky-500 text-white rounded-br-xs'
                    : m.isCrisis
                    ? 'bg-white border-2 border-rose-300 text-slate-800 rounded-bl-xs'
                    : 'bg-white border border-sky-200 text-slate-800 rounded-bl-xs'
                }`}
              >
                <div className="whitespace-pre-line">{m.text}</div>

                {/* Breathing Exercise Embedded Tool in Baby Blue & White */}
                {m.isBreathingWidget && breathingActive && (
                  <div className="mt-4 p-4 bg-white border border-sky-200 rounded-2xl flex flex-col items-center justify-center text-center shadow-soft">
                    <div className="relative w-28 h-28 flex items-center justify-center my-2">
                      <div 
                        className={`absolute inset-0 rounded-full bg-sky-200/60 transition-transform duration-1000 ${
                          breathPhase.includes('Inhale') ? 'scale-125' : breathPhase.includes('Hold') ? 'scale-125' : 'scale-90'
                        }`}
                      />
                      <div className="relative z-10 font-bold text-sky-900 text-sm flex flex-col items-center">
                        <Wind className="w-5 h-5 text-sky-500 mb-1" />
                        <span>{breathPhase}</span>
                        <span className="text-xl font-extrabold text-sky-600">{breathCount}s</span>
                      </div>
                    </div>
                    <button
                      onClick={() => setBreathingActive(false)}
                      className="mt-2 text-xs font-semibold text-sky-600 hover:text-sky-800 underline"
                    >
                      {translate("Done with breathing")}
                    </button>
                  </div>
                )}

                {/* Suggested Action Button in Baby Blue */}
                {m.suggestedAction === 'browse_therapists' && (
                  <div className="mt-3 pt-3 border-t border-sky-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">{translate("Ready for the next step?")}</span>
                    <button
                      onClick={() => handleBookSpecialist(m.recommendedSpecialty)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold rounded-lg shadow-sm transition"
                    >
                      <span>{translate("Find")}{' '}{m.recommendedSpecialty || 'Specialist'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Crisis helpline quick call */}
                {m.isCrisis && (
                  <div className="mt-3 pt-3 border-t border-rose-200">
                    <a
                      href="tel:1166"
                      className="flex items-center justify-center gap-2 w-full py-2 bg-rose-600 text-white font-bold text-xs rounded-xl hover:bg-rose-700 transition"
                    >
                      <PhoneCall className="w-4 h-4" />
                      {translate("Call Nepal Helpline 1166 (Toll-Free)")}
                    </a>
                  </div>
                )}
              </div>

              {/* Quick option pills in white and baby blue */}
              {m.suggestedOptions && (
                <div className="flex flex-wrap gap-2 mt-3 max-w-[85%]">
                  {m.suggestedOptions.map((opt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleUserSend(opt)}
                      className="text-xs bg-white hover:bg-sky-50 text-sky-800 border border-sky-200 px-3 py-1.5 rounded-full shadow-2xs transition"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}

              <span className="text-[10px] text-slate-400 mt-1 px-1">
                {m.time}
              </span>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center space-x-2 text-sky-600 text-xs py-2 font-medium">
              <Bot className="w-4 h-4 animate-bounce text-sky-500" />
              <span>{translate("Fluo is listening and reflecting...")}</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-3 sm:p-4 bg-white border-t border-sky-100">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleUserSend();
            }}
            className="flex items-center space-x-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={translate("Express what's on your mind in Nepali or English...")}
              className="flex-1 px-4 py-2.5 bg-[#F0F8FF]/60 hover:bg-[#F0F8FF] focus:bg-white border border-sky-200 focus:outline-none focus:ring-2 focus:ring-sky-400/40 rounded-xl text-sm transition"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="p-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 disabled:opacity-40 text-white shadow-md shadow-sky-300/30 transition"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <div className="mt-2 text-[11px] text-center text-slate-400">
            Encrypted session · Auto-deleted when you close if enabled in privacy settings
          </div>
        </div>

      </div>
    </div>
  );
}
