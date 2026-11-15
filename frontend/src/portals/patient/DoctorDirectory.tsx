import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, ShieldCheck, Calendar, Clock, DollarSign, Award, ArrowRight } from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { Input } from '../../components/ui/Input.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { Doctor } from '../../types/index.js';

export const DoctorDirectory: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialHospital = searchParams.get('hospitalId') || '';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('ALL');

  const specialties = ['ALL', 'Cardiology', 'Pediatrics', 'General Medicine', 'Neurology', 'Orthopedics'];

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
      hospitalName: 'Apollo City Hospital & Trauma Center',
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
      hospitalName: 'Apollo City Hospital & Trauma Center',
      hospitalId: 'hosp-001',
      nextAvailableSlot: 'Friday, 11:15 AM',
    },
  ];

  const filtered = doctors.filter((doc) => {
    const matchesSearch =
      doc.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.specialty.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.hospitalName?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesSpecialty = selectedSpecialty === 'ALL' || doc.specialty === selectedSpecialty;

    return matchesSearch && matchesSpecialty;
  });

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-xl sm:text-2xl font-extrabold text-white">Find Verified Doctors</h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Book appointments with verified medical practitioners. Transparent OPD consultation fees with zero hidden charges.
        </p>
      </div>

      {/* Search & Specialty Pills */}
      <div className="space-y-3">
        <Input
          placeholder="Search doctor by name, specialty, or affiliated hospital..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          leftIcon={<Search className="h-4 w-4" />}
        />

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {specialties.map((spec) => (
            <button
              key={spec}
              onClick={() => setSelectedSpecialty(spec)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition border ${
                selectedSpecialty === spec
                  ? 'bg-brand-500 text-slate-950 border-brand-400 shadow-md shadow-brand-500/20'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {spec}
            </button>
          ))}
        </div>
      </div>

      {/* Doctors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((doc) => (
          <Card key={doc.id} className="border-slate-800 hover:border-slate-700 bg-slate-900/60 p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-white">{doc.fullName}</h3>
                  <Badge variant="verified">
                    <ShieldCheck className="h-3 w-3 mr-1" />
                    Verified
                  </Badge>
                </div>
                <p className="text-xs font-semibold text-brand-400">{doc.specialty}</p>
                <p className="text-[11px] text-slate-400">{doc.qualifications}</p>
                <p className="text-[10px] text-slate-500 font-mono">Reg: {doc.medicalCouncilRegistration}</p>
              </div>

              <div className="text-right shrink-0">
                <p className="text-[10px] text-slate-500 uppercase font-semibold">Consultation Fee</p>
                <p className="text-lg font-bold text-white font-mono">₹{doc.consultationFee}</p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800/80 space-y-2 text-xs text-slate-400">
              <div className="flex items-center justify-between">
                <span>Hospital:</span>
                <span className="font-semibold text-slate-200">{doc.hospitalName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Languages:</span>
                <span className="text-slate-300">{doc.languagesSpoken.join(', ')}</span>
              </div>
              <div className="flex items-center justify-between text-emerald-400 font-medium">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  Next Slot:
                </span>
                <span>{doc.nextAvailableSlot}</span>
              </div>
            </div>

            <div className="pt-2">
              <Link to={`/patient/book?doctorId=${doc.id}`} className="w-full">
                <Button variant="primary" size="sm" className="w-full">
                  <span>Book Appointment</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
