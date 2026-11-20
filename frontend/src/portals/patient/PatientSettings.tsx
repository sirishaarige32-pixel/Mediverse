import React, { useState } from 'react';
import {
  Settings,
  Bell,
  Shield,
  Globe,
  Eye,
  Type,
  Lock,
  Smartphone,
  CheckCircle2,
  FileCheck,
  ChevronRight
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.js';
import { useAccessibility } from '../../context/AccessibilityContext.js';

export const PatientSettings: React.FC = () => {
  const { language, setLanguage } = useLanguage();
  const { fontSize, cycleFontSize, highContrast, toggleHighContrast } = useAccessibility();

  // Notification toggles
  const [smsEnabled, setSmsEnabled] = useState(true);
  const [whatsappEnabled, setWhatsappEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(false);

  // ABDM / ABHA toggles
  const [abhaLinked, setAbhaLinked] = useState(true);
  const [autoShareEmergencyRecords, setAutoShareEmergencyRecords] = useState(true);
  const [saveBanner, setSaveBanner] = useState('');

  const handleSave = () => {
    setSaveBanner('Settings and notification preferences updated successfully!');
    setTimeout(() => setSaveBanner(''), 4000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
          <Settings className="h-6 w-6 text-cyan-400" />
          Patient Account & Preferences
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Manage digital healthcare identity, notification channels, ABHA link status, and accessibility options.
        </p>
      </div>

      {saveBanner && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fade-in shadow-glow-emerald">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <span>{saveBanner}</span>
        </div>
      )}

      {/* 1. Language & Accessibility */}
      <div className="rounded-2xl bg-navy-900 border border-navy-700 p-6 space-y-4 shadow-xl">
        <h2 className="text-sm font-bold text-white flex items-center gap-2">
          <Globe className="h-4 w-4 text-cyan-400" />
          Multilingual Support & Display
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-slate-300 font-bold mb-1.5">Preferred Interface Language</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { code: 'en', label: 'English' },
                { code: 'te', label: 'తెలుగు' },
                { code: 'hi', label: 'हिन्दी' }
              ].map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLanguage(l.code as any)}
                  className={`py-2 rounded-xl border text-xs font-bold transition ${
                    language === l.code
                      ? 'bg-cyan-500 text-navy-950 border-cyan-400 shadow-glow-cyan'
                      : 'bg-navy-950 text-slate-400 border-navy-800 hover:text-white'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-bold mb-1.5">Accessibility & Readability</label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={cycleFontSize}
                className="flex-1 py-2 rounded-xl bg-navy-950 border border-navy-800 text-slate-300 hover:text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Type className="h-4 w-4 text-cyan-400" />
                <span>Text Size: {fontSize.toUpperCase()}</span>
              </button>

              <button
                type="button"
                onClick={toggleHighContrast}
                className={`flex-1 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  highContrast
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-navy-950 text-slate-300 border-navy-800 hover:text-white'
                }`}
              >
                <Eye className="h-4 w-4 text-amber-400" />
                <span>High Contrast: {highContrast ? 'ON' : 'OFF'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Notification Dispatch Channels */}
      <div className="rounded-2xl bg-navy-900 border border-navy-700 p-6 space-y-4 shadow-xl">
        <h2 className="text-sm font-bold text-white flex items-center gap-2">
          <Bell className="h-4 w-4 text-cyan-400" />
          Appointment & Live Queue Alerts
        </h2>

        <div className="space-y-3 text-xs">
          <div className="p-3.5 rounded-xl bg-navy-950 border border-navy-800 flex items-center justify-between">
            <div>
              <div className="font-bold text-white">SMS Notification Alerts</div>
              <div className="text-slate-400 text-[11px]">Instant text alert when your queue token is within 3 positions</div>
            </div>
            <button
              type="button"
              onClick={() => setSmsEnabled(!smsEnabled)}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                smsEnabled ? 'bg-cyan-500' : 'bg-navy-800'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${
                  smsEnabled ? 'right-0.5' : 'left-0.5'
                }`}
              ></div>
            </button>
          </div>

          <div className="p-3.5 rounded-xl bg-navy-950 border border-navy-800 flex items-center justify-between">
            <div>
              <div className="font-bold text-white">WhatsApp Updates & Digital Tokens</div>
              <div className="text-slate-400 text-[11px]">Receive QR token, prescription copies, and laboratory report PDFs</div>
            </div>
            <button
              type="button"
              onClick={() => setWhatsappEnabled(!whatsappEnabled)}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                whatsappEnabled ? 'bg-emerald-500' : 'bg-navy-800'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${
                  whatsappEnabled ? 'right-0.5' : 'left-0.5'
                }`}
              ></div>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Ayushman Bharat Digital Mission (ABDM / ABHA) Integration */}
      <div className="rounded-2xl bg-navy-900 border border-navy-700 p-6 space-y-4 shadow-xl">
        <h2 className="text-sm font-bold text-white flex items-center gap-2">
          <Shield className="h-4 w-4 text-emerald-400" />
          National Health Identity (ABHA / ABDM)
        </h2>

        <div className="p-4 rounded-xl bg-navy-950 border border-navy-800 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Linked ABHA Address</span>
              <div className="text-sm font-mono font-bold text-emerald-300">rameshvarma@sbx</div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              ABHA VERIFIED
            </span>
          </div>

          <div className="pt-2 border-t border-navy-900 flex items-center justify-between">
            <div>
              <div className="font-bold text-white">Auto-Share Emergency Medical Summary</div>
              <div className="text-slate-400 text-[11px]">Grants temporary read-only access to Blood Group & Allergies during SOS triggers</div>
            </div>
            <button
              type="button"
              onClick={() => setAutoShareEmergencyRecords(!autoShareEmergencyRecords)}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                autoShareEmergencyRecords ? 'bg-emerald-500' : 'bg-navy-800'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${
                  autoShareEmergencyRecords ? 'right-0.5' : 'left-0.5'
                }`}
              ></div>
            </button>
          </div>
        </div>
      </div>

      <div className="pt-2 flex justify-end">
        <button
          onClick={handleSave}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-navy-950 text-xs font-extrabold shadow-glow-cyan transition"
        >
          Save Preferences
        </button>
      </div>
    </div>
  );
};
