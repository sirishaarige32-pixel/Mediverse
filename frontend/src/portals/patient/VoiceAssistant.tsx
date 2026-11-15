import React, { useState } from 'react';
import { Mic, Send, Volume2, ShieldCheck, AlertCircle, Bot, User, Check, Sparkles } from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { Alert } from '../../components/ui/Alert.js';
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
  const [confirmedToken, setConfirmedToken] = useState<string | null>(null);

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

  const handleSend = () => {
    if (!inputText.trim()) return;

    const userMsg: Message = {
      id: String(Date.now()),
      sender: 'USER',
      text: inputText,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');

    // Simulate clinical triage AI response with action proposal
    setTimeout(() => {
      const aiReply: Message = {
        id: String(Date.now() + 1),
        sender: 'AI',
        text:
          language === 'te'
            ? 'మీరు పేర్కొన్న లక్షణాల ప్రకారం (ఛాతీలో అసౌకర్యం మరియు రక్తపోటు), మీరు కార్డియాలజిస్ట్‌ను సంప్రదించాలని సిఫార్సు చేస్తున్నాము. అపోలో సిటీ హాస్పిటల్‌లో డాక్టర్ రమేష్ కుమార్ ఈరోజు అందుబాటులో ఉన్నారు.'
            : language === 'hi'
            ? 'आपके बताए लक्षणों (सीने में हल्का दबाव और रक्तचाप) के अनुसार, कार्डियोलॉजिस्ट से परामर्श की सलाह दी जाती है। अपोलो सिटी अस्पताल में डॉ. रमेश कुमार आज उपलब्ध हैं।'
            : 'Based on your reported symptoms (chest tightness and elevated BP history), we recommend consulting a verified Cardiologist. Dr. Ramesh Kumar is available today at Apollo City Hospital.',
        proposedAction: {
          type: 'BOOK_APPOINTMENT',
          doctor: 'Dr. Ramesh Kumar',
          specialty: 'Cardiology',
          hospital: 'Apollo City Hospital & Trauma Center',
          slot: 'Today, 04:30 PM',
          token: 'single_use_token_sha256_' + Math.floor(Math.random() * 10000),
        },
      };
      setMessages((prev) => [...prev, aiReply]);
      speak(aiReply.text);
    }, 700);
  };

  const handleConfirmAction = (token: string) => {
    setConfirmedToken(token);
    const confirmationMsg: Message = {
      id: String(Date.now() + 2),
      sender: 'AI',
      text: 'Your confirmation token was verified. Appointment request booked successfully for today at 04:30 PM. Digital token #08 issued.',
    };
    setMessages((prev) => [...prev, confirmationMsg]);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-20 md:pb-8 flex flex-col h-[calc(100vh-8.5rem)]">
      {/* Header & Clinical Disclaimer */}
      <div className="space-y-1.5 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">AI Health & Navigation Guide</h1>
            <Badge variant="active">
              <Sparkles className="h-3 w-3 mr-1" />
              Verified AI
            </Badge>
          </div>
        </div>
        <p className="text-[11px] text-slate-400 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
          <strong className="text-amber-400">Important Medical Notice:</strong> MediVerse AI provides clinical information and hospital navigation assistance. It cannot replace in-person diagnosis by a verified doctor. For life-threatening symptoms, use <strong>Emergency SOS</strong> immediately.
        </p>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto space-y-3 p-3 rounded-2xl border border-slate-800 bg-slate-900/40">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-2.5 ${m.sender === 'USER' ? 'justify-end' : 'justify-start'}`}
          >
            {m.sender === 'AI' && (
              <div className="h-8 w-8 rounded-xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center shrink-0 text-brand-400">
                <Bot className="h-4 w-4" />
              </div>
            )}

            <div className={`space-y-2 max-w-lg ${m.sender === 'USER' ? 'items-end' : 'items-start'}`}>
              <div
                className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                  m.sender === 'USER'
                    ? 'bg-brand-500 text-slate-950 font-medium rounded-tr-none'
                    : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none'
                }`}
              >
                {m.text}
              </div>

              {/* Proposed Action Card with Single-Use Confirmation Token */}
              {m.proposedAction && (
                <Card className="border-brand-500/30 bg-slate-950/80 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-brand-400 uppercase tracking-wider">
                      Proposed OPD Action
                    </span>
                    <span className="text-[10px] text-slate-400">Requires Your Confirmation</span>
                  </div>

                  <div className="text-xs space-y-1 text-slate-300">
                    <p className="font-semibold text-white">{m.proposedAction.doctor} ({m.proposedAction.specialty})</p>
                    <p className="text-slate-400">{m.proposedAction.hospital}</p>
                    <p className="text-emerald-400 font-mono">Slot: {m.proposedAction.slot}</p>
                  </div>

                  {confirmedToken === m.proposedAction.token ? (
                    <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold pt-1">
                      <Check className="h-4 w-4" />
                      <span>Action Confirmed by Patient</span>
                    </div>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      className="w-full"
                      onClick={() => handleConfirmAction(m.proposedAction!.token)}
                    >
                      <span>Authorize & Book Slot</span>
                    </Button>
                  )}
                </Card>
              )}
            </div>

            {m.sender === 'USER' && (
              <div className="h-8 w-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 text-slate-300">
                <User className="h-4 w-4" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Input & Voice Controls */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={() => {
            setIsListening(!isListening);
            if (!isListening) {
              setInputText(
                language === 'te'
                  ? 'నాకు కొద్దిగా ఛాతీలో బరువుగా ఉంది, కార్డియాలజిస్ట్ కావాలి.'
                  : language === 'hi'
                  ? 'मुझे सीने में हल्का दर्द है, कार्डियोलॉजिस्ट दिखाएं।'
                  : 'I have mild chest heaviness and need a Cardiologist.'
              );
            }
          }}
          className={`p-3 rounded-xl border transition ${
            isListening
              ? 'bg-red-500 text-white border-red-400 animate-pulse'
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
          }`}
          title="Voice Input"
        >
          <Mic className="h-5 w-5" />
        </button>

        <input
          type="text"
          placeholder={
            language === 'te'
              ? 'మీ లక్షణాలు లేదా వైద్య ప్రశ్నను టైప్ చేయండి...'
              : language === 'hi'
              ? 'अपने लक्षण या स्वास्थ्य प्रश्न लिखें...'
              : 'Describe symptoms or ask about hospitals...'
          }
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          className="flex-1 rounded-xl bg-slate-900 border border-slate-800 px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
        />

        <Button variant="primary" size="md" onClick={handleSend} disabled={!inputText.trim()}>
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
