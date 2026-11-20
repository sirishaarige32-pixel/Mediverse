import React, { useState } from 'react';
import {
  Ticket,
  Printer,
  CheckCircle2,
  Users,
  Building2,
  Clock,
  Sparkles,
  QrCode
} from 'lucide-react';

export const HospitalWalkInDispenser: React.FC = () => {
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [department, setDepartment] = useState('General Medicine');
  const [isEmergency, setIsEmergency] = useState(false);

  const [dispensedReceipt, setDispensedReceipt] = useState<{
    token: number;
    patientName: string;
    department: string;
    time: string;
    isEmergency: boolean;
  } | null>(null);

  const handleDispense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName) return;

    const tokenNum = isEmergency
      ? Math.floor(1 + Math.random() * 5)
      : Math.floor(25 + Math.random() * 20);

    setDispensedReceipt({
      token: tokenNum,
      patientName,
      department,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isEmergency
    });

    setPatientName('');
    setPatientPhone('');
    setIsEmergency(false);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
          <Ticket className="h-6 w-6 text-cyan-400" />
          Walk-In Patient Queue Dispenser & Kiosk
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          High-throughput front desk registration terminal with thermal token printing and triage routing.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Dispenser Form */}
        <div className="md:col-span-7">
          <form
            onSubmit={handleDispense}
            className="rounded-2xl bg-navy-900 border border-navy-700 p-6 space-y-4 shadow-xl"
          >
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Users className="h-5 w-5 text-cyan-400" />
              Generate Walk-In Consultation Token
            </h2>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Patient Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Anand Murthy"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Patient Phone (SMS Alert)</label>
                <input
                  type="text"
                  placeholder="+91 98000 00000"
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Target Department *</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-slate-300 focus:outline-none focus:border-cyan-500"
                >
                  <option value="General Medicine">General Medicine (Casualty & OPD)</option>
                  <option value="Cardiology">Cardiology (Cabin 204)</option>
                  <option value="Endocrinology">Endocrinology (Cabin 108)</option>
                  <option value="Orthopedics">Orthopedics (Cabin 102)</option>
                  <option value="Pediatrics">Pediatrics (Cabin 301)</option>
                </select>
              </div>

              <div className="p-3 rounded-xl bg-navy-950 border border-navy-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">Emergency Triage Priority</span>
                  <span className="text-[11px] text-slate-400">Routes token directly to head of queue</span>
                </div>
                <input
                  type="checkbox"
                  checked={isEmergency}
                  onChange={(e) => setIsEmergency(e.target.checked)}
                  className="h-4 w-4 rounded bg-navy-900 border-navy-700 text-rose-500 focus:ring-rose-500"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-500 to-cyan-500 hover:from-brand-600 hover:to-cyan-600 text-navy-950 font-extrabold text-xs shadow-glow-cyan transition active:scale-98"
              >
                Print Walk-In Token Receipt
              </button>
            </div>
          </form>
        </div>

        {/* Thermal Print Receipt Simulation */}
        <div className="md:col-span-5">
          {dispensedReceipt ? (
            <div className="rounded-2xl bg-white text-navy-950 p-6 space-y-4 shadow-2xl font-mono text-center border-4 border-dashed border-slate-300 relative animate-fade-in">
              <div className="text-xs font-bold tracking-widest uppercase">
                Apollo Speciality Hospital
              </div>
              <div className="text-[10px] text-slate-500">OPD QUEUE TOKEN RECEIPT</div>

              <div className="my-3 py-3 border-y border-dashed border-slate-400">
                <div className="text-4xl font-black text-navy-950">
                  #{dispensedReceipt.token}
                </div>
                {dispensedReceipt.isEmergency && (
                  <span className="inline-block mt-1 px-2 py-0.5 rounded bg-rose-600 text-white font-sans font-bold text-[10px]">
                    EMERGENCY TRIAGE
                  </span>
                )}
              </div>

              <div className="text-left text-xs space-y-1">
                <div>
                  <strong>Patient:</strong> {dispensedReceipt.patientName}
                </div>
                <div>
                  <strong>Department:</strong> {dispensedReceipt.department}
                </div>
                <div>
                  <strong>Issued:</strong> {dispensedReceipt.time}
                </div>
              </div>

              <div className="pt-2 border-t border-dashed border-slate-400 flex items-center justify-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-950 text-white font-sans font-bold text-xs hover:bg-navy-900 transition"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Send to Thermal Printer</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-navy-900 border border-navy-700 p-12 text-center text-slate-500 text-xs">
              Fill patient details and press generate to print receipt token.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
