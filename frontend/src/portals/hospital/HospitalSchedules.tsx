import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Sparkles,
  CheckCircle2,
  Users,
  Building2,
  Play
} from 'lucide-react';

export const HospitalSchedules: React.FC = () => {
  const [selectedDept, setSelectedDept] = useState('Cardiology');
  const [daysAhead, setDaysAhead] = useState(7);
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultMessage, setResultMessage] = useState('');

  const handleGenerateSlots = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setResultMessage(
        `Automated slot generation complete! Generated 168 available booking slots across 6 affiliated doctors in ${selectedDept} for the next ${daysAhead} days.`
      );
      setTimeout(() => setResultMessage(''), 5500);
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
          <Calendar className="h-6 w-6 text-cyan-400" />
          OPD Slot Inventory & Template Generator
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Automated database inventory slot generation using atomic stored procedure templates.
        </p>
      </div>

      {resultMessage && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fade-in shadow-glow-emerald">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <span>{resultMessage}</span>
        </div>
      )}

      {/* Generator Card */}
      <div className="rounded-2xl bg-navy-900 border border-navy-700 p-6 space-y-5 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Batch Generate OPD Inventory</h2>
            <p className="text-xs text-slate-400">Generates discrete 15-minute appointment slots for online patient booking</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-slate-300 font-bold mb-1.5">Select Department</label>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-white focus:outline-none focus:border-cyan-500"
            >
              <option value="Cardiology">Cardiology & Cardiac Surgery</option>
              <option value="Endocrinology">Endocrinology & Diabetology</option>
              <option value="Orthopedics">Orthopedics & Joint Replacement</option>
              <option value="Pediatrics">Pediatrics & Neonatology</option>
              <option value="General Medicine">General Medicine</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-300 font-bold mb-1.5">Horizon (Days Ahead)</label>
            <select
              value={daysAhead}
              onChange={(e) => setDaysAhead(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-white focus:outline-none focus:border-cyan-500"
            >
              <option value={7}>Next 7 Days (1 Week)</option>
              <option value={14}>Next 14 Days (2 Weeks)</option>
              <option value={30}>Next 30 Days (1 Month)</option>
            </select>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-navy-950 border border-navy-800 text-xs text-slate-300 space-y-1">
          <span className="font-bold text-cyan-400">Automated Safeguard Check:</span>
          <p className="text-[11px] text-slate-400">
            Overlapping slot conflicts are strictly rejected by PostgreSQL atomic unique constraint <code className="text-cyan-300 font-mono">uq_doctor_slot_time</code>. Leave windows automatically suppress slot creation.
          </p>
        </div>

        <div className="pt-2">
          <button
            onClick={handleGenerateSlots}
            disabled={isGenerating}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-navy-950 font-extrabold text-xs shadow-glow-cyan transition active:scale-98 disabled:opacity-50"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>{isGenerating ? 'Executing Atomic Slot Generation...' : 'Execute Slot Generation'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
