import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Mic,
  Send,
  Volume2,
  Bot,
  User,
  Sparkles,
  PhoneCall,
  Check,
  AlertTriangle,
  RotateCcw,
  Globe
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.js';
import { Button } from './Button.js';
import { Badge } from './Badge.js';
import { Language } from '../../types/index.js';

interface Message {
  id: string;
  sender: 'AI' | 'USER';
  text: string;
  timestamp: string;
  isEmergencyAlert?: boolean;
  proposedAction?: {
    type: 'BOOK_APPOINTMENT' | 'SEARCH_HOSPITALS' | 'VIEW_RECORDS';
    summary: string;
    doctorName?: string;
    specialty?: string;
    hospitalName?: string;
    slotTime?: string;
    tokenHash: string;
  };
}

interface AIChatWidgetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AIChatWidget: React.FC<AIChatWidgetProps> = ({ isOpen, onClose }) => {
  const { language, setLanguage, speak } = useLanguage();
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [confirmedTokens, setConfirmedTokens] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const initialGreeting = {
    en: "Namaste! I am your MediVerse AI Healthcare Guide. How can I assist you today? You can describe symptoms or ask for verified doctors and hospitals.",
    te: "నమస్కారం! నేను మీ మెడివర్స్ AI ఆరోగ్య మార్గదర్శిని. నేను మీకు ఎలా సహాయపడగలను? మీరు మీ సమస్యలను చెప్పవచ్చు లేదా వైద్యులు, ఆసుపత్రుల కోసం అడగవచ్చు.",
    hi: "नमस्ते! मैं आपका मेडीवर्स AI स्वास्थ्य मार्गदर्शक हूँ। मैं आज आपकी क्या सहायता कर सकता हूँ? आप लक्षण बता सकते हैं या अस्पतालों के बारे में पूछ सकते हैं।",
  };

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init-1',
      sender: 'AI',
      text: initialGreeting[language] || initialGreeting.en,
      timestamp: 'Just now',
    },
  ]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const suggestedCommands = [
    { label: 'Find hospitals near me', text: 'Find hospitals near me with ICU beds' },
    { label: 'నాకు దగ్గరలో మంచి హాస్పిటల్ కావాలి', text: 'నాకు దగ్గరలో మంచి హాస్పిటల్ కావాలి' },
    { label: 'Show cardiologists below 600', text: 'Show cardiologists below 600 rupees' },
    { label: 'Book OPD slot for Dr. Ramesh', text: 'Book OPD slot for Dr. Ramesh Kumar today' },
  ];

  const handleSendMessage = (textToSend?: string) => {
    const queryText = textToSend || inputText;
    if (!queryText.trim()) return;

    const userMessage: Message = {
      id: String(Date.now()),
      sender: 'USER',
      text: queryText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');

    const lower = queryText.toLowerCase();

    // 1. Critical Emergency Symptom Interruption
    if (
      lower.includes('chest pain') ||
      lower.includes('heart attack') ||
      lower.includes('severe bleeding') ||
      lower.includes('unconscious') ||
      lower.includes('breathless') ||
      lower.includes('గుండె నొప్పి') ||
      lower.includes('శ్వాస ఆడట్లేదు') ||
      lower.includes('सीने में दर्द')
    ) {
      setTimeout(() => {
        const emergencyResponse: Message = {
          id: String(Date.now() + 1),
          sender: 'AI',
          text:
            language === 'te'
              ? 'అత్యవసర హెచ్చరిక! మీరు పేర్కొన్న లక్షణాలు తక్షణ వైద్య సహాయం అవసరమైన స్థితిని సూచిస్తున్నాయి. సాధారణ బుకింగ్ నిలిపివేయబడింది. దయచేసి తక్షణమే 108 లేదా 112 కు కాల్ చేయండి.'
              : language === 'hi'
              ? 'आपातकालीन चेतावनी! आपके बताए लक्षण गंभीर स्थिति का संकेत देते हैं। कृपया तुरंत 108 या 112 आपातकालीन नंबर पर कॉल करें या निकटतम ट्रॉमा सेंटर जाएं।'
              : 'CRITICAL CLINICAL ALERT: Your symptoms may indicate an acute medical emergency. Routine booking has been paused. Please contact 108 Emergency Ambulance or 112 immediately.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isEmergencyAlert: true,
        };
        setMessages((prev) => [...prev, emergencyResponse]);
        speak(emergencyResponse.text);
      }, 500);
      return;
    }

    // 2. Cardiologist or Appointment Query -> Propose Action
    if (lower.includes('cardiologist') || lower.includes('book') || lower.includes('doctor') || lower.includes('రమేష్')) {
      setTimeout(() => {
        const aiResponse: Message = {
          id: String(Date.now() + 1),
          sender: 'AI',
          text:
            language === 'te'
              ? 'అపోలో సిటీ హాస్పిటల్‌లో ధృవీకరించబడిన కార్డియాలజిస్ట్ డాక్టర్ రమేష్ కుమార్ (ఫీజు ₹600) నేడు అందుబాటులో ఉన్నారు. మీరు ఈ క్రింది అపాయింట్‌మెంట్‌ను నిర్ధారించాలనుకుంటున్నారా?'
              : language === 'hi'
              ? 'अपोलो सिटी अस्पताल में डॉ. रमेश कुमार (कार्डियोलॉजिस्ट, शुल्क ₹600) आज उपलब्ध हैं। क्या आप इस अपॉइंटमेंट की पुष्टि करना चाहते हैं?'
              : 'Verified Cardiologist Dr. Ramesh Kumar (Fee: ₹600) has an open OPD slot today at Apollo City Hospital. Would you like me to book this for you?',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          proposedAction: {
            type: 'BOOK_APPOINTMENT',
            summary: 'Cardiology OPD Consultation',
            doctorName: 'Dr. Ramesh Kumar',
            specialty: 'Cardiology',
            hospitalName: 'Apollo City Hospital & Trauma Center',
            slotTime: 'Today, 04:30 PM',
            tokenHash: 'proposal_token_' + Math.random().toString(36).slice(2, 9),
          },
        };
        setMessages((prev) => [...prev, aiResponse]);
        speak(aiResponse.text);
      }, 600);
      return;
    }

    // 3. Hospital Search Query
    if (lower.includes('hospital') || lower.includes('icu') || lower.includes('హాస్పిటల్') || lower.includes('अस्पताल')) {
      setTimeout(() => {
        const aiResponse: Message = {
          id: String(Date.now() + 1),
          sender: 'AI',
          text:
            language === 'te'
              ? 'మీ ప్రాంతంలో 3 ధృవీకరించబడిన ఆసుపత్రులు కనుగొనబడ్డాయి. అపోలో సిటీ హాస్పిటల్‌లో 4 ఐసియు బెడ్లు మరియు 18 సాధారణ బెడ్లు అందుబాటులో ఉన్నాయి.'
              : language === 'hi'
              ? 'आपके निकट 3 सत्यापित अस्पताल मिले हैं। अपोलो सिटी अस्पताल में 4 आईसीयू और 18 सामान्य बेड उपलब्ध हैं।'
              : 'Found 3 verified hospitals nearby. Apollo City Hospital currently has 4 ICU beds and 18 General beds available.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, aiResponse]);
        speak(aiResponse.text);
      }, 500);
      return;
    }

    // Default Clinical Triage Guide response
    setTimeout(() => {
      const defaultResponse: Message = {
        id: String(Date.now() + 1),
        sender: 'AI',
        text:
          language === 'te'
            ? 'మీ అభ్యర్థన నమోదు చేయబడింది. దయచేసి మరింత సమాచారం అందించండి లేదా సమీప వైద్యుడితో సంప్రదింపు బుక్ చేయండి.'
            : language === 'hi'
            ? 'आपकी जानकारी प्राप्त हुई। कृपया अधिक विवरण दें या नजदीकी विशेषज्ञ से परामर्श बुक करें।'
            : 'I understand. I can help guide you to the appropriate medical department or verified doctor. Would you like to view our OPD directory?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, defaultResponse]);
    }, 500);
  };

  const handleConfirmAction = (tokenHash: string) => {
    setConfirmedTokens((prev) => [...prev, tokenHash]);
    const confirmationNotice: Message = {
      id: String(Date.now() + 2),
      sender: 'AI',
      text: 'Action confirmed and verified. Digital booking ticket registered with hospital queue. Token #08 has been issued to your profile.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, confirmationNotice]);
    speak(confirmationNotice.text);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-end p-0 sm:p-6 bg-navy-950/70 backdrop-blur-sm animate-in fade-in">
      <div className="w-full sm:max-w-md h-[92vh] sm:h-[680px] rounded-t-3xl sm:rounded-3xl border border-navy-700 bg-navy-900 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-navy-700 bg-navy-850 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-brand-500 to-cyan-500 flex items-center justify-center text-navy-950 shadow-glow-cyan">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                MediVerse AI Assistant
                <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
              </h3>
              <p className="text-[10px] text-slate-400">Clinical Navigation & Triage Guide</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Language Toggle in Chat */}
            <div className="flex rounded-lg border border-navy-700 bg-navy-900 p-0.5 text-[10px] font-bold">
              {(['en', 'te', 'hi'] as Language[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setLanguage(l)}
                  className={`px-1.5 py-0.5 rounded transition ${
                    language === l ? 'bg-cyan-500/20 text-cyan-300 font-extrabold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-navy-800 transition"
              aria-label="Close Assistant"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Disclaimer Ribbon */}
        <div className="px-4 py-2 bg-navy-800/80 border-b border-navy-700 text-[10px] text-slate-400 flex items-center justify-between gap-2">
          <span>* Provides navigation assistance; does not replace in-person doctor diagnosis.</span>
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${msg.sender === 'USER' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'AI' && (
                <div className="h-7 w-7 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center shrink-0 text-cyan-300">
                  <Bot className="h-4 w-4" />
                </div>
              )}

              <div className={`space-y-2 max-w-[85%] ${msg.sender === 'USER' ? 'items-end' : 'items-start'}`}>
                {/* Bubble */}
                <div
                  className={`p-3 rounded-2xl text-xs leading-relaxed ${
                    msg.isEmergencyAlert
                      ? 'bg-red-950/80 border border-red-500/50 text-red-200 shadow-glow-red font-semibold'
                      : msg.sender === 'USER'
                      ? 'bg-gradient-to-r from-brand-500 to-cyan-500 text-navy-950 font-semibold rounded-tr-none'
                      : 'bg-navy-850 border border-navy-700 text-slate-200 rounded-tl-none'
                  }`}
                >
                  {msg.isEmergencyAlert && (
                    <div className="flex items-center gap-1.5 text-red-400 font-bold mb-1 uppercase tracking-wide text-[10px]">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Emergency Protocol Triggered
                    </div>
                  )}

                  <p>{msg.text}</p>

                  {/* Audio Speaker */}
                  {msg.sender === 'AI' && (
                    <div className="flex justify-end mt-1">
                      <button
                        onClick={() => speak(msg.text)}
                        className="text-slate-400 hover:text-cyan-400 transition"
                        title="Read aloud"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Emergency Dispatch Button */}
                {msg.isEmergencyAlert && (
                  <div className="flex gap-2 pt-1">
                    <a href="tel:108" className="flex-1">
                      <Button variant="emergency" size="sm" className="w-full text-xs">
                        <PhoneCall className="h-3.5 w-3.5 mr-1" />
                        Call 108 Ambulance
                      </Button>
                    </a>
                    <a href="tel:112" className="flex-1">
                      <Button variant="danger" size="sm" className="w-full text-xs">
                        Call 112 National
                      </Button>
                    </a>
                  </div>
                )}

                {/* Single-Use Proposed Action Card */}
                {msg.proposedAction && (
                  <div className="p-3.5 rounded-2xl border border-cyan-500/30 bg-navy-950/90 space-y-2 shadow-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-400">
                        Proposed OPD Booking
                      </span>
                      <span className="text-[9px] font-mono text-slate-400">Verification Required</span>
                    </div>

                    <div className="space-y-0.5 text-xs text-slate-300">
                      <p className="font-bold text-white">{msg.proposedAction.doctorName} ({msg.proposedAction.specialty})</p>
                      <p className="text-[11px] text-slate-400">{msg.proposedAction.hospitalName}</p>
                      <p className="text-[11px] text-brand-400 font-mono">OPD Slot: {msg.proposedAction.slotTime}</p>
                    </div>

                    {confirmedTokens.includes(msg.proposedAction.tokenHash) ? (
                      <div className="flex items-center gap-1.5 text-xs text-brand-400 font-bold pt-1">
                        <Check className="h-4 w-4" />
                        <span>Action Confirmed by Patient</span>
                      </div>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        className="w-full text-xs font-bold"
                        onClick={() => handleConfirmAction(msg.proposedAction!.tokenHash)}
                      >
                        <Check className="h-3.5 w-3.5 mr-1" />
                        <span>Confirm & Reserve Slot</span>
                      </Button>
                    )}
                  </div>
                )}

                <span className="text-[9px] text-slate-500 block px-1">{msg.timestamp}</span>
              </div>

              {msg.sender === 'USER' && (
                <div className="h-7 w-7 rounded-lg bg-navy-800 border border-navy-700 flex items-center justify-center shrink-0 text-slate-300">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Quick Commands */}
        <div className="p-2 border-t border-navy-700/80 bg-navy-850/50 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {suggestedCommands.map((cmd) => (
            <button
              key={cmd.label}
              onClick={() => handleSendMessage(cmd.text)}
              className="text-[11px] px-2.5 py-1 rounded-full border border-navy-700 bg-navy-800 text-slate-300 hover:text-white hover:border-cyan-500/40 whitespace-nowrap transition"
            >
              {cmd.label}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-3 border-t border-navy-700 bg-navy-850 flex items-center gap-2">
          <button
            onClick={() => {
              setIsListening(!isListening);
              if (!isListening) {
                const sampleVoice =
                  language === 'te'
                    ? 'నాకు సమీపంలో ఉన్న కార్డియాలజిస్ట్ డాక్టర్లను చూపించండి'
                    : language === 'hi'
                    ? 'मुझे पास के कार्डियोलॉजिस्ट डॉक्टरों की सूची दिखाएं'
                    : 'Show nearby cardiologists with available OPD slots';
                setInputText(sampleVoice);
              }
            }}
            className={`p-2.5 rounded-xl border transition ${
              isListening
                ? 'bg-red-500 text-white border-red-400 animate-pulse'
                : 'bg-navy-800 border-navy-700 text-slate-400 hover:text-white hover:border-cyan-500/40'
            }`}
            title="Speech to Text"
          >
            <Mic className="h-4 w-4" />
          </button>

          <input
            type="text"
            placeholder={
              language === 'te'
                ? 'లక్షణాలు చెప్పండి లేదా ప్రశ్న అడగండి...'
                : language === 'hi'
                ? 'लक्षण बताएं या सवाल पूछें...'
                : 'Describe symptoms or ask about hospitals...'
            }
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            className="flex-1 rounded-xl bg-navy-900 border border-navy-700 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
          />

          <Button
            variant="primary"
            size="sm"
            onClick={() => handleSendMessage()}
            disabled={!inputText.trim()}
            className="p-2.5"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};
