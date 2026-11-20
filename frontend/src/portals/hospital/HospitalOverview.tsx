import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Bed,
  Users,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Plus,
  ShieldCheck,
  Printer,
  Layers,
  ArrowRight,
  Clock,
  Sparkles,
  Ticket,
  Receipt,
  HeartPulse,
  FlaskConical
} from 'lucide-react';
import { Card } from '../../components/ui/Card.js';

export const HospitalOverview: React.FC = () => {
  const [generalBedsAvailable, setGeneralBedsAvailable] = useState(42);
  const totalGeneralBeds = 240;
  const [icuBedsAvailable, setIcuBedsAvailable] = useState(7);
  const totalIcuBeds = 50;

  const [pendingLeaves, setPendingLeaves] = useState([
    {
      id: 'leave-1',
      doctorName: 'Dr. Ramesh Kumar',
      specialty: 'Cardiology',
      date: '2026-11-25',
      reason: 'Attending All-India Cardiology Summit 2026',
      affectedAppointments: 8,
      status: 'PENDING',
    },
    {
      id: 'leave-2',
      doctorName: 'Dr. Priya Sharma',
      specialty: 'Pediatrics',
      date: '2026-11-28',
      reason: 'Personal Family Leave',
      affectedAppointments: 3,
      status: 'PENDING',
    },
  ]);

  const [rescheduleNotice, setRescheduleNotice] = useState<string | null>(null);

  const handleApproveLeave = (id: string, docName: string, count: number) => {
    setPendingLeaves((prev) => prev.filter((l) => l.id !== id));
    setRescheduleNotice(
      `Leave approved for ${docName}. In accordance with MediVerse safeguards, ${count} patient appointments were automatically flagged as NEEDS_RESCHEDULING without data loss. Priority rebooking SMS dispatched.`
    );
    setTimeout(() => setRescheduleNotice(null), 6000);
  };

  const handleRejectLeave = (id: string) => {
    setPendingLeaves((prev) => prev.filter((l) => l.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* 1. Hospital Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-navy-900 border border-navy-700 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">
              Apollo Speciality Hospital, Hyderabad
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5" />
              Accredited Facility
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Reg: CEA-TS-2024-8891 • 290 Bed Multi-Speciality Center • Jubilee Hills, Hyderabad
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Link
            to="/hospital/tokens"
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-500 to-cyan-500 text-navy-950 font-extrabold text-xs shadow-glow-cyan transition"
          >
            <Ticket className="h-4 w-4" />
            <span>Walk-In Dispenser</span>
          </Link>
          <Link
            to="/hospital/lab"
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-750 text-cyan-300 border border-cyan-500/30 font-bold text-xs transition"
          >
            <FlaskConical className="h-4 w-4" />
            <span>Diagnostic Lab</span>
          </Link>
        </div>
      </div>

      {rescheduleNotice && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fade-in shadow-glow-emerald">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <span>{rescheduleNotice}</span>
        </div>
      )}

      {/* 2. Real-Time Emergency Bed Tracker */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="p-5 bg-navy-900 border-navy-700 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                <Bed className="h-5 w-5" />
              </div>
              <div>
                <span className="text-xs text-slate-400 font-medium">General Ward Beds</span>
                <div className="text-xl font-black text-white">
                  {generalBedsAvailable}{' '}
                  <span className="text-xs font-normal text-slate-400">/ {totalGeneralBeds} Available</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setGeneralBedsAvailable(Math.max(0, generalBedsAvailable - 1))}
                className="h-8 w-8 rounded-lg bg-navy-800 hover:bg-navy-750 border border-navy-700 text-white font-bold flex items-center justify-center transition"
              >
                -
              </button>
              <button
                onClick={() => setGeneralBedsAvailable(Math.min(totalGeneralBeds, generalBedsAvailable + 1))}
                className="h-8 w-8 rounded-lg bg-navy-800 hover:bg-navy-750 border border-navy-700 text-white font-bold flex items-center justify-center transition"
              >
                +
              </button>
            </div>
          </div>

          <div className="w-full bg-navy-950 rounded-full h-2 overflow-hidden border border-navy-800">
            <div
              className="bg-cyan-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(generalBedsAvailable / totalGeneralBeds) * 100}%` }}
            ></div>
          </div>
        </Card>

        <Card className="p-5 bg-navy-900 border-navy-700 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                <HeartPulse className="h-5 w-5" />
              </div>
              <div>
                <span className="text-xs text-slate-400 font-medium">Critical Care / ICU Beds</span>
                <div className="text-xl font-black text-white">
                  {icuBedsAvailable}{' '}
                  <span className="text-xs font-normal text-slate-400">/ {totalIcuBeds} Available</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setIcuBedsAvailable(Math.max(0, icuBedsAvailable - 1))}
                className="h-8 w-8 rounded-lg bg-navy-800 hover:bg-navy-750 border border-navy-700 text-white font-bold flex items-center justify-center transition"
              >
                -
              </button>
              <button
                onClick={() => setIcuBedsAvailable(Math.min(totalIcuBeds, icuBedsAvailable + 1))}
                className="h-8 w-8 rounded-lg bg-navy-800 hover:bg-navy-750 border border-navy-700 text-white font-bold flex items-center justify-center transition"
              >
                +
              </button>
            </div>
          </div>

          <div className="w-full bg-navy-950 rounded-full h-2 overflow-hidden border border-navy-800">
            <div
              className="bg-rose-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(icuBedsAvailable / totalIcuBeds) * 100}%` }}
            ></div>
          </div>
        </Card>
      </div>

      {/* 3. Leave Approval Workflows */}
      <div className="rounded-2xl bg-navy-900 border border-navy-700 p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Calendar className="h-4 w-4 text-cyan-400" />
            Staff Doctor Leave Approvals ({pendingLeaves.length} Pending)
          </h2>
          <span className="text-xs text-slate-400">Automatic patient rescheduling safeguard</span>
        </div>

        {pendingLeaves.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs">
            No pending leave requests from staff doctors.
          </div>
        ) : (
          <div className="space-y-3">
            {pendingLeaves.map((leave) => (
              <div
                key={leave.id}
                className="p-4 rounded-xl bg-navy-950 border border-navy-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{leave.doctorName}</span>
                    <span className="text-cyan-400">({leave.specialty})</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-navy-900 text-slate-300 border border-navy-700">
                      {leave.date}
                    </span>
                  </div>
                  <p className="text-slate-400 text-[11px] mt-1">{leave.reason}</p>
                  <div className="text-rose-400 text-[11px] font-semibold mt-1 flex items-center gap-1">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>Affects {leave.affectedAppointments} booked patient appointments</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleRejectLeave(leave.id)}
                    className="px-3 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-750 text-rose-400 font-bold transition"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => handleApproveLeave(leave.id, leave.doctorName, leave.affectedAppointments)}
                    className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-navy-950 font-extrabold shadow-glow-cyan transition"
                  >
                    Approve & Reschedule Safeguard
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
