import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Users,
  Clock,
  CheckCircle2,
  AlertCircle,
  Play,
  UserCheck,
  ShieldCheck,
  FileText,
  ChevronRight,
  Sparkles,
  PhoneCall,
  Activity,
  PlusCircle,
  Lock,
  Eye,
  AlertTriangle,
  ClipboardList,
  FlaskConical
} from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { Badge } from '../../components/ui/Badge.js';
import { Modal } from '../../components/ui/Modal.js';

interface PatientQueueItem {
  id: string;
  token: number;
  patientName: string;
  age: number;
  gender: string;
  time: string;
  type: string;
  status: 'IN_CABIN' | 'WAITING' | 'COMPLETED' | 'BUFFER';
  hasConsent: boolean;
  chiefComplaint: string;
}

export const DoctorOverview: React.FC = () => {
  const [activeQueueToken, setActiveQueueToken] = useState<number>(12);
  const [inConsultation, setInConsultation] = useState<boolean>(true);
  const [selectedPatient, setSelectedPatient] = useState<PatientQueueItem | null>(null);
  const [isConsentModalOpen, setIsConsentModalOpen] = useState(false);

  const [appointments, setAppointments] = useState<PatientQueueItem[]>([
    {
      id: 'apt-1',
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
      id: 'apt-2',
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
      id: 'apt-3',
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
      id: 'apt-4',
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
  ]);

  const currentPatient = appointments.find((a) => a.token === activeQueueToken);

  const handleCallNext = () => {
    const nextToken = activeQueueToken + 1;
    setActiveQueueToken(nextToken);
    setInConsultation(true);
    setAppointments((prev) =>
      prev.map((apt) => {
        if (apt.token === activeQueueToken) return { ...apt, status: 'COMPLETED' };
        if (apt.token === nextToken) return { ...apt, status: 'IN_CABIN' };
        return apt;
      })
    );
  };

  return (
    <div className="space-y-6">
      {/* 1. Doctor Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-navy-900 border border-navy-700 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">Dr. Srinivas Rao, MD, DM</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified Cardiologist
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Apollo Speciality Hospital • Cardiology OPD, Cabin 204 • Reg: NMC-AP-489201
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Link
            to="/doctor/lab-orders"
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-800 hover:bg-navy-750 text-cyan-300 border border-cyan-500/30 text-xs font-bold transition"
          >
            <FlaskConical className="h-4 w-4" />
            <span>Lab Orders</span>
          </Link>
          <Link
            to="/doctor/queue"
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-brand-500 to-cyan-500 text-navy-950 text-xs font-extrabold shadow-glow-cyan transition"
          >
            <Users className="h-4 w-4 stroke-[2.5]" />
            <span>Open Queue Manager</span>
          </Link>
        </div>
      </div>

      {/* 2. Today's Summary Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 bg-navy-900 border-navy-700">
          <span className="text-xs text-slate-400 font-medium">Today's Appointments</span>
          <div className="text-2xl font-black text-white mt-1">18</div>
          <span className="text-[11px] text-cyan-400 mt-1 block">14 Online • 4 Walk-in</span>
        </Card>

        <Card className="p-4 bg-navy-900 border-navy-700">
          <span className="text-xs text-slate-400 font-medium">Currently Serving</span>
          <div className="text-2xl font-black text-brand-400 mt-1">Token #{activeQueueToken}</div>
          <span className="text-[11px] text-slate-400 mt-1 block">Cabin 204 active</span>
        </Card>

        <Card className="p-4 bg-navy-900 border-navy-700">
          <span className="text-xs text-slate-400 font-medium">Waiting in Lobby</span>
          <div className="text-2xl font-black text-amber-400 mt-1">6</div>
          <span className="text-[11px] text-slate-400 mt-1 block">Avg wait: 14 mins</span>
        </Card>

        <Card className="p-4 bg-navy-900 border-navy-700">
          <span className="text-xs text-slate-400 font-medium">Completed Today</span>
          <div className="text-2xl font-black text-emerald-400 mt-1">11</div>
          <span className="text-[11px] text-emerald-400 mt-1 block">99% on-schedule</span>
        </Card>
      </div>

      {/* 3. In-Cabin Active Patient Console */}
      {currentPatient ? (
        <Card className="p-5 sm:p-6 bg-gradient-to-r from-navy-900 via-navy-850 to-navy-900 border-cyan-500/30 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-navy-700 gap-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300 font-black text-lg">
                #{currentPatient.token}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-white">{currentPatient.patientName}</h3>
                  <Badge variant="active" size="sm">IN CABIN</Badge>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {currentPatient.gender}, {currentPatient.age} yrs • Slot: {currentPatient.time} • {currentPatient.type}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/doctor/records"
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-navy-800 hover:bg-navy-750 text-slate-200 text-xs font-bold border border-navy-700 transition"
              >
                <Eye className="h-4 w-4 text-cyan-400" />
                <span>View Full EHR Records</span>
              </Link>
              <button
                onClick={handleCallNext}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-navy-950 text-xs font-extrabold hover:from-emerald-400 hover:to-teal-300 shadow-glow-emerald transition"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Complete & Call Next</span>
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-navy-950 border border-navy-800">
              <span className="text-slate-400 font-bold block mb-1">Chief Clinical Complaint:</span>
              <p className="text-slate-200 italic">"{currentPatient.chiefComplaint}"</p>
            </div>

            <div className="p-3.5 rounded-xl bg-navy-950 border border-navy-800 flex items-center justify-between">
              <div>
                <span className="text-slate-400 font-bold block">Patient Consent Verification:</span>
                <span className="text-[11px] text-emerald-400 font-bold flex items-center gap-1 mt-0.5">
                  <ShieldCheck className="h-3.5 w-3.5" /> Active Patient Consent (Token Granted)
                </span>
              </div>
              <Link
                to="/doctor/lab-orders"
                className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-navy-950 font-bold text-[11px] transition"
              >
                Order Lab Test
              </Link>
            </div>
          </div>
        </Card>
      ) : null}

      {/* 4. Mini Queue List Preview */}
      <div className="rounded-2xl bg-navy-900 border border-navy-700 overflow-hidden shadow-xl">
        <div className="p-4 sm:p-5 border-b border-navy-700 flex items-center justify-between">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Users className="h-4 w-4 text-cyan-400" />
            Today's Patient Queue Snapshot
          </h2>
          <Link to="/doctor/queue" className="text-xs font-bold text-cyan-400 hover:underline">
            Manage Live Queue →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-navy-950/70 text-[11px] font-extrabold uppercase text-slate-400 border-b border-navy-700">
              <tr>
                <th className="py-3 px-4">Token</th>
                <th className="py-3 px-4">Patient Name</th>
                <th className="py-3 px-4">Scheduled Slot</th>
                <th className="py-3 px-4">Consultation Type</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800">
              {appointments.map((apt) => (
                <tr key={apt.id} className="hover:bg-navy-800/40 transition">
                  <td className="py-3 px-4 font-mono font-bold text-cyan-300">#{apt.token}</td>
                  <td className="py-3 px-4 font-bold text-white">{apt.patientName}</td>
                  <td className="py-3 px-4 text-slate-400">{apt.time}</td>
                  <td className="py-3 px-4 text-slate-300">{apt.type}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                        apt.status === 'IN_CABIN'
                          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
                          : apt.status === 'COMPLETED'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {apt.status}
                    </span>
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
