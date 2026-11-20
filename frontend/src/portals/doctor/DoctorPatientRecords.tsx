import React, { useState } from 'react';
import {
  FileText,
  ShieldCheck,
  Lock,
  Search,
  Eye,
  Download,
  AlertTriangle,
  User,
  Calendar,
  Sparkles
} from 'lucide-react';
import { MedicalRecord } from '../../types/index.js';

const MOCK_RECORDS: MedicalRecord[] = [
  {
    id: 'mr-1',
    patientId: 'pat-1',
    recordCategory: 'PRESCRIPTION',
    clinicalSummary: 'Tab Telmisartan 40mg OD, Tab Rosuvastatin 10mg HS. Dietary sodium restriction advised.',
    createdAt: '2026-11-10 11:30',
    doctorName: 'Dr. Srinivas Rao',
    hospitalName: 'Apollo Speciality Hospital, Hyderabad'
  },
  {
    id: 'mr-2',
    patientId: 'pat-1',
    recordCategory: 'LAB_REPORT',
    clinicalSummary: 'Serum Lipid Profile & Fasting Glucose. Triglycerides elevated at 188 mg/dL.',
    createdAt: '2026-11-08 09:15',
    doctorName: 'Dr. Srinivas Rao',
    hospitalName: 'Apollo Speciality Hospital, Hyderabad'
  },
  {
    id: 'mr-3',
    patientId: 'pat-2',
    recordCategory: 'DISCHARGE_SUMMARY',
    clinicalSummary: 'Elective Coronary Angiography via Right Radial Artery. Normal coronaries with mild distal LAD calcification.',
    createdAt: '2026-09-14 16:00',
    doctorName: 'Dr. Srinivas Rao',
    hospitalName: 'Apollo Speciality Hospital, Hyderabad'
  }
];

export const DoctorPatientRecords: React.FC = () => {
  const [records] = useState<MedicalRecord[]>(MOCK_RECORDS);
  const [searchTerm, setSearchTerm] = useState('');
  const [consentGranted, setConsentGranted] = useState(true);

  const filtered = records.filter((r) => {
    return (
      r.clinicalSummary.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.recordCategory.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
            <FileText className="h-6 w-6 text-cyan-400" />
            Consent-Authorized Patient Medical Records (EHR)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Section 4.1 Digital Personal Data Protection (DPDP) Act compliance with time-bound cryptographic access tokens.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30 text-xs flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Active Consent Verified</span>
          </span>
        </div>
      </div>

      {/* Search */}
      <div className="p-4 rounded-2xl bg-navy-900 border border-navy-700">
        <div className="relative max-w-md">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search records by clinical condition, category, date..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Records Feed */}
      <div className="space-y-4">
        {filtered.map((rec) => (
          <div
            key={rec.id}
            className="rounded-2xl bg-navy-900 border border-navy-700 p-5 space-y-3 shadow-xl"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  {rec.recordCategory}
                </span>
                <span className="text-xs text-slate-400">• Logged: {rec.createdAt}</span>
              </div>

              <div className="text-xs text-slate-400">
                Author: <span className="font-semibold text-white">{rec.doctorName}</span>
              </div>
            </div>

            <p className="text-xs text-slate-200 leading-relaxed p-3 rounded-xl bg-navy-950 border border-navy-800">
              {rec.clinicalSummary}
            </p>

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-[11px] text-slate-500 font-mono">
                Facility: {rec.hospitalName}
              </span>

              <button
                onClick={() => alert(`Downloading verified record #${rec.id}`)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-750 text-slate-300 text-xs font-bold transition"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export Record</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
