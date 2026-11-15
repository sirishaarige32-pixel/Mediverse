import React, { useState } from 'react';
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
  ClipboardList
} from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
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

export const DoctorDashboard: React.FC = () => {
  const [activeQueueToken, setActiveQueueToken] = useState<number>(12);
  const [inConsultation, setInConsultation] = useState<boolean>(true);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [isConsentModalOpen, setIsConsentModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<PatientQueueItem | null>(null);
  const [leaveSubmitted, setLeaveSubmitted] = useState(false);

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
    {
      id: 'apt-5',
      token: 15,
      patientName: 'Lakshmi Varma',
      age: 54,
      gender: 'F',
      time: '05:00 PM',
      type: 'Echo Report Discussion',
      status: 'WAITING',
      hasConsent: true,
      chiefComplaint: 'Review 2D-Echo findings from yesterday.',
    },
  ]);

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

  const handleCompleteCurrent = () => {
    setInConsultation(false);
    setAppointments((prev) =>
      prev.map((apt) =>
        apt.token === activeQueueToken ? { ...apt, status: 'COMPLETED' } : apt
      )
    );
  };

  const handleRequestLeave = (e: React.FormEvent) => {
    e.preventDefault();
    setLeaveSubmitted(true);
    setTimeout(() => {
      setLeaveSubmitted(false);
      setIsLeaveModalOpen(false);
    }, 2000);
  };

  const currentPatient = appointments.find((a) => a.token === activeQueueToken);

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-navy-900 border border-navy-700 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">Doctor Clinical Workspace</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5" />
              KMC-99482 Verified
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Dr. Ramesh Kumar · Department of Cardiology · Apollo Speciality Hospital (Room 204)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setIsLeaveModalOpen(true)}>
            <Calendar className="h-4 w-4 mr-1.5 text-cyanAccent-400" />
            <span>Request Leave / Reschedule</span>
          </Button>
        </div>
      </div>

      {/* 2. Live Queue Caller Controller */}
      <div className="rounded-3xl border border-cyan-500/40 bg-gradient-to-r from-navy-900 via-navy-850 to-navy-950 p-6 shadow-2xl space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Patient in Cabin</span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                inConsultation ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
              }`}>
                {inConsultation ? 'Consultation In Progress' : 'Ready to Call Next'}
              </span>
            </div>

            <div className="flex items-baseline gap-4 pt-1">
              <span className="text-4xl sm:text-5xl font-mono font-black text-cyanAccent-400">
                Token #{String(activeQueueToken).padStart(2, '0')}
              </span>
              {currentPatient && (
                <div className="text-sm">
                  <p className="font-bold text-white text-base">{currentPatient.patientName}</p>
                  <p className="text-xs text-slate-400">
                    {currentPatient.age} yrs ({currentPatient.gender}) · {currentPatient.type}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Caller Actions */}
          <div className="flex items-center gap-3 w-full sm:w-auto">
            {inConsultation ? (
              <button
                onClick={handleCompleteCurrent}
                className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-navy-800 hover:bg-navy-700 text-white font-bold text-xs border border-navy-700 transition flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <span>Finish Consultation</span>
              </button>
            ) : null}

            <button
              onClick={handleCallNext}
              className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-cyanAccent-500 to-brand-500 hover:opacity-90 text-navy-950 font-extrabold text-xs shadow-lg shadow-cyan-500/25 transition flex items-center justify-center gap-2"
            >
              <Play className="h-4 w-4" />
              <span>Call Next Token (#{activeQueueToken + 1})</span>
            </button>
          </div>
        </div>

        {/* Current Patient Quick Clinical Snapshot */}
        {currentPatient && (
          <div className="p-4 rounded-2xl bg-navy-950/70 border border-navy-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <span className="text-slate-400 font-semibold">Chief Complaint:</span>
              <p className="text-white font-medium">{currentPatient.chiefComplaint}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {currentPatient.hasConsent ? (
                <button
                  onClick={() => {
                    setSelectedPatient(currentPatient);
                    setIsConsentModalOpen(true);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-brand-500/10 hover:bg-brand-500/20 text-brand-300 border border-brand-500/30 text-xs font-bold transition flex items-center gap-1.5"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Inspect EHR Records (Consent Active)</span>
                </button>
              ) : (
                <div className="px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5" />
                  <span>No Active Consent · Ask Patient for OTP</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 3. Daily Consultation Roster Table */}
      <div className="rounded-2xl border border-navy-700 bg-navy-900/90 p-5 space-y-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-white">Daily OPD Consultation Roster</h2>
            <span className="text-xs text-slate-400">(Today, 15 Nov 2026)</span>
          </div>
          <span className="text-xs text-cyanAccent-400 font-mono font-bold">
            {appointments.filter((a) => a.status === 'COMPLETED').length} / {appointments.length} Consulted
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-navy-700 text-slate-400">
                <th className="py-2.5 px-3">TOKEN</th>
                <th className="py-2.5 px-3">PATIENT NAME</th>
                <th className="py-2.5 px-3">AGE / GENDER</th>
                <th className="py-2.5 px-3">SCHEDULED TIME</th>
                <th className="py-2.5 px-3">CONSULTATION TYPE</th>
                <th className="py-2.5 px-3">DATA CONSENT</th>
                <th className="py-2.5 px-3">STATUS</th>
                <th className="py-2.5 px-3 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800">
              {appointments.map((apt) => (
                <tr
                  key={apt.id}
                  className={`hover:bg-navy-800/50 transition ${
                    apt.token === activeQueueToken ? 'bg-cyanAccent-500/10 font-medium' : ''
                  }`}
                >
                  <td className="py-3 px-3 font-mono font-bold text-amber-400">#{apt.token}</td>
                  <td className="py-3 px-3 font-bold text-white">{apt.patientName}</td>
                  <td className="py-3 px-3 text-slate-300">{apt.age} yrs / {apt.gender}</td>
                  <td className="py-3 px-3 text-slate-300">{apt.time}</td>
                  <td className="py-3 px-3 text-slate-300">{apt.type}</td>
                  <td className="py-3 px-3">
                    {apt.hasConsent ? (
                      <span className="text-emerald-400 flex items-center gap-1 font-semibold">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Active
                      </span>
                    ) : (
                      <span className="text-slate-500 flex items-center gap-1">
                        <Lock className="h-3.5 w-3.5" />
                        Locked
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        apt.status === 'IN_CABIN'
                          ? 'bg-cyanAccent-500/20 text-cyanAccent-300 border border-cyanAccent-500/30'
                          : apt.status === 'COMPLETED'
                          ? 'bg-slate-800 text-slate-400'
                          : 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {apt.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => {
                        setSelectedPatient(apt);
                        setIsConsentModalOpen(true);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 text-slate-300 hover:text-white transition text-[11px]"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Leave Request Safeguard Modal */}
      <Modal
        isOpen={isLeaveModalOpen}
        onClose={() => setIsLeaveModalOpen(false)}
        title="Doctor Schedule Change & Leave Safeguard"
        size="md"
      >
        <form onSubmit={handleRequestLeave} className="space-y-4">
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs space-y-1">
            <div className="flex items-center gap-1.5 font-bold">
              <AlertTriangle className="h-4 w-4" />
              <span>Automated Patient Rescheduling Safeguard</span>
            </div>
            <p className="text-[11px] text-amber-200/90 leading-relaxed">
              In accordance with MediVerse hospital policy, taking leave will automatically transition all scheduled patient bookings into <strong className="text-white">NEEDS_RESCHEDULING</strong> status without deleting their records. Patients receive priority queue re-assignment.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Leave Date</label>
            <input
              type="date"
              required
              defaultValue="2026-11-18"
              className="w-full px-3 py-2 rounded-xl bg-navy-800 border border-navy-700 text-white text-xs focus:outline-none focus:border-cyanAccent-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Clinical Reason</label>
            <textarea
              required
              rows={3}
              placeholder="e.g. Medical emergency conference or surgical call"
              defaultValue="Attending All-India Cardiology Summit 2026"
              className="w-full px-3 py-2 rounded-xl bg-navy-800 border border-navy-700 text-white text-xs focus:outline-none focus:border-cyanAccent-400"
            />
          </div>

          {leaveSubmitted ? (
            <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              <span>Leave request submitted. Hospital Admin notified. 8 affected patients marked for safe rescheduling.</span>
            </div>
          ) : (
            <div className="flex justify-end gap-2 pt-2 border-t border-navy-700">
              <Button variant="ghost" size="sm" type="button" onClick={() => setIsLeaveModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit">
                Submit Leave Notice
              </Button>
            </div>
          )}
        </form>
      </Modal>

      {/* Patient Record Inspection Modal */}
      {selectedPatient && (
        <Modal
          isOpen={isConsentModalOpen}
          onClose={() => setIsConsentModalOpen(false)}
          title={`Clinical Records - ${selectedPatient.patientName}`}
          size="lg"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-xl bg-navy-800 border border-navy-700 text-xs">
              <div>
                <p className="font-bold text-white">{selectedPatient.patientName} (Token #{selectedPatient.token})</p>
                <p className="text-slate-400">{selectedPatient.age} yrs / {selectedPatient.gender} · {selectedPatient.type}</p>
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                selectedPatient.hasConsent ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'
              }`}>
                {selectedPatient.hasConsent ? 'Authorized Read Access' : 'Consent Needed'}
              </span>
            </div>

            {selectedPatient.hasConsent ? (
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-navy-850 border border-navy-700 space-y-2">
                  <span className="text-xs font-bold text-cyanAccent-400 flex items-center gap-1.5">
                    <FileText className="h-4 w-4" />
                    <span>Latest Diagnostic ECG (12-Lead)</span>
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Normal sinus rhythm. Heart rate 72 bpm. PR interval 160ms. QRS duration 88ms. No ST-segment elevation or depression observed. QT interval normal.
                  </p>
                  <span className="text-[10px] text-slate-400 block pt-1">
                    Conducted at Apollo Diagnostics Lab · 14 Nov 2026, 09:30 AM
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-navy-850 border border-navy-700 space-y-2">
                  <span className="text-xs font-bold text-brand-400 flex items-center gap-1.5">
                    <Activity className="h-4 w-4" />
                    <span>Lipid Panel & Biomarkers</span>
                  </span>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="p-2 rounded bg-navy-800">
                      <span className="text-slate-400">Total Chol</span>
                      <p className="font-bold text-white">182 mg/dL</p>
                    </div>
                    <div className="p-2 rounded bg-navy-800">
                      <span className="text-slate-400">LDL Chol</span>
                      <p className="font-bold text-amber-400">114 mg/dL</p>
                    </div>
                    <div className="p-2 rounded bg-navy-800">
                      <span className="text-slate-400">HDL Chol</span>
                      <p className="font-bold text-emerald-400">46 mg/dL</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center space-y-2">
                <Lock className="h-10 w-10 text-slate-500 mx-auto" />
                <p className="text-sm font-bold text-white">Patient Record Access Locked</p>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  The patient has not granted electronic consent for this session. Ask the patient to approve the access request in their MediVerse AI portal.
                </p>
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-navy-700">
              <Button variant="ghost" size="sm" onClick={() => setIsConsentModalOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
