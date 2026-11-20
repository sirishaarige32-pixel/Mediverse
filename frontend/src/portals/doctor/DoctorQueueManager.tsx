import React, { useState } from 'react';
import {
  Layers,
  Users,
  Play,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  ShieldCheck,
  Eye,
  FileText,
  Volume2,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { Badge } from '../../components/ui/Badge.js';

interface QueueItem {
  id: string;
  token: number;
  patientName: string;
  age: number;
  gender: string;
  time: string;
  type: string;
  status: 'IN_CABIN' | 'WAITING' | 'COMPLETED' | 'MISSED';
  hasConsent: boolean;
  chiefComplaint: string;
}

export const DoctorQueueManager: React.FC = () => {
  const [activeToken, setActiveToken] = useState<number>(12);
  const [statusMessage, setStatusMessage] = useState('');

  const [queue, setQueue] = useState<QueueItem[]>([
    {
      id: 'q-1',
      token: 11,
      patientName: 'Sunita Devi',
      age: 62,
      gender: 'F',
      time: '04:00 PM',
      type: 'Follow-up (Hypertension)',
      status: 'COMPLETED',
      hasConsent: true,
      chiefComplaint: 'BP review, feels dizziness in the morning.',
    },
    {
      id: 'q-2',
      token: 12,
      patientName: 'Anil Reddy',
      age: 48,
      gender: 'M',
      time: '04:15 PM',
      type: 'Chest Pain Review',
      status: 'IN_CABIN',
      hasConsent: true,
      chiefComplaint: 'Substernal pressure after exertion, ECG ready.',
    },
    {
      id: 'q-3',
      token: 13,
      patientName: 'Kishore Kumar',
      age: 35,
      gender: 'M',
      time: '04:30 PM',
      type: 'Holter Monitoring Check',
      status: 'WAITING',
      hasConsent: false,
      chiefComplaint: 'Palpitations during sleep.',
    },
    {
      id: 'q-4',
      token: 14,
      patientName: 'Arigela Patient',
      age: 29,
      gender: 'M',
      time: '04:45 PM',
      type: 'Cardiology Consultation',
      status: 'WAITING',
      hasConsent: true,
      chiefComplaint: 'Routine heart check-up, family history of CAD.',
    },
    {
      id: 'q-5',
      token: 15,
      patientName: 'Lakshmi Varma',
      age: 55,
      gender: 'F',
      time: '05:00 PM',
      type: 'Lipid Abnormalities',
      status: 'WAITING',
      hasConsent: true,
      chiefComplaint: 'Review lab panel results.',
    },
  ]);

  const handleCallToken = (tokenNum: number) => {
    setActiveToken(tokenNum);
    setQueue((prev) =>
      prev.map((item) => {
        if (item.token === tokenNum) return { ...item, status: 'IN_CABIN' };
        if (item.status === 'IN_CABIN') return { ...item, status: 'COMPLETED' };
        return item;
      })
    );
    setStatusMessage(`Token #${tokenNum} called into Cabin 204. Chime broadcasted to lobby display!`);
    setTimeout(() => setStatusMessage(''), 4500);
  };

  const handleMarkMissed = (tokenNum: number) => {
    setQueue((prev) =>
      prev.map((item) => (item.token === tokenNum ? { ...item, status: 'MISSED' } : item))
    );
    setStatusMessage(`Token #${tokenNum} marked as Absent/Missed. Placed in re-triage buffer.`);
    setTimeout(() => setStatusMessage(''), 4500);
  };

  const handleCompleteActive = () => {
    setQueue((prev) =>
      prev.map((item) => (item.token === activeToken ? { ...item, status: 'COMPLETED' } : item))
    );
    // Find next waiting
    const nextWaiting = queue.find((item) => item.status === 'WAITING');
    if (nextWaiting) {
      handleCallToken(nextWaiting.token);
    } else {
      setStatusMessage('Consultation marked completed. All waiting patients served!');
      setTimeout(() => setStatusMessage(''), 4500);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
            <Layers className="h-6 w-6 text-cyan-400" />
            Live OPD Patient Queue Console
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time consultation progression, lobby audio-visual chime dispatch, and attendance logging.
          </p>
        </div>

        <button
          onClick={handleCompleteActive}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-navy-950 font-extrabold text-xs shadow-glow-emerald transition hover:from-emerald-400 hover:to-teal-300"
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>Complete Current & Advance</span>
        </button>
      </div>

      {statusMessage && (
        <div className="p-4 rounded-xl bg-cyan-950/40 border border-cyan-500/40 text-cyan-300 text-xs font-bold flex items-center gap-2 animate-fade-in shadow-glow-cyan">
          <Volume2 className="h-5 w-5 text-cyan-400 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Queue Table */}
      <div className="rounded-2xl bg-navy-900 border border-navy-700 overflow-hidden shadow-xl">
        <div className="p-4 sm:p-5 border-b border-navy-700 flex items-center justify-between">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Users className="h-4 w-4 text-cyan-400" />
            Active Queue Roster (Cardiology Cabin 204)
          </h2>
          <span className="text-xs font-mono text-cyan-300 bg-cyan-950/60 border border-cyan-800 px-2.5 py-0.5 rounded">
            Serving Now: #{activeToken}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-navy-950/70 text-[11px] font-extrabold uppercase text-slate-400 border-b border-navy-700">
              <tr>
                <th className="py-3 px-4">Token #</th>
                <th className="py-3 px-4">Patient Demographics</th>
                <th className="py-3 px-4">Slot Time</th>
                <th className="py-3 px-4">Complaint / Type</th>
                <th className="py-3 px-4">EHR Consent</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Queue Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800">
              {queue.map((item) => (
                <tr
                  key={item.id}
                  className={`transition ${
                    item.status === 'IN_CABIN'
                      ? 'bg-cyan-950/20 hover:bg-cyan-950/30 font-semibold'
                      : 'hover:bg-navy-800/40'
                  }`}
                >
                  <td className="py-3.5 px-4 font-mono font-black text-sm">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-lg ${
                        item.status === 'IN_CABIN'
                          ? 'bg-cyan-500 text-navy-950 shadow-glow-cyan'
                          : 'bg-navy-950 text-slate-300 border border-navy-800'
                      }`}
                    >
                      #{item.token}
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="font-bold text-white">{item.patientName}</div>
                    <div className="text-[11px] text-slate-400">
                      {item.gender}, {item.age} yrs
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-slate-300 font-mono">{item.time}</td>

                  <td className="py-3.5 px-4">
                    <div className="text-slate-200">{item.type}</div>
                    <div className="text-[10px] text-slate-400 truncate max-w-xs italic">
                      "{item.chiefComplaint}"
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    {item.hasConsent ? (
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-bold">
                        <ShieldCheck className="h-3.5 w-3.5" /> Granted
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-500">None</span>
                    )}
                  </td>

                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                        item.status === 'IN_CABIN'
                          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30 animate-pulse'
                          : item.status === 'COMPLETED'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : item.status === 'MISSED'
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {item.status.replace(/_/g, ' ')}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {item.status === 'WAITING' && (
                        <>
                          <button
                            onClick={() => handleCallToken(item.token)}
                            className="px-2.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-extrabold text-[11px] transition shadow-glow-cyan"
                          >
                            Call Cabin
                          </button>
                          <button
                            onClick={() => handleMarkMissed(item.token)}
                            className="px-2.5 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-750 text-rose-400 text-[11px] font-bold transition"
                          >
                            Missed
                          </button>
                        </>
                      )}
                      {item.status === 'IN_CABIN' && (
                        <button
                          onClick={handleCompleteActive}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-extrabold text-[11px] transition shadow-glow-emerald"
                        >
                          Complete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
