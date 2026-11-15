import React, { useState } from 'react';
import {
  Mic,
  Send,
  Volume2,
  ShieldCheck,
  AlertCircle,
  Bot,
  User,
  Check,
  Sparkles,
  PhoneCall,
  Calendar,
  Building2,
  ArrowRight
} from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { useLanguage } from '../../context/LanguageContext.js';

interface Message {
  id: string;
  sender: 'USER' | 'AI';
  text: string;
  proposedAction?: {
    type: 'BOOK_APPOINTMENT';
    doctor: string;
    specialty: string;
    hospital: string;
    slot: string;
    token: string;
  };
}

export const VoiceAssistant: React.FC = () => {
  const { language, speak } = useLanguage();
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [confirmedTokens, setConfirmedTokens] = useState<string[]>([]);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm1',
      sender: 'AI',
      text:
        language === 'te'
          ? 'నమస్కారం! నేను మీ మెడివర్స్ AI ఆరోగ్య మార్గదర్శిని. మీరు మీ సమస్యలను వివరించవచ్చు లేదా సమీపంలోని వైద్యుల కోసం అడగవచ్చు.'
          : language === 'hi'
          ? 'नमस्ते! मैं आपका मेडीवर्स AI स्वास्थ्य मार्गदर्शक हूँ। आप अपने लक्षण बता सकते हैं या नजदीकी डॉक्टर की जानकारी ले सकते हैं।'
          : 'Hello! I am your MediVerse AI Health Guide. You can describe symptoms or ask for verified doctors and hospitals nearby.',
    },
  ]);

  const handleSend = (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text) return;

    const userMsg: Message = {
      id: String(Date.now()),
      sender: 'USER',
      text,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');

    // Check emergency red-flag symptoms
    const lower = text.toLowerCase();
    const isEmergency =
      lower.includes('chest pain') ||
      lower.includes('heart attack') ||
      lower.includes('difficulty breathing') ||
      lower.includes('unconscious') ||
      lower.includes('stroke') ||
      lower.includes('ఛాతీ నొప్పి') ||
      lower.includes('గుండెపోటు') ||
      lower.includes('శ్వాస') ||
      lower.includes('सीने में दर्द');

    if (isEmergency) {
      setTimeout(() => {
        const emergencyMsg: Message = {
          id: String(Date.now() + 1),
          sender: 'AI',
          text:
            language === 'te'
              ? 'హెచ్చరిక: మీరు తీవ్రమైన అత్యవసర లక్షణాలను వివరించారు. దయచేసి వెంటనే 108 కు కాల్ చేయండి లేదా సమీపంలోని అపోలో అత్యవసర ట్రౌమా విభాగానికి వెళ్ళండి.'
              : language === 'hi'
              ? 'चेतावनी: आपने गंभीर आपातकालीन लक्षण बताए हैं। कृपया तुरंत 108 पर कॉल करें या नजदीकी अपोलो ट्रॉमा यूनिट जाएँ।'
              : 'CRITICAL ALERT: You described potential emergency symptoms (severe chest pain or shortness of breath). Do not wait for an OPD booking. Please call 108 Ambulance immediately or proceed to Apollo Trauma Unit.',
        };
        setMessages((prev) => [...prev, emergencyMsg]);
        speak(emergencyMsg.text);
      }, 500);
      return;
    }

    // Standard clinical navigation response
    setTimeout(() => {
      const token = 'token_' + Math.random().toString(36).substring(2, 9);
      const aiReply: Message = {
        id: String(Date.now() + 1),
        sender: 'AI',
        text:
          language === 'te'
            ? 'మీరు పేర్కొన్న వివరాల ప్రకారం, అపోలో స్పెషాలిటీ హాస్పిటల్ లో డాక్టర్ రమేష్ కుమార్ (కార్డియాలజీ) ఈరోజు అందుబాటులో ఉన్నారు. మీరు ఓపీడీ అపాయింట్‌మెంట్ బుక్ చేయాలనుకుంటున్నారా?'
            : language === 'hi'
            ? 'आपके विवरण के अनुसार, अपोलो स्पेशलिटी अस्पताल में डॉ. रमेश कुमार (कार्डियोलॉजी) आज उपलब्ध हैं। क्या आप ओपीडी परामर्श बुक करना चाहते हैं?'
            : 'Based on your query, Dr. Ramesh Kumar (Cardiology Specialist) has an available OPD slot today at 04:30 PM at Apollo Speciality Hospital. Would you like to reserve this slot?',
        proposedAction: {
          type: 'BOOK_APPOINTMENT',
          doctor: 'Dr. Ramesh Kumar',
          specialty: 'Cardiology',
          hospital: 'Apollo Speciality Hospital',
          slot: 'Today, 04:30 PM',
          token,
        },
      };
      setMessages((prev) => [...prev, aiReply]);
      speak(aiReply.text);
    }, 700);
  };

  const handleConfirmAction = (token: string) => {
    setConfirmedTokens((prev) => [...prev, token]);
    const confirmationMsg: Message = {
      id: String(Date.now() + 2),
      sender: 'AI',
      text:
        language === 'te'
          ? 'మీ నిర్ధారణ టోకెన్ ధృవీకరించబడింది! డాక్టర్ రమేష్ కుమార్ గారి వద్ద టోకెన్ #14 విజయవంతంగా బుక్ చేయబడింది. డిజిటల్ పాస్ మీ అపాయింట్‌మెంట్స్ పేజీలో సిద్ధంగా ఉంది.'
          : language === 'hi'
          ? 'पुष्टि टोकन स्वीकृत! डॉ. रमेश कुमार के साथ टोकन #14 सफलतापूर्वक बुक हो गया है। डिजिटल पास आपकी अपॉइंटमेंट सूची में उपलब्ध है।'
          : 'Your action confirmation token has been verified! Appointment successfully scheduled with Dr. Ramesh Kumar for Today at 04:30 PM. Live Queue Token #14 generated.',
    };
    setMessages((prev) => [...prev, confirmationMsg]);
    speak(confirmationMsg.text);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4 pb-20 md:pb-8 flex flex-col h-[calc(100vh-8.5rem)]">
      {/* Header & Clinical Disclaimer */}
      <div className="space-y-2 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">AI Clinical Guide & Navigation</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-cyanAccent-500/10 border border-cyanAccent-500/30 text-cyanAccent-400 text-xs font-semibold flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5" />
              Trilingual Voice & Text
            </span>
          </div>
        </div>
        <p className="text-[11px] text-slate-300 bg-navy-900 p-3 rounded-2xl border border-navy-700 leading-relaxed">
          <strong className="text-amber-400">Clinical Disclaimer:</strong> MediVerse AI provides hospital navigation and verified triage advice in English, Telugu, and Hindi. It cannot replace clinical examination by an accredited medical doctor.
        </p>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto space-y-4 p-4 rounded-3xl border border-navy-700 bg-navy-950/70 custom-scrollbar">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-3 ${m.sender === 'USER' ? 'justify-end' : 'justify-start'}`}
          >
            {m.sender === 'AI' && (
              <div className="h-9 w-9 rounded-2xl bg-gradient-to-br from-cyanAccent-500/20 to-brand-500/20 border border-cyanAccent-500/30 flex items-center justify-center shrink-0 text-cyanAccent-400">
                <Bot className="h-5 w-5" />
              </div>
            )}

            <div className={`space-y-2 max-w-xl ${m.sender === 'USER' ? 'items-end' : 'items-start'}`}>
              <div
                className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-md ${
                  m.sender === 'USER'
                    ? 'bg-gradient-to-r from-cyanAccent-500 to-brand-500 text-navy-950 font-bold rounded-tr-none'
                    : 'bg-navy-900 border border-navy-700 text-slate-200 rounded-tl-none'
                }`}
              >
                {m.text}
              </div>

              {/* Proposed Action Card with Single-Use Confirmation Token */}
              {m.proposedAction && (
                <div className="rounded-2xl border border-cyan-500/40 bg-navy-900 p-4 space-y-3 shadow-xl">
                  <div className="flex items-center justify-between pb-2 border-b border-navy-800">
                    <span className="text-[10px] font-bold text-cyanAccent-400 uppercase tracking-wider">
                      Proposed Clinical Action
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Single-Use Token Verification
                    </span>
                  </div>

                  <div className="text-xs space-y-1 text-slate-300">
                    <p className="font-bold text-white text-sm">
                      {m.proposedAction.doctor} ({m.proposedAction.specialty})
                    </p>
                    <p className="text-slate-400">{m.proposedAction.hospital}</p>
                    <p className="text-emerald-400 font-semibold">Slot: {m.proposedAction.slot}</p>
                  </div>

                  {confirmedTokens.includes(m.proposedAction.token) ? (
                    <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold pt-1">
                      <Check className="h-4 w-4" />
                      <span>Action Confirmed by Patient (Pass Generated)</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleConfirmAction(m.proposedAction!.token)}
                      className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-cyanAccent-500 to-brand-500 hover:opacity-95 text-navy-950 font-extrabold text-xs transition shadow-md shadow-cyan-500/20"
                    >
                      Authorize & Confirm Slot
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Suggested Prompt Pills */}
      <div className="flex flex-wrap items-center gap-2 pt-1 shrink-0">
        <span className="text-[11px] text-slate-400 font-medium">Quick Prompts:</span>
        {[
          'Find nearby hospitals with ICU beds',
          'Book a Cardiologist for today',
          'నాకు ఛాతీలో నొప్పిగా ఉంది (Chest pain in Telugu)',
          'बच्चों के डॉक्टर दिखाएं (Pediatricians in Hindi)',
        ].map((prompt, i) => (
          <button
            key={i}
            onClick={() => handleSend(prompt)}
            className="px-3 py-1 rounded-xl bg-navy-850 hover:bg-navy-800 border border-navy-700 text-slate-300 text-xs transition"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <div className="flex items-center gap-2 shrink-0 pt-1">
        <div className="relative flex-1">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your health query or request in English, Telugu, or Hindi..."
            className="w-full pl-4 pr-12 py-3 rounded-2xl bg-navy-900 border border-navy-700 text-white placeholder-slate-400 text-xs sm:text-sm focus:outline-none focus:border-cyanAccent-400"
          />
          <button
            onClick={() => {
              setIsListening(!isListening);
              if (!isListening) {
                // Simulate voice recording input
                setTimeout(() => {
                  setInputText('Find nearby hospitals with available ICU beds');
                  setIsListening(false);
                }, 2000);
              }
            }}
            className={`absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-xl transition ${
              isListening ? 'bg-red-500 text-white animate-pulse' : 'text-slate-400 hover:text-cyanAccent-400'
            }`}
            title="Speech to text"
          >
            <Mic className="h-4 w-4" />
          </button>
        </div>

        <button
          onClick={() => handleSend()}
          className="p-3 rounded-2xl bg-gradient-to-r from-cyanAccent-500 to-brand-500 hover:opacity-95 text-navy-950 font-bold transition shadow-md shadow-cyan-500/20"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
