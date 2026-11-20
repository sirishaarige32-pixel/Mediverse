import React, { useState } from 'react';
import {
  Building2,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Search,
  AlertTriangle,
  ExternalLink,
  MapPin,
  Bed,
  FileBadge
} from 'lucide-react';

interface HospitalVerificationItem {
  id: string;
  name: string;
  license: string;
  city: string;
  phone: string;
  beds: number;
  submittedAt: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
}

const MOCK_HOSPITALS: HospitalVerificationItem[] = [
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
    name: 'Suraksha Rural Community Health Center',
    license: 'REG-AP-1290-CEA',
    city: 'Vijayawada, Andhra Pradesh',
    phone: '+91 866 244 1122',
    beds: 45,
    submittedAt: '12 Nov 2026',
    status: 'VERIFIED',
  },
  {
    id: 'hosp-p3',
    name: 'City Care Emergency Hospital',
    license: 'REG-TS-4412-CEA',
    city: 'Warangal, Telangana',
    phone: '+91 870 255 3344',
    beds: 80,
    submittedAt: '17 Nov 2026',
    status: 'PENDING',
  }
];

export const HospitalVerificationWorkflow: React.FC = () => {
  const [hospitals, setHospitals] = useState<HospitalVerificationItem[]>(MOCK_HOSPITALS);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleVerify = (id: string, name: string) => {
    setHospitals((prev) =>
      prev.map((h) => (h.id === id ? { ...h, status: 'VERIFIED' as const } : h))
    );
    setFeedback(`Hospital "${name}" accredited & verified. Facilities and bed counts are now discoverable on the public patient clinical radar.`);
    setTimeout(() => setFeedback(null), 5000);
  };

  const handleReject = (id: string, name: string) => {
    setHospitals((prev) =>
      prev.map((h) => (h.id === id ? { ...h, status: 'REJECTED' as const } : h))
    );
    setFeedback(`Hospital "${name}" registration rejected. Deficiency checklist dispatched to hospital administrator.`);
    setTimeout(() => setFeedback(null), 5000);
  };

  const filtered = hospitals.filter((h) =>
    h.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.license.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
          <Building2 className="h-6 w-6 text-cyan-400" />
          Hospital Facility Verification & Accreditation
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Review state Clinical Establishments Act (CEA) registrations, bed claims, and grant public discoverability.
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
            placeholder="Search hospitals by name, city, license..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((hosp) => (
          <div
            key={hosp.id}
            className="rounded-2xl bg-navy-900 border border-navy-700 p-5 space-y-4 shadow-xl flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">{hosp.name}</h3>
                  <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                    <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                    <span>{hosp.city}</span>
                  </p>
                </div>

                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                    hosp.status === 'VERIFIED'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      : hosp.status === 'REJECTED'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                  }`}
                >
                  {hosp.status}
                </span>
              </div>

              <div className="mt-3 p-3.5 rounded-xl bg-navy-950 border border-navy-800 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>CEA License:</span>
                  <span className="font-mono text-cyan-300 font-bold">{hosp.license}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Registered Beds:</span>
                  <span className="font-semibold text-white">{hosp.beds} Beds</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Contact:</span>
                  <span className="text-slate-300">{hosp.phone}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-navy-800 flex items-center justify-between text-xs">
              <span className="text-[11px] text-slate-500">Submitted: {hosp.submittedAt}</span>

              {hosp.status === 'PENDING' && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleReject(hosp.id, hosp.name)}
                    className="px-3 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-750 text-rose-400 font-bold text-xs transition"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => handleVerify(hosp.id, hosp.name)}
                    className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-navy-950 font-extrabold text-xs shadow-glow-cyan transition"
                  >
                    Accredit & Verify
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
