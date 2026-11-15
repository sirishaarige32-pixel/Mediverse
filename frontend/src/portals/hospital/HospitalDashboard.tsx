import React, { useState } from 'react';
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
  Ticket
} from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { Modal } from '../../components/ui/Modal.js';

export const HospitalDashboard: React.FC = () => {
  const [generalBedsAvailable, setGeneralBedsAvailable] = useState(42);
  const totalGeneralBeds = 240;
  const [icuBedsAvailable, setIcuBedsAvailable] = useState(7);
  const totalIcuBeds = 50;

  const [isDispenserModalOpen, setIsDispenserModalOpen] = useState(false);
  const [walkinPatientName, setWalkinPatientName] = useState('');
  const [walkinDepartment, setWalkinDepartment] = useState('General Medicine');
  const [dispensedReceipt, setDispensedReceipt] = useState<{
    token: number;
    patientName: string;
    department: string;
    time: string;
  } | null>(null);

  const [pendingLeaves, setPendingLeaves] = useState([
    {
      id: 'leave-1',
      doctorName: 'Dr. Ramesh Kumar',
      specialty: 'Cardiology',
      date: '2026-11-18',
      reason: 'Attending All-India Cardiology Summit 2026',
      affectedAppointments: 8,
      status: 'PENDING',
    },
    {
      id: 'leave-2',
      doctorName: 'Dr. Priya Sharma',
      specialty: 'Pediatrics',
      date: '2026-11-22',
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

  const handleDispenseWalkIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkinPatientName) return;

    const tokenNum = Math.floor(25 + Math.random() * 20);
    setDispensedReceipt({
      token: tokenNum,
      patientName: walkinPatientName,
      department: walkinDepartment,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });

    setWalkinPatientName('');
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* 1. Hospital Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-navy-900 border border-navy-700 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">Hospital Operational Console</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5" />
              Accredited Facility
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Apollo Speciality Hospital & Heart Institute · Registration: <strong className="text-slate-300 font-mono">KA-MED-4421</strong>
          </p>
        </div>

        <button
          onClick={() => setIsDispenserModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyanAccent-500 to-brand-500 hover:opacity-95 text-navy-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Dispense Walk-In Token</span>
        </button>
      </div>

      {/* Reschedule Alert Notice */}
      {rescheduleNotice && (
        <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs flex items-start gap-2.5">
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{rescheduleNotice}</p>
        </div>
      )}

      {/* 2. Real-Time Bed Telemetry Manager */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* General Beds Controller */}
        <div className="rounded-2xl border border-navy-700 bg-navy-900/90 p-5 space-y-3 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                <Bed className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">General Ward Bed Inventory</h3>
                <p className="text-[11px] text-slate-400">Directly synchronized with state health registry</p>
              </div>
            </div>
            <span className="font-mono text-2xl font-black text-emerald-400">
              {generalBedsAvailable} <span className="text-xs text-slate-400 font-normal">/ {totalGeneralBeds}</span>
            </span>
          </div>

          <div className="w-full h-2 rounded-full bg-navy-800 overflow-hidden">
            <div
              className="h-full bg-emerald-400 rounded-full transition-all"
              style={{ width: `${(generalBedsAvailable / totalGeneralBeds) * 100}%` }}
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-slate-400">Update capacity on patient discharge/admit:</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setGeneralBedsAvailable((prev) => Math.max(0, prev - 1))}
                className="px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 text-red-400 font-bold text-xs border border-navy-700"
                title="Admit patient (-1 bed)"
              >
                - Admit
              </button>
              <button
                onClick={() => setGeneralBedsAvailable((prev) => Math.min(totalGeneralBeds, prev + 1))}
                className="px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 text-emerald-400 font-bold text-xs border border-navy-700"
                title="Discharge patient (+1 bed)"
              >
                + Discharge
              </button>
            </div>
          </div>
        </div>

        {/* ICU Beds Controller */}
        <div className="rounded-2xl border border-navy-700 bg-navy-900/90 p-5 space-y-3 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2.5 rounded-xl bg-cyanAccent-500/10 text-cyanAccent-400 border border-cyanAccent-500/30">
                <Bed className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">ICU & Critical Care Beds</h3>
                <p className="text-[11px] text-slate-400">Emergency & Trauma intensive units</p>
              </div>
            </div>
            <span className="font-mono text-2xl font-black text-cyanAccent-400">
              {icuBedsAvailable} <span className="text-xs text-slate-400 font-normal">/ {totalIcuBeds}</span>
            </span>
          </div>

          <div className="w-full h-2 rounded-full bg-navy-800 overflow-hidden">
            <div
              className="h-full bg-cyanAccent-400 rounded-full transition-all"
              style={{ width: `${(icuBedsAvailable / totalIcuBeds) * 100}%` }}
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-slate-400">Emergency ICU admit/free:</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIcuBedsAvailable((prev) => Math.max(0, prev - 1))}
                className="px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 text-red-400 font-bold text-xs border border-navy-700"
              >
                - Admit ICU
              </button>
              <button
                onClick={() => setIcuBedsAvailable((prev) => Math.min(totalIcuBeds, prev + 1))}
                className="px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 text-cyanAccent-400 font-bold text-xs border border-navy-700"
              >
                + Free ICU
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Department Queues Overview */}
      <div className="rounded-2xl border border-navy-700 bg-navy-900/90 p-5 space-y-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-cyanAccent-400" />
            <h2 className="text-base font-bold text-white">Live OPD Department Queues</h2>
          </div>
          <span className="text-xs text-slate-400">Active OPD Sessions</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { dept: 'Cardiology OPD', doctor: 'Dr. Ramesh Kumar', serving: 12, waiting: 5, room: 'Room 204' },
            { dept: 'Pediatrics OPD', doctor: 'Dr. Priya Sharma', serving: 8, waiting: 3, room: 'Room 106' },
            { dept: 'General Medicine OPD', doctor: 'Dr. Suresh Varma', serving: 21, waiting: 9, room: 'Room 102' },
          ].map((item) => (
            <div key={item.dept} className="p-4 rounded-xl bg-navy-850 border border-navy-700/80 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-bold text-white text-xs">{item.dept}</h4>
                  <p className="text-[11px] text-cyanAccent-300">{item.doctor}</p>
                </div>
                <span className="text-[10px] bg-navy-800 text-slate-300 px-2 py-0.5 rounded border border-navy-700">
                  {item.room}
                </span>
              </div>

              <div className="flex items-baseline justify-between pt-1">
                <div>
                  <span className="text-[10px] text-slate-400">Serving</span>
                  <div className="text-xl font-mono font-black text-emerald-400">#{item.serving}</div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400">Waiting</span>
                  <div className="text-base font-mono font-bold text-amber-400">{item.waiting} Patients</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Doctor Leave & Schedule Change Safeguard Approvals */}
      <div className="rounded-2xl border border-navy-700 bg-navy-900/90 p-5 space-y-4 shadow-lg">
        <div className="flex items-center justify-between pb-3 border-b border-navy-700">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Calendar className="h-4 w-4 text-amber-400" />
              <span>Doctor Leave Approvals & Patient Protection</span>
            </h3>
            <p className="text-xs text-slate-400">
              When a doctor takes leave, appointments are never discarded. They are preserved under NEEDS_RESCHEDULING.
            </p>
          </div>
          <span className="text-xs bg-amber-500/10 text-amber-300 border border-amber-500/30 px-2.5 py-0.5 rounded-full font-bold">
            {pendingLeaves.length} Pending
          </span>
        </div>

        {pendingLeaves.length === 0 ? (
          <div className="p-6 text-center space-y-1 text-xs text-slate-400">
            <CheckCircle2 className="h-6 w-6 text-emerald-400 mx-auto" />
            <p className="text-sm font-bold text-white">All leave applications processed</p>
            <p>No pending schedule requests require administrative sign-off.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {pendingLeaves.map((leave) => (
              <div
                key={leave.id}
                className="p-4 rounded-xl border border-navy-700 bg-navy-850 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-white text-sm">
                      {leave.doctorName} ({leave.specialty})
                    </h4>
                    <p className="text-xs text-slate-400">
                      Requested Date: <strong className="text-white">{leave.date}</strong> · Reason: "{leave.reason}"
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold self-start sm:self-auto">
                    {leave.affectedAppointments} Booked Patients Affected
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-navy-900 border border-navy-800 text-[11px] text-slate-300 flex items-center gap-2">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                  <span>
                    Approval automatically marks {leave.affectedAppointments} slots as <strong>NEEDS_RESCHEDULING</strong> and triggers priority slot SMS.
                  </span>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    onClick={() => handleRejectLeave(leave.id)}
                    className="px-3.5 py-1.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-300 text-xs font-semibold transition"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => handleApproveLeave(leave.id, leave.doctorName, leave.affectedAppointments)}
                    className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-cyanAccent-500 to-brand-500 hover:opacity-95 text-navy-950 font-bold text-xs transition"
                  >
                    Approve with Safeguard
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Walk-In Dispenser Modal */}
      <Modal
        isOpen={isDispenserModalOpen}
        onClose={() => {
          setIsDispenserModalOpen(false);
          setDispensedReceipt(null);
        }}
        title="Walk-In Patient OPD Token Dispenser"
        size="md"
      >
        {dispensedReceipt ? (
          <div className="space-y-5 text-center">
            {/* Printable Slip Preview */}
            <div className="p-6 rounded-2xl border-2 border-dashed border-navy-700 bg-white text-navy-950 text-left space-y-3 shadow-xl">
              <div className="text-center pb-2 border-b border-navy-950">
                <h4 className="font-extrabold text-sm tracking-tight">APOLLO SPECIALITY HOSPITAL</h4>
                <p className="text-[10px] font-mono">OPD WALK-IN TOKEN SLIP</p>
              </div>

              <div className="text-center py-2">
                <p className="text-[10px] font-mono uppercase">TOKEN NUMBER</p>
                <p className="text-4xl font-mono font-black">#{dispensedReceipt.token}</p>
                <p className="text-[11px] font-bold mt-1">{dispensedReceipt.department}</p>
              </div>

              <div className="pt-2 border-t border-navy-950 text-[11px] space-y-0.5">
                <p>Patient Name: <strong>{dispensedReceipt.patientName}</strong></p>
                <p>Issued At: <strong>{dispensedReceipt.time}</strong></p>
                <p className="text-[10px] text-slate-600 pt-1">
                  Please listen for voice announcements in the central foyer.
                </p>
              </div>
            </div>

            <div className="flex justify-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  alert('Token sent to thermal slip printer.');
                  setIsDispenserModalOpen(false);
                  setDispensedReceipt(null);
                }}
              >
                <Printer className="h-4 w-4 mr-1.5" />
                <span>Print Thermal Slip</span>
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setIsDispenserModalOpen(false);
                  setDispensedReceipt(null);
                }}
              >
                Done
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleDispenseWalkIn} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Patient Full Name</label>
              <input
                type="text"
                required
                value={walkinPatientName}
                onChange={(e) => setWalkinPatientName(e.target.value)}
                placeholder="e.g. Venkata Rao"
                className="w-full px-3 py-2.5 rounded-xl bg-navy-800 border border-navy-700 text-white text-xs focus:outline-none focus:border-cyanAccent-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Target Department</label>
              <select
                value={walkinDepartment}
                onChange={(e) => setWalkinDepartment(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-navy-800 border border-navy-700 text-white text-xs focus:outline-none focus:border-cyanAccent-400"
              >
                <option value="General Medicine">General Medicine (Room 102)</option>
                <option value="Cardiology">Cardiology (Room 204)</option>
                <option value="Pediatrics">Pediatrics (Room 106)</option>
                <option value="Orthopedics">Orthopedics (Room 208)</option>
                <option value="Emergency & Trauma">Emergency & Trauma Triage</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-navy-700">
              <Button variant="ghost" size="sm" type="button" onClick={() => setIsDispenserModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit">
                Generate & Dispense Token
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
