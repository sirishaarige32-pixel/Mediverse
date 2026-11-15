import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language } from '../types/index.js';

interface Translations {
  [key: string]: {
    en: string;
    te: string;
    hi: string;
  };
}

export const translations: Translations = {
  // Navigation & Brand
  app_name: {
    en: 'MediVerse AI',
    te: 'మెడివర్స్ AI',
    hi: 'मेडीवर्स AI',
  },
  tagline: {
    en: 'Healthcare Access & Hospital Connectivity',
    te: 'ఆరోగ్య సంరక్షణ మరియు ఆసుపత్రి అనుసంధానం',
    hi: 'स्वास्थ्य सेवा और अस्पताल कनेक्टिविटी',
  },
  find_hospitals: {
    en: 'Find Hospitals',
    te: 'ఆసుపత్రులను కనుగొనండి',
    hi: 'अस्पताल खोजें',
  },
  find_doctors: {
    en: 'Find Doctors',
    te: 'వైద్యులను కనుగొనండి',
    hi: 'डॉक्टर खोजें',
  },
  my_appointments: {
    en: 'My Appointments',
    te: 'నా అపాయింట్‌మెంట్లు',
    hi: 'मेरे अपॉइंटमेंट्स',
  },
  my_queue_tokens: {
    en: 'Live Queue Tokens',
    te: 'లైవ్ క్యూ టోకెన్లు',
    hi: 'लाइव कतार टोकन',
  },
  my_medical_records: {
    en: 'Medical Records',
    te: 'వైద్య రికార్డులు',
    hi: 'चिकित्सा रिकॉर्ड',
  },
  ai_voice_assistant: {
    en: 'AI Health Guide',
    te: 'AI ఆరోగ్య సహాయకుడు',
    hi: 'AI स्वास्थ्य सहायक',
  },
  emergency_sos: {
    en: 'Emergency SOS',
    te: 'అత్యవసర SOS',
    hi: 'आपातकालीन SOS',
  },
  login: {
    en: 'Sign In',
    te: 'లాగిన్',
    hi: 'साइन इन',
  },
  logout: {
    en: 'Logout',
    te: 'లాగ్ అవుట్',
    hi: 'लॉग आउट',
  },
  mobile_number: {
    en: 'Mobile Number',
    te: 'మొబైల్ నంబర్',
    hi: 'मोबाइल नंबर',
  },
  send_otp: {
    en: 'Send OTP',
    te: 'OTP పంపండి',
    hi: 'OTP भेजें',
  },
  enter_otp: {
    en: 'Enter 6-digit OTP',
    te: '6 అంకెల OTP నమోదు చేయండి',
    hi: '6 अंकों का OTP दर्ज करें',
  },
  verify_continue: {
    en: 'Verify & Continue',
    te: 'ధృవీకరించి కొనసాగండి',
    hi: 'सत्यापित करें और आगे बढ़ें',
  },
  book_appointment: {
    en: 'Book Appointment',
    te: 'అపాయింట్‌మెంట్ బుక్ చేయండి',
    hi: 'अपॉइंटमेंट बुक करें',
  },
  consultation_fee: {
    en: 'Consultation Fee',
    te: 'కన్సల్టేషన్ ఫీజు',
    hi: 'परामर्श शुल्क',
  },
  verified_hospital: {
    en: 'Verified Hospital',
    te: 'ధృవీకరించబడిన ఆసుపత్రి',
    hi: 'सत्यापित अस्पताल',
  },
  verified_doctor: {
    en: 'Verified Medical Council Doctor',
    te: 'ధృవీకరించబడిన మెడికల్ కౌన్సిల్ డాక్టర్',
    hi: 'सत्यापित मेडिकल काउंसिल डॉक्टर',
  },
  live_queue_status: {
    en: 'Live Queue Status',
    te: 'లైవ్ క్యూ స్థితి',
    hi: 'लाइव कतार स्थिति',
  },
  current_token: {
    en: 'Now Serving Token #',
    te: 'ప్రస్తుతం సేవిస్తున్న టోకెన్ #',
    hi: 'वर्तमान में सेवारत टोकन #',
  },
  your_token: {
    en: 'Your Token #',
    te: 'మీ టోకెన్ #',
    hi: 'आपका टोकन #',
  },
  estimated_wait: {
    en: 'Est. Wait Time',
    te: 'అంచనా వేసిన నిరీక్షణ సమయం',
    hi: 'अनुमानित प्रतीक्षा समय',
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  speak: (text: string) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem('mv_language') as Language) || 'en';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('mv_language', lang);
  };

  const t = (key: string): string => {
    if (!translations[key]) return key;
    return translations[key][language] || translations[key].en;
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      if (language === 'te') utterance.lang = 'te-IN';
      else if (language === 'hi') utterance.lang = 'hi-IN';
      else utterance.lang = 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, speak }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
