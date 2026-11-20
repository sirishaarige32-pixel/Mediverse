import React, { useState } from 'react';
import {
  UserCheck,
  Search,
  ShieldCheck,
  Plus,
  Phone,
  Calendar,
  Building2,
  DollarSign
} from 'lucide-react';
import { Doctor } from '../../types/index.js';

const MOCK_HOSPITAL_DOCTORS: Doctor[] = [
  {
    id: 'doc-1',
    userId: 'u-1',
    fullName: 'Dr. Srinivas Rao',
    specialty: 'Cardiology',
    qualifications: 'MBBS, MD, DM (Cardiology)',
    medicalCouncilRegistration: 'NMC-AP-489201',
    yearsOfExperience: 14,
    consultationFee: 800,
    verificationStatus: 'VERIFIED',
    languagesSpoken: ['English', 'Telugu', 'Hindi'],
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
    hospitalId: 'hosp-1',
    nextAvailableSlot: 'Today, 04:30 PM'
  },
  {
    id: 'doc-2',
    userId: 'u-2',
    fullName: 'Dr. Priya Nair',
    specialty: 'Endocrinology',
    qualifications: 'MBBS, MD (Endocrinology)',
    medicalCouncilRegistration: 'NMC-TS-120938',
    yearsOfExperience: 11,
    consultationFee: 700,
    verificationStatus: 'VERIFIED',
    languagesSpoken: ['English', 'Telugu'],
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
    hospitalId: 'hosp-1',
    nextAvailableSlot: 'Tomorrow, 10:00 AM'
  },
  {
    id: 'doc-3',
    userId: 'u-3',
    fullName: 'Dr. Ananya Roy',
    specialty: 'Orthopedics',
    qualifications: 'MBBS, MS (Orthopedics)',
    medicalCouncilRegistration: 'NMC-WB-991823',
    yearsOfExperience: 16,
    consultationFee: 750,
    verificationStatus: 'VERIFIED',
    languagesSpoken: ['English', 'Hindi', 'Bengali'],
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
    hospitalId: 'hosp-1',
    nextAvailableSlot: 'Today, 05:00 PM'
  }
];

export const HospitalDoctors: React.FC = () => {
  const [doctors] = useState<Doctor[]>(MOCK_HOSPITAL_DOCTORS);
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = doctors.filter((d) =>
    d.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.specialty.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.medicalCouncilRegistration.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
            <UserCheck className="h-6 w-6 text-cyan-400" />
            Hospital Affiliated Specialists & Doctors
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Registered medical practitioners, Council verification credentials, and consultation schedules.
          </p>
        </div>

        <button
          onClick={() => alert('New doctor onboarding link dispatched to Doctor via SMS/Email.')}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 text-navy-950 font-extrabold text-xs shadow-glow-cyan transition hover:from-cyan-400 hover:to-emerald-300"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Onboard Doctor</span>
        </button>
      </div>

      {/* Search */}
      <div className="p-4 rounded-2xl bg-navy-900 border border-navy-700">
        <div className="relative max-w-md">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search doctors by name, specialty, registration..."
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
            className="rounded-2xl bg-navy-900 border border-navy-700 p-5 space-y-4 hover:border-cyan-500/40 transition shadow-xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-white">{doc.fullName}</h3>
                <p className="text-xs text-cyan-300 font-semibold mt-0.5">{doc.specialty}</p>
                <p className="text-[11px] text-slate-400">{doc.qualifications}</p>
              </div>

              <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                <ShieldCheck className="h-3 w-3" />
                VERIFIED
              </span>
            </div>

            <div className="p-3 rounded-xl bg-navy-950 border border-navy-800 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Council Reg:</span>
                <span className="font-mono text-slate-200">{doc.medicalCouncilRegistration}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Experience:</span>
                <span className="text-slate-200 font-semibold">{doc.yearsOfExperience} Years</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>OPD Fee:</span>
                <span className="font-mono text-cyan-300 font-bold">₹{doc.consultationFee}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-navy-800 flex items-center justify-between text-xs">
              <span className="text-[11px] text-slate-400">Next Slot: {doc.nextAvailableSlot}</span>
              <button
                onClick={() => alert(`Opening schedule configurator for ${doc.fullName}`)}
                className="px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-750 text-slate-300 text-[11px] font-bold transition"
              >
                Configure Slots
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
