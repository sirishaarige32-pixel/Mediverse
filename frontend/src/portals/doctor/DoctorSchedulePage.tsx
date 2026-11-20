import React, { useState } from 'react';
import {
  Clock,
  Calendar,
  Plus,
  Trash2,
  CheckCircle2,
  PauseCircle,
  PlayCircle,
  Sparkles,
  Building2
} from 'lucide-react';
import { DoctorSchedule } from '../../types/index.js';

const MOCK_SCHEDULES: DoctorSchedule[] = [
  {
    id: 'sch-1',
    doctorHospitalId: 'dh-1',
    dayOfWeek: 1,
    dayName: 'Monday',
    shiftStart: '09:00 AM',
    shiftEnd: '01:00 PM',
    slotDurationMinutes: 15,
    maxPatientsPerSlot: 1,
    isPaused: false,
    roomNumber: 'Cabin 204'
  },
  {
    id: 'sch-2',
    doctorHospitalId: 'dh-1',
    dayOfWeek: 2,
    dayName: 'Tuesday',
    shiftStart: '09:00 AM',
    shiftEnd: '01:00 PM',
    slotDurationMinutes: 15,
    maxPatientsPerSlot: 1,
    isPaused: false,
    roomNumber: 'Cabin 204'
  },
  {
    id: 'sch-3',
    doctorHospitalId: 'dh-1',
    dayOfWeek: 3,
    dayName: 'Wednesday',
    shiftStart: '09:00 AM',
    shiftEnd: '01:00 PM',
    slotDurationMinutes: 15,
    maxPatientsPerSlot: 1,
    isPaused: false,
    roomNumber: 'Cabin 204'
  },
  {
    id: 'sch-4',
    doctorHospitalId: 'dh-1',
    dayOfWeek: 4,
    dayName: 'Thursday',
    shiftStart: '09:00 AM',
    shiftEnd: '01:00 PM',
    slotDurationMinutes: 15,
    maxPatientsPerSlot: 1,
    isPaused: false,
    roomNumber: 'Cabin 204'
  },
  {
    id: 'sch-5',
    doctorHospitalId: 'dh-1',
    dayOfWeek: 5,
    dayName: 'Friday',
    shiftStart: '09:00 AM',
    shiftEnd: '01:00 PM',
    slotDurationMinutes: 15,
    maxPatientsPerSlot: 1,
    isPaused: false,
    roomNumber: 'Cabin 204'
  },
  {
    id: 'sch-6',
    doctorHospitalId: 'dh-1',
    dayOfWeek: 6,
    dayName: 'Saturday',
    shiftStart: '10:00 AM',
    shiftEnd: '02:00 PM',
    slotDurationMinutes: 20,
    maxPatientsPerSlot: 1,
    isPaused: true,
    roomNumber: 'Cabin 204'
  }
];

export const DoctorSchedulePage: React.FC = () => {
  const [schedules, setSchedules] = useState<DoctorSchedule[]>(MOCK_SCHEDULES);
  const [saveBanner, setSaveBanner] = useState('');

  const togglePause = (id: string) => {
    setSchedules((prev) =>
      prev.map((sch) => {
        if (sch.id === id) {
          const nextState = !sch.isPaused;
          setSaveBanner(`${sch.dayName} shift ${nextState ? 'paused' : 'resumed'} successfully.`);
          setTimeout(() => setSaveBanner(''), 4000);
          return { ...sch, isPaused: nextState };
        }
        return sch;
      })
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
            <Clock className="h-6 w-6 text-cyan-400" />
            My OPD Schedule & Consultation Shifts
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Weekly consultation hours, slot duration, and temporary OPD pause controls.
          </p>
        </div>

        <button
          onClick={() => {
            setSaveBanner('Schedule template synchronized with hospital booking engine.');
            setTimeout(() => setSaveBanner(''), 4000);
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 text-navy-950 font-extrabold text-xs shadow-glow-cyan transition hover:from-cyan-400 hover:to-emerald-300"
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>Save Weekly Roster</span>
        </button>
      </div>

      {saveBanner && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fade-in shadow-glow-emerald">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <span>{saveBanner}</span>
        </div>
      )}

      {/* Shifts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {schedules.map((sch) => (
          <div
            key={sch.id}
            className={`rounded-2xl border p-5 space-y-4 transition shadow-xl ${
              sch.isPaused
                ? 'bg-navy-950 border-navy-800 opacity-75'
                : 'bg-navy-900 border-navy-700 hover:border-cyan-500/40'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">{sch.dayName}</h3>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                  sch.isPaused
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                }`}
              >
                {sch.isPaused ? 'PAUSED' : 'ACTIVE'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-navy-950 border border-navy-800 space-y-2 text-xs">
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-500">Shift Timings:</span>
                <span className="font-bold text-white">{sch.shiftStart} - {sch.shiftEnd}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-500">Slot Duration:</span>
                <span className="font-mono text-cyan-300">{sch.slotDurationMinutes} mins</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-500">Cabin / Room:</span>
                <span className="font-semibold text-slate-200">{sch.roomNumber}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-navy-800 flex items-center justify-between">
              <button
                type="button"
                onClick={() => togglePause(sch.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  sch.isPaused
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30'
                }`}
              >
                {sch.isPaused ? (
                  <>
                    <PlayCircle className="h-3.5 w-3.5" />
                    <span>Resume Shift</span>
                  </>
                ) : (
                  <>
                    <PauseCircle className="h-3.5 w-3.5" />
                    <span>Pause Shift</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
