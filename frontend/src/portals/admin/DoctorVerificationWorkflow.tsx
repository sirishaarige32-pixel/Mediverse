import React, { useState } from 'react';
import {
  UserCheck,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Search,
  Building2,
  FileBadge
} from 'lucide-react';

interface DoctorVerificationItem {
  id: string;
  fullName: string;
  councilReg: string;
  state: string;
  qualifications: string;
  experience: number;
  hospital: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
}

const MOCK_DOCTORS: DoctorVerificationItem[] = [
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
  {
    id: 'doc-p3',
    fullName: 'Dr. Sunita Rao',
    councilReg: 'TSMC-77192',
    state: 'Telangana State Medical Council',
    qualifications: 'MBBS, DNB (Pediatrics)',
    experience: 8,
    hospital: 'Suraksha Rural Hospital',
    status: 'PENDING',
  }
];

export const DoctorVerificationWorkflow: React.FC = () => {
  const [doctors, setDoctors] = useState<DoctorVerificationItem[]>(MOCK_DOCTORS);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleVerify = (id: string, name: string) => {
    setDoctors((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: 'VERIFIED' as const } : d))
    );
    setFeedback(`Medical Council credentials for "${name}" verified with state medical register. Public appointment slots enabled.`);
    setTimeout(() => setFeedback(null), 5000);
  };

  const handleReject = (id: string, name: string) => {
    setDoctors((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: 'REJECTED' as const } : d))
    );
    setFeedback(`Doctor "${name}" rejected. Registration credentials could not be validated against State Council roster.`);
    setTimeout(() => setFeedback(null), 5000);
  };

  const filtered = doctors.filter((d) =>
    d.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.councilReg.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.hospital.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
          <UserCheck className="h-6 w-6 text-cyan-400" />
          Doctor Medical Council Registration & Credentials
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Verify National Medical Commission (NMC) registrations, qualifications, and state council numbers.
        </p>
      </div>

      {feedback && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fade-in shadow-glow-emerald">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Search */}
      <div className="p-4 rounded-2xl bg-navy-900 border border-navy-700">
        <div className="relative max-w-md">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search doctors by name, council reg, hospital..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Doctors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((doc) => (
          <div
            key={doc.id}
            className="rounded-2xl bg-navy-900 border border-navy-700 p-5 space-y-4 shadow-xl flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">{doc.fullName}</h3>
                  <p className="text-xs text-cyan-300 font-semibold mt-0.5">{doc.qualifications}</p>
                </div>

                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                    doc.status === 'VERIFIED'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      : doc.status === 'REJECTED'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                  }`}
                >
                  {doc.status}
                </span>
              </div>

              <div className="mt-3 p-3.5 rounded-xl bg-navy-950 border border-navy-800 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Council Reg:</span>
                  <span className="font-mono text-white font-bold">{doc.councilReg}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>State Council:</span>
                  <span className="text-slate-300">{doc.state}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Affiliated Hospital:</span>
                  <span className="text-slate-200 font-medium truncate max-w-[160px]">{doc.hospital}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-navy-800 flex items-center justify-between text-xs">
              <span className="text-[11px] text-slate-400">{doc.experience} Years Exp</span>

              {doc.status === 'PENDING' && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleReject(doc.id, doc.fullName)}
                    className="px-3 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-750 text-rose-400 font-bold text-xs transition"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => handleVerify(doc.id, doc.fullName)}
                    className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-navy-950 font-extrabold text-xs shadow-glow-cyan transition"
                  >
                    Verify Doctor
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
