import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  ShieldCheck,
  Calendar,
  Clock,
  DollarSign,
  Award,
  ArrowRight,
  Filter,
  UserCheck,
  Building2,
  Globe,
  CheckCircle2
} from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { DoctorProfileModal } from './DoctorProfileModal.js';
import { Doctor } from '../../types/index.js';

export const DoctorDirectory: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialHospital = searchParams.get('hospitalId') || '';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('ALL');
  const [maxFee, setMaxFee] = useState<number>(1000);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);

  const specialties = [
    'ALL',
    'Cardiology',
    'Pediatrics',
    'General Medicine',
    'Neurology',
    'Orthopedics',
    'Obstetrics & Gynecology'
  ];

  const doctors: Doctor[] = [
    {
      id: 'doc-001',
      userId: 'user-doc-1',
      fullName: 'Dr. Ramesh Kumar',
      specialty: 'Cardiology',
      qualifications: 'MBBS, MD (General Medicine), DM (Cardiology)',
      medicalCouncilRegistration: 'KMC-99482',
      yearsOfExperience: 14,
      consultationFee: 600,
      verificationStatus: 'VERIFIED',
      languagesSpoken: ['English', 'Telugu', 'Kannada'],
      hospitalName: 'Apollo Speciality Hospital & Heart Institute',
      hospitalId: 'hosp-001',
      nextAvailableSlot: 'Today, 04:30 PM',
    },
    {
      id: 'doc-002',
      userId: 'user-doc-2',
      fullName: 'Dr. Priya Sharma',
      specialty: 'Pediatrics',
      qualifications: 'MBBS, DCH, DNB (Pediatrics)',
      medicalCouncilRegistration: 'KMC-88120',
      yearsOfExperience: 9,
      consultationFee: 450,
      verificationStatus: 'VERIFIED',
      languagesSpoken: ['English', 'Hindi', 'Telugu'],
      hospitalName: 'Care Community Hospital',
      hospitalId: 'hosp-002',
      nextAvailableSlot: 'Tomorrow, 10:00 AM',
    },
    {
      id: 'doc-003',
      userId: 'user-doc-3',
      fullName: 'Dr. Suresh Varma',
      specialty: 'General Medicine',
      qualifications: 'MBBS, MD',
      medicalCouncilRegistration: 'APMC-33419',
      yearsOfExperience: 18,
      consultationFee: 350,
      verificationStatus: 'VERIFIED',
      languagesSpoken: ['Telugu', 'English'],
      hospitalName: 'Suraksha Rural Health Center',
      hospitalId: 'hosp-003',
      nextAvailableSlot: 'Today, 02:00 PM',
    },
    {
      id: 'doc-004',
      userId: 'user-doc-4',
      fullName: 'Dr. Ananya Reddy',
      specialty: 'Neurology',
      qualifications: 'MBBS, DM (Neurology)',
      medicalCouncilRegistration: 'KMC-55291',
      yearsOfExperience: 11,
      consultationFee: 750,
      verificationStatus: 'VERIFIED',
      languagesSpoken: ['English', 'Telugu', 'Hindi'],
      hospitalName: 'Apollo Speciality Hospital & Heart Institute',
      hospitalId: 'hosp-001',
      nextAvailableSlot: 'Friday, 11:15 AM',
    },
    {
      id: 'doc-005',
      userId: 'user-doc-5',
      fullName: 'Dr. Vikram Patel',
      specialty: 'Orthopedics',
      qualifications: 'MBBS, MS (Orthopedics), MCh (Joint Replacement)',
      medicalCouncilRegistration: 'KMC-67310',
      yearsOfExperience: 16,
      consultationFee: 700,
      verificationStatus: 'VERIFIED',
      languagesSpoken: ['English', 'Hindi', 'Gujarati'],
      hospitalName: 'Narayana Multispeciality Hospital',
      hospitalId: 'hosp-003',
      nextAvailableSlot: 'Tomorrow, 03:00 PM',
    },
    {
      id: 'doc-006',
      userId: 'user-doc-6',
      fullName: 'Dr. Kavitha Menon',
      specialty: 'Obstetrics & Gynecology',
      qualifications: 'MBBS, MS (OBG), Fellowship in Fetal Medicine',
      medicalCouncilRegistration: 'KMC-41299',
      yearsOfExperience: 12,
      consultationFee: 500,
      verificationStatus: 'VERIFIED',
      languagesSpoken: ['English', 'Malayalam', 'Tamil', 'Telugu'],
      hospitalName: 'Manipal Community Care Hospital',
      hospitalId: 'hosp-002',
      nextAvailableSlot: 'Today, 05:30 PM',
    },
  ];

  const filteredDoctors = doctors.filter((doc) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      doc.fullName.toLowerCase().includes(q) ||
      doc.specialty.toLowerCase().includes(q) ||
      doc.hospitalName?.toLowerCase().includes(q) ||
      doc.languagesSpoken.some((l) => l.toLowerCase().includes(q));

    const matchesSpecialty = selectedSpecialty === 'ALL' || doc.specialty === selectedSpecialty;
    const matchesFee = doc.consultationFee <= maxFee;
    const matchesHospital = !initialHospital || doc.hospitalId === initialHospital;

    return matchesSearch && matchesSpecialty && matchesFee && matchesHospital;
  });

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">Find Verified Specialists</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-400 text-xs font-semibold">
              MCI/SMC Verified
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Book appointments with accredited doctors. Transparent OPD fees and immediate queue tokens.
          </p>
        </div>
      </div>

      {/* Search & Specialty Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by doctor name, specialty, hospital, or language (e.g. Telugu, English)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-navy-900 border border-navy-700 text-white placeholder-slate-400 focus:outline-none focus:border-cyanAccent-400 focus:ring-2 focus:ring-cyanAccent-400/20 text-sm transition"
          />
        </div>

        {/* Specialty Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
            <Filter className="h-3.5 w-3.5" />
            <span>Specialty:</span>
          </span>
          {specialties.map((spec) => (
            <button
              key={spec}
              onClick={() => setSelectedSpecialty(spec)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition border ${
                selectedSpecialty === spec
                  ? 'bg-cyanAccent-500/20 border-cyanAccent-400 text-cyanAccent-300'
                  : 'bg-navy-900 border-navy-700 text-slate-400 hover:text-slate-200 hover:border-navy-600'
              }`}
            >
              {spec}
            </button>
          ))}
        </div>

        {/* Fee Filter Slider */}
        <div className="flex items-center gap-4 bg-navy-900/60 border border-navy-700/80 p-3 rounded-2xl max-w-md">
          <span className="text-xs font-semibold text-slate-300 whitespace-nowrap">
            Max Fee: <span className="text-emerald-400 font-bold">₹{maxFee}</span>
          </span>
          <input
            type="range"
            min="300"
            max="1000"
            step="50"
            value={maxFee}
            onChange={(e) => setMaxFee(Number(e.target.value))}
            className="w-full accent-cyanAccent-400 cursor-pointer"
          />
        </div>
      </div>

      {/* Doctors Grid */}
      <div className="space-y-4">
        <div className="text-xs text-slate-400">
          Showing {filteredDoctors.length} verified doctors matching criteria
        </div>

        {filteredDoctors.length === 0 ? (
          <div className="rounded-2xl border border-navy-700 bg-navy-900/60 p-12 text-center space-y-3">
            <UserCheck className="h-12 w-12 text-slate-500 mx-auto" />
            <h3 className="text-base font-bold text-white">No doctors found</h3>
            <p className="text-xs text-slate-400">Try adjusting your specialty filter or fee slider.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDoctors.map((doc) => (
              <div
                key={doc.id}
                className="rounded-2xl border border-navy-700 bg-navy-900/90 p-5 flex flex-col justify-between hover:border-navy-600 transition shadow-lg group"
              >
                <div className="space-y-3.5">
                  {/* Doctor Profile Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyanAccent-500/20 to-brand-500/20 border border-cyanAccent-500/30 flex items-center justify-center text-cyanAccent-400 font-bold text-lg shrink-0">
                        {doc.fullName.replace('Dr. ', '').charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-base group-hover:text-cyanAccent-300 transition">
                          {doc.fullName}
                        </h3>
                        <p className="text-xs text-cyanAccent-400 font-medium">{doc.specialty}</p>
                      </div>
                    </div>
                    <span className="shrink-0 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-semibold flex items-center gap-1">
                      <ShieldCheck className="h-3 w-3" />
                      Verified
                    </span>
                  </div>

                  {/* Hospital Affiliation & Registration */}
                  <div className="space-y-1.5 text-xs text-slate-300">
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <Building2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{doc.hospitalName}</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-slate-400">
                      <Award className="h-3.5 w-3.5 text-brand-400 shrink-0" />
                      <span className="font-mono text-slate-300 font-semibold">{doc.medicalCouncilRegistration}</span>
                      <span className="text-slate-400">({doc.yearsOfExperience} yrs exp)</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-slate-400">
                      <Globe className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                      <span className="truncate">{doc.languagesSpoken.join(', ')}</span>
                    </div>
                  </div>

                  {/* Next Slot & Fee Pill */}
                  <div className="p-2.5 rounded-xl bg-navy-800/80 border border-navy-700/80 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-cyanAccent-300">
                      <Clock className="h-3.5 w-3.5 text-cyanAccent-400" />
                      <span>{doc.nextAvailableSlot}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-black text-emerald-400">₹{doc.consultationFee}</span>
                      <span className="text-[10px] text-slate-400 ml-1">Fee</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Action Button */}
                <div className="pt-4 mt-4 border-t border-navy-800">
                  <button
                    onClick={() => setSelectedDoctor(doc)}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyanAccent-500 to-brand-500 hover:opacity-90 text-navy-950 font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-md shadow-cyan-500/20"
                  >
                    <span>View Profile & Book Slot</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Doctor Profile & OPD Schedule Modal */}
      <DoctorProfileModal
        doctor={selectedDoctor}
        isOpen={Boolean(selectedDoctor)}
        onClose={() => setSelectedDoctor(null)}
      />
    </div>
  );
};
