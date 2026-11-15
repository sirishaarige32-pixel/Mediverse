import React, { useState } from 'react';
import {
  Layers,
  Clock,
  Bell,
  Volume2,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Sparkles,
  MapPin,
  Building2,
  UserCheck,
  ShieldCheck,
  ArrowRight,
  PhoneCall
} from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { useLanguage } from '../../context/LanguageContext.js';

export const QueueTokens: React.FC = () => {
  const { speak, language } = useLanguage();
  const [currentServing, setCurrentServing] = useState(12);
  const myToken = 14;
  const estimatedWait = Math.max(0, (myToken - currentServing) * 8);

  const handleAnnounceToken = () => {
    const textMap = {
      en: `Token number ${currentServing} is currently inside consultation room 204 with Doctor Ramesh Kumar. Your token is number ${myToken}. You have ${Math.max(0, myToken - currentServing)} patients ahead of you. Estimated wait time is ${estimatedWait} minutes.`,
      te: `డాక్టర్ రమేష్ కుమార్ గారి వద్ద టోకెన్ నంబర్ ${currentServing} రూమ్ 204 లో నడుస్తోంది. మీ టోకెన్ నంబర్ ${myToken}. మీ ముందు ${Math.max(0, myToken - currentServing)} మంది రోగులు ఉన్నారు. సుమారు ${estimatedWait} నిమిషాల్లో మీ వంతు వస్తుంది.`,
      hi: `डॉक्टर रमेश कुमार के रूम नंबर 204 में टोकन नंबर ${currentServing} चल रहा है। आपका टोकन नंबर ${myToken} है। आपके आगे ${Math.max(0, myToken - currentServing)} मरीज हैं। लगभग ${estimatedWait} मिनट की प्रतीक्षा है।`
    };
    speak(textMap[language]);
  };

  const tokenRoadmap = [
    { num: 11, status: 'COMPLETED', label: 'Consultation Done' },
    { num: 12, status: 'SERVING', label: 'In Doctor Cabin' },
    { num: 13, status: 'PREPARING', label: 'Next at Doorstep' },
    { num: 14, status: 'YOU', label: 'Your Turn Soon' },
    { num: 15, status: 'WAITING', label: 'In Waiting Area' },
    { num: 16, status: 'WAITING', label: 'In Waiting Area' },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">Live OPD Queue Radar</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping" />
              Live Cabin Telemetry
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time OPD queue position tracking. Avoid congested waiting halls until your token approaches.
          </p>
        </div>

        {/* Audio Announcement Trigger */}
        <button
          onClick={handleAnnounceToken}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyanAccent-500 to-brand-500 hover:opacity-95 text-navy-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition self-start sm:self-auto"
        >
          <Volume2 className="h-4 w-4" />
          <span>Announce Voice Status</span>
        </button>
      </div>

      {/* Main Radar Card */}
      <div className="rounded-3xl border border-navy-700 bg-gradient-to-b from-navy-900 via-navy-850 to-navy-950 p-6 sm:p-8 space-y-6 shadow-2xl">
        {/* Doctor & Location Banner */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-5 border-b border-navy-700">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-white">Dr. Ramesh Kumar</h3>
              <span className="text-xs text-cyanAccent-300 font-semibold bg-navy-800 px-2.5 py-0.5 rounded-full border border-navy-700">
                Cardiology OPD
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5 text-brand-400" />
                <span>Apollo Speciality Hospital</span>
              </span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-cyanAccent-400" />
                <span>Room 204 (2nd Floor, Wing B)</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-navy-800 border border-navy-700 text-xs font-mono text-slate-300">
              Session: 03:00 PM - 07:00 PM
            </span>
          </div>
        </div>

        {/* Dual Giant Token Counters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Now Serving */}
          <div className="p-6 rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/20 to-navy-900 space-y-1 relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Now Serving</p>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-semibold">
                In Cabin
              </span>
            </div>
            <p className="text-5xl sm:text-6xl font-mono font-black text-white tracking-tight">
              #{String(currentServing).padStart(2, '0')}
            </p>
            <p className="text-xs text-emerald-400/90 font-medium pt-1">
              Currently with doctor in Room 204
            </p>
          </div>

          {/* Your Token */}
          <div className="p-6 rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-950/20 to-navy-900 space-y-1 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">Your Token</p>
              <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full font-semibold">
                Confirmed Pass
              </span>
            </div>
            <p className="text-5xl sm:text-6xl font-mono font-black text-amber-400 tracking-tight">
              #{String(myToken).padStart(2, '0')}
            </p>
            <p className="text-xs text-amber-300/90 font-medium pt-1">
              {myToken === currentServing
                ? 'Your turn right now! Please enter room 204.'
                : `${myToken - currentServing} patients ahead · Est. wait ~${estimatedWait} mins`}
            </p>
          </div>
        </div>

        {/* Visual Queue Roadmap */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold text-slate-300">Live Cabin Position Roadmap</span>
            <span className="text-amber-300 font-mono font-bold">~{estimatedWait} mins to your turn</span>
          </div>

          {/* Linear Nodes */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {tokenRoadmap.map((t) => {
              const isServing = t.num === currentServing;
              const isYou = t.num === myToken;
              const isPast = t.num < currentServing;

              return (
                <div
                  key={t.num}
                  className={`p-3 rounded-xl border text-center transition ${
                    isServing
                      ? 'border-emerald-400 bg-emerald-500/10 shadow-lg shadow-emerald-500/20 scale-105'
                      : isYou
                      ? 'border-amber-400 bg-amber-500/10 shadow-lg shadow-amber-500/20 scale-105'
                      : isPast
                      ? 'border-navy-700 bg-navy-850 opacity-50'
                      : 'border-navy-700 bg-navy-900 text-slate-400'
                  }`}
                >
                  <div className="text-[10px] font-mono font-bold text-slate-400">TOKEN</div>
                  <div className={`text-xl font-mono font-black my-0.5 ${
                    isServing ? 'text-emerald-400' : isYou ? 'text-amber-400' : 'text-slate-200'
                  }`}>
                    #{t.num}
                  </div>
                  <div className={`text-[10px] font-semibold truncate ${
                    isServing ? 'text-emerald-300' : isYou ? 'text-amber-300' : 'text-slate-400'
                  }`}>
                    {isServing ? 'In Cabin' : isYou ? 'Your Token' : isPast ? 'Done' : 'Waiting'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Queue Advance Simulator & Audio */}
        <div className="pt-4 border-t border-navy-700 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Bell className="h-4 w-4 text-cyanAccent-400" />
            <span>SMS Notification will trigger when Token #13 is called</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentServing((prev) => Math.min(prev + 1, myToken))}
              className="px-3 py-1.5 rounded-xl bg-navy-800 hover:bg-navy-700 border border-navy-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition"
              title="Test hospital caller advancing queue"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Simulate Next Token (#13)</span>
            </button>
          </div>
        </div>
      </div>

      {/* OPD Guidelines & Missed Token Policy */}
      <div className="rounded-2xl border border-navy-700 bg-navy-900/60 p-5 space-y-3 text-xs text-slate-400">
        <h4 className="font-bold text-white flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-cyanAccent-400" />
          <span>Hospital OPD Token Guidelines</span>
        </h4>
        <ul className="list-disc list-inside space-y-1.5 text-slate-300">
          <li><strong>Emergency Cases:</strong> Triage trauma cases may be admitted ahead of scheduled tokens by the medical officer.</li>
          <li><strong>Missed Calls:</strong> If you are not present when your token is called 3 times, your token enters buffer state and will be seen after 2 subsequent patients.</li>
          <li><strong>QR Check-in:</strong> If arriving on hospital campus, scan your digital QR code at the kiosk in the reception foyer for instant OPD confirmation.</li>
        </ul>
      </div>
    </div>
  );
};
