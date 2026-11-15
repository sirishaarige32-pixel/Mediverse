import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  Building2,
  MapPin,
  Phone,
  ShieldCheck,
  Bed,
  Clock,
  UserCheck,
  ArrowRight,
  ExternalLink,
  Award
} from 'lucide-react';
import { Modal } from '../../components/ui/Modal.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { Hospital, Doctor } from '../../types/index.js';

interface HospitalDetailsModalProps {
  hospital: Hospital | null;
  isOpen: boolean;
  onClose: () => void;
}

export const HospitalDetailsModal: React.FC<HospitalDetailsModalProps> = ({ hospital, isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'DOCTORS' | 'FACILITIES'>('OVERVIEW');

  if (!hospital) return null;

  const mockDoctors: Doctor[] = [
    {
      id: 'doc-001',
      userId: 'user-doc-1',
      fullName: 'Dr. Ramesh Kumar',
      specialty: 'Cardiology',
      qualifications: 'MBBS, MD, DM (Cardiology)',
      medicalCouncilRegistration: 'KMC-99482',
      yearsOfExperience: 14,
      consultationFee: 600,
      verificationStatus: 'VERIFIED',
      languagesSpoken: ['English', 'Telugu', 'Kannada'],
      hospitalName: hospital.name,
      hospitalId: hospital.id,
      nextAvailableSlot: 'Today, 04:30 PM',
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
      hospitalName: hospital.name,
      hospitalId: hospital.id,
      nextAvailableSlot: 'Tomorrow, 11:15 AM',
    },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="lg"
      title={hospital.name}
      description={`Registration License: ${hospital.registrationNumber} · ${hospital.city}, ${hospital.state}`}
    >
      <div className="space-y-4">
        {/* Verification & Bed Count Banner */}
        <div className="p-3.5 rounded-2xl border border-navy-700 bg-navy-950/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Badge variant="verified">
              <ShieldCheck className="h-3.5 w-3.5 mr-1" />
              Verified Clinical Provider
            </Badge>
            <span className="text-xs text-slate-400">Accredited by State Medical Authority</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-2.5 py-1 rounded-lg bg-navy-800 border border-navy-700 text-xs text-center font-mono">
              <span className="text-[10px] text-slate-400 uppercase block">General</span>
              <strong className="text-emerald-400">{hospital.availableGeneralBeds} / {hospital.totalBeds}</strong>
            </div>
            <div className="px-2.5 py-1 rounded-lg bg-navy-800 border border-navy-700 text-xs text-center font-mono">
              <span className="text-[10px] text-slate-400 uppercase block">ICU</span>
              <strong className={hospital.availableIcuBeds ? 'text-emerald-400' : 'text-red-400'}>
                {hospital.availableIcuBeds} Beds
              </strong>
            </div>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-navy-700 gap-6 text-xs font-bold">
          {[
            { key: 'OVERVIEW', label: 'Hospital Overview' },
            { key: 'DOCTORS', label: `Affiliated Doctors (${mockDoctors.length})` },
            { key: 'FACILITIES', label: 'Facilities & Emergency' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`pb-2.5 transition relative ${
                activeTab === tab.key ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: OVERVIEW */}
        {activeTab === 'OVERVIEW' && (
          <div className="space-y-3.5 text-xs">
            <div className="p-3.5 rounded-xl border border-navy-700 bg-navy-850/60 space-y-2">
              <p className="font-semibold text-slate-200 flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-cyan-400" />
                <span>Verified Address</span>
              </p>
              <p className="text-slate-300">
                {hospital.addressLine}, {hospital.city}, {hospital.district}, {hospital.state} - {hospital.pinCode}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl border border-navy-700 bg-navy-850/60 space-y-1">
                <p className="text-[10px] text-slate-400 uppercase font-semibold">Reception Helpline</p>
                <a href={`tel:${hospital.phone}`} className="text-brand-300 font-bold flex items-center gap-1 hover:underline">
                  <Phone className="h-3.5 w-3.5" />
                  <span>{hospital.phone}</span>
                </a>
              </div>
              <div className="p-3.5 rounded-xl border border-navy-700 bg-navy-850/60 space-y-1">
                <p className="text-[10px] text-slate-400 uppercase font-semibold">Emergency Trauma Line</p>
                <a href={`tel:${hospital.emergencyPhone}`} className="text-red-400 font-bold flex items-center gap-1 hover:underline">
                  <Phone className="h-3.5 w-3.5" />
                  <span>{hospital.emergencyPhone || '108'}</span>
                </a>
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="font-semibold text-slate-300">Departments & Specialties</p>
              <div className="flex flex-wrap gap-1.5">
                {hospital.departments?.map((d) => (
                  <span key={d} className="px-2.5 py-1 rounded-lg text-[11px] bg-navy-800 border border-navy-700 text-slate-200">
                    {d}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: DOCTORS */}
        {activeTab === 'DOCTORS' && (
          <div className="space-y-3">
            {mockDoctors.map((doc) => (
              <div
                key={doc.id}
                className="p-3.5 rounded-xl border border-navy-700 bg-navy-850/60 flex items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-white">{doc.fullName}</h4>
                    <span className="text-[10px] text-cyan-400 font-semibold">({doc.specialty})</span>
                  </div>
                  <p className="text-[11px] text-slate-400">{doc.qualifications} · {doc.yearsOfExperience}y exp</p>
                  <p className="text-[10px] text-emerald-400">Next Slot: {doc.nextAvailableSlot}</p>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-bold text-white font-mono">₹{doc.consultationFee}</p>
                  <Link to={`/patient/book?doctorId=${doc.id}`} onClick={onClose}>
                    <Button variant="primary" size="sm" className="mt-1 text-[11px] py-1 px-2.5">
                      Book Slot
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: FACILITIES */}
        {activeTab === 'FACILITIES' && (
          <div className="space-y-3 text-xs text-slate-300">
            <div className="grid grid-cols-2 gap-2.5">
              {[
                '24/7 Emergency & Trauma Care',
                'In-house Diagnostic Pathology Lab',
                'Advanced Digital X-Ray & CT Scan',
                'Clean Surgical Operation Theaters',
                'Maternity & Neonatal ICU (NICU)',
                'Wheelchair & Ambulance Ramp Access',
              ].map((fac) => (
                <div key={fac} className="p-2.5 rounded-xl border border-navy-700 bg-navy-850/60 flex items-center gap-2">
                  <Award className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span className="text-[11px]">{fac}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
