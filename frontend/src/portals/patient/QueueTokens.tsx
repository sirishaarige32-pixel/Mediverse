import React, { useState } from 'react';
import { Layers, Clock, Bell, Volume2, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { useLanguage } from '../../context/LanguageContext.js';

export const QueueTokens: React.FC = () => {
  const { speak } = useLanguage();
  const [currentServing, setCurrentServing] = useState(4);
  const myToken = 7;
  const estimatedWait = Math.max(0, (myToken - currentServing) * 12);

  const handleAnnounceToken = () => {
    speak(`Now serving token number ${currentServing}. Your token number is ${myToken}. Approximately ${estimatedWait} minutes remaining.`);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20 md:pb-8">
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-extrabold text-white">Live OPD Queue Radar</h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Real-time hospital queue position. You will receive an SMS reminder 2 tokens before your turn.
        </p>
      </div>

      {/* Main Radar Card */}
      <Card className="border-brand-500/30 bg-gradient-to-b from-slate-900 to-slate-950 p-6 space-y-6 text-center">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 text-left">
          <div>
            <h3 className="text-sm font-bold text-white">Dr. Ramesh Kumar (Cardiology)</h3>
            <p className="text-xs text-slate-400">Apollo City Hospital · Room 104, 1st Floor</p>
          </div>
          <Badge variant="active">Live Active Queue</Badge>
        </div>

        {/* Big Dual Token Counters */}
        <div className="grid grid-cols-2 gap-4 py-2">
          {/* Now Serving */}
          <div className="p-5 rounded-2xl border border-emerald-500/30 bg-emerald-950/20 space-y-1">
            <p className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">Now Serving</p>
            <p className="text-4xl sm:text-5xl font-mono font-extrabold text-white">
              #{String(currentServing).padStart(2, '0')}
            </p>
            <p className="text-[10px] text-emerald-400/80">In Doctor Cabin</p>
          </div>

          {/* Your Token */}
          <div className="p-5 rounded-2xl border border-amber-500/30 bg-amber-950/20 space-y-1">
            <p className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">Your Token</p>
            <p className="text-4xl sm:text-5xl font-mono font-extrabold text-amber-400">
              #{String(myToken).padStart(2, '0')}
            </p>
            <p className="text-[10px] text-amber-400/80">
              {myToken - currentServing === 0 ? 'Your Turn Now!' : `${myToken - currentServing} Patients Ahead`}
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5 text-left">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Queue Progress</span>
            <span>Est. Wait: <strong className="text-white font-mono">{estimatedWait} mins</strong></span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-brand-500 to-emerald-400 transition-all duration-500"
              style={{ width: `${Math.min(100, (currentServing / myToken) * 100)}%` }}
            />
          </div>
        </div>

        {/* Audio Announcement Button */}
        <div className="flex items-center justify-center gap-3 pt-2">
          <Button variant="secondary" size="md" onClick={handleAnnounceToken}>
            <Volume2 className="h-4 w-4 text-brand-400" />
            <span>Voice Status (English/తెలుగు/हिन्दी)</span>
          </Button>
          <Button variant="outline" size="md" onClick={() => setCurrentServing((prev) => Math.min(prev + 1, myToken))}>
            <RefreshCw className="h-4 w-4" />
            <span>Simulate Advance</span>
          </Button>
        </div>
      </Card>

      {/* Queue Notice */}
      <Card className="p-4 bg-slate-900/40 text-xs text-slate-400 space-y-2">
        <h4 className="font-semibold text-slate-200">OPD Queue Guidelines</h4>
        <ul className="list-disc list-inside space-y-1 text-[11px]">
          <li>Emergency triage cases may be prioritized by the medical team if critical care is needed.</li>
          <li>If you miss your call, please notify the OPD floor nurse to be queued in the next available buffer slot.</li>
          <li>Digital tickets with QR verification are accepted at reception for direct check-in.</li>
        </ul>
      </Card>
    </div>
  );
};
