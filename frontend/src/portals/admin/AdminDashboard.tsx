import React, { useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Building2,
  UserCheck,
  AlertTriangle,
  History,
  Activity,
  Award,
  Lock,
  Search,
  ExternalLink
} from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';

export const AdminDashboard: React.FC = () => {
  const [hospitals, setHospitals] = useState([
    {
      id: 'hosp-p1',
      name: 'LifeCare General Hospital & Trauma Center',
      license: 'REG-KA-9901-CEA',
      city: 'Mysuru, Karnataka',
      phone: '+91 821 234 5678',
      beds: 120,
      submittedAt: '14 Nov 2026',
      status: 'PENDING',
    },
    {
      id: 'hosp-p2',
      name: 'Suraksha Rural Community Center',
      license: 'REG-AP-1290-CEA',
      city: 'Vijayawada, Andhra Pradesh',
      phone: '+91 866 244 1122',
      beds: 45,
      submittedAt: '12 Nov 2026',
      status: 'VERIFIED',
    },
  ]);

  const [doctors, setDoctors] = useState([
    {
      id: 'doc-p1',
      fullName: 'Dr. Vivek Sharma',
      councilReg: 'KMC-882910',
      state: 'Karnataka Medical Council',
      qualifications: 'MBBS, MS (Orthopedics)',
      experience: 12,
      hospital: 'LifeCare General Hospital',
      status: 'PENDING',
    },
    {
      id: 'doc-p2',
      fullName: 'Dr. Ramesh Kumar',
      councilReg: 'KMC-99482',
      state: 'Karnataka Medical Council',
      qualifications: 'MBBS, MD, DM (Cardiology)',
      experience: 14,
      hospital: 'Apollo Speciality Hospital',
      status: 'VERIFIED',
    },
  ]);

  const [feedback, setFeedback] = useState<string | null>(null);

  const handleVerifyHospital = (id: string, name: string) => {
    setHospitals((prev) =>
      prev.map((h) => (h.id === id ? { ...h, status: 'VERIFIED' } : h))
    );
    setFeedback(`Hospital "${name}" accredited and verified. Facilities and bed counts are now discoverable on the public patient radar.`);
    setTimeout(() => setFeedback(null), 5000);
  };

  const handleRejectHospital = (id: string, name: string) => {
    setHospitals((prev) =>
      prev.map((h) => (h.id === id ? { ...h, status: 'REJECTED' } : h))
    );
    setFeedback(`Hospital "${name}" registration rejected. Notification dispatched with deficiency checklist.`);
    setTimeout(() => setFeedback(null), 5000);
  };

  const handleVerifyDoctor = (id: string, name: string) => {
    setDoctors((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: 'VERIFIED' } : d))
    );
    setFeedback(`Medical Council credentials for "${name}" verified with state medical register. Booking slots enabled.`);
    setTimeout(() => setFeedback(null), 5000);
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-navy-900 border border-navy-700 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">Platform Administration Console</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold flex items-center gap-1">
              <ShieldAlert className="h-3.5 w-3.5" />
              Platform Super Admin
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Enforce clinical verification standards, inspect Clinical Establishments Act licenses, and audit ecosystem security.
          </p>
        </div>

        <span className="text-xs font-mono text-cyanAccent-400 bg-navy-850 px-3 py-1.5 rounded-xl border border-navy-800">
          Root Audit Context: app.user_id = 'usr-admin-001'
        </span>
      </div>

      {feedback && (
        <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <p>{feedback}</p>
        </div>
      )}

      {/* 2. Platform Telemetry Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Verified Hospitals', val: '24 Hospitals', color: 'text-emerald-400', sub: 'Across 2 States' },
          { label: 'Accredited Doctors', val: '184 Specialists', color: 'text-cyanAccent-400', sub: 'MCI/SMC Registered' },
          { label: 'Active Queue Tokens', val: '3,840 Today', color: 'text-amber-400', sub: 'Zero Queue Collision' },
          { label: 'Security & Consent', val: '100% AES-256', color: 'text-brand-400', sub: 'Zero Breach Events' },
        ].map((m) => (
          <div key={m.label} className="p-4 rounded-2xl bg-navy-900/90 border border-navy-700 space-y-1 shadow">
            <p className="text-[10px] text-slate-400 uppercase font-semibold">{m.label}</p>
            <p className={`text-xl font-bold font-mono ${m.color}`}>{m.val}</p>
            <p className="text-[10px] text-slate-400">{m.sub}</p>
          </div>
        ))}
      </div>

      {/* 3. Hospital Verification Queue */}
      <div className="rounded-2xl border border-navy-700 bg-navy-900/90 p-5 space-y-4 shadow-lg">
        <div className="flex items-center justify-between pb-3 border-b border-navy-700">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Building2 className="h-4 w-4 text-cyanAccent-400" />
              <span>Hospital Accreditation & License Queue</span>
            </h3>
            <p className="text-xs text-slate-400">
              Review Clinical Establishments Act (CEA) registrations and bed capacity certifications before enabling discovery.
            </p>
          </div>
          <span className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 rounded-full font-bold">
            {hospitals.filter((h) => h.status === 'PENDING').length} Pending Review
          </span>
        </div>

        <div className="space-y-3">
          {hospitals.map((h) => (
            <div
              key={h.id}
              className="p-4 rounded-xl border border-navy-700 bg-navy-850 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-white">{h.name}</h4>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      h.status === 'VERIFIED'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : h.status === 'REJECTED'
                        ? 'bg-red-500/20 text-red-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {h.status}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  License: <strong className="font-mono text-cyanAccent-300">{h.license}</strong> · {h.city} · Total Beds: {h.beds}
                </p>
                <p className="text-[10px] text-slate-400">Submitted for review: {h.submittedAt}</p>
              </div>

              {h.status === 'PENDING' && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleRejectHospital(h.id, h.name)}
                    className="px-3 py-1.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-red-400 border border-navy-700 text-xs font-semibold transition"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => handleVerifyHospital(h.id, h.name)}
                    className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-cyanAccent-500 to-brand-500 hover:opacity-95 text-navy-950 font-bold text-xs transition"
                  >
                    Approve & Verify
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 4. Doctor Medical Council Verification Queue */}
      <div className="rounded-2xl border border-navy-700 bg-navy-900/90 p-5 space-y-4 shadow-lg">
        <div className="flex items-center justify-between pb-3 border-b border-navy-700">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-brand-400" />
              <span>Doctor Medical Council (MCI / SMC) Verification</span>
            </h3>
            <p className="text-xs text-slate-400">
              Verify medical council registration numbers against state medical registries to stop fraudulent practitioners.
            </p>
          </div>
          <span className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 rounded-full font-bold">
            {doctors.filter((d) => d.status === 'PENDING').length} Pending Review
          </span>
        </div>

        <div className="space-y-3">
          {doctors.map((d) => (
            <div
              key={d.id}
              className="p-4 rounded-xl border border-navy-700 bg-navy-850 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-white">{d.fullName}</h4>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      d.status === 'VERIFIED'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {d.status}
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  Registration: <strong className="font-mono text-cyanAccent-300">{d.councilReg}</strong> ({d.state})
                </p>
                <p className="text-xs text-slate-400">
                  {d.qualifications} · {d.experience} yrs exp · Affiliated with {d.hospital}
                </p>
              </div>

              {d.status === 'PENDING' && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleVerifyDoctor(d.id, d.fullName)}
                    className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-cyanAccent-500 to-brand-500 hover:opacity-95 text-navy-950 font-bold text-xs transition"
                  >
                    Verify Medical License
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
