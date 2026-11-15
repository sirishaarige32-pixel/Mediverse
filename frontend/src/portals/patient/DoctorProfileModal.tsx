import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  UserCheck,
  Building2,
  Calendar,
  Clock,
  ShieldCheck,
  Award,
  Globe,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { Modal } from '../../components/ui/Modal.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { Doctor } from '../../types/index.js';

interface DoctorProfileModalProps {
  doctor: Doctor | null;
  isOpen: boolean;
  onClose: () => void;
}

export const DoctorProfileModal: React.FC<DoctorProfileModalProps> = ({ doctor, isOpen, onClose }) => {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState<'today' | 'tomorrow' | 'dayAfter'>('today');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  if (!doctor) return null;

  const dates = [
    { id: 'today', label: 'Today', date: '15 Nov' },
    { id: 'tomorrow', label: 'Tomorrow', date: '16 Nov' },
    { id: 'dayAfter', label: 'Sunday', date: '17 Nov' },
  ];

  const slots = [
    '09:00 AM',
    '09:30 AM',
    '10:15 AM',
    '11:00 AM',
    '02:30 PM',
    '03:15 PM',
    '04:30 PM',
    '05:00 PM',
  ];

  const handleConfirmSlot = () => {
    if (!selectedTimeSlot) return;
    setBookingSuccess(true);
    setTimeout(() => {
      setBookingSuccess(false);
      onClose();
      navigate('/patient/appointments');
    }, 1200);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Doctor Credentials & OPD Schedule" size="lg">
      <div className="space-y-6">
        {/* Doctor Identity Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-navy-900 border border-navy-700">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyanAccent-500/20 to-brand-500/20 border border-cyanAccent-500/30 flex items-center justify-center text-cyanAccent-400 font-bold text-2xl shrink-0">
              {doctor.fullName.replace('Dr. ', '').charAt(0)}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white">{doctor.fullName}</h3>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                  <ShieldCheck className="h-3 w-3" />
                  Verified
                </span>
              </div>
              <p className="text-xs text-cyanAccent-300 font-medium">{doctor.specialty} Specialist</p>
              <div className="flex items-center gap-1 text-xs text-slate-400">
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                <span>{doctor.hospitalName || 'Affiliated Hospital'}</span>
              </div>
            </div>
          </div>

          <div className="text-right sm:border-l sm:border-navy-800 sm:pl-6 w-full sm:w-auto flex sm:flex-col justify-between items-center sm:items-end">
            <span className="text-xs text-slate-400">Consultation Fee</span>
            <div className="text-xl font-black text-emerald-400">₹{doctor.consultationFee}</div>
            <span className="text-[10px] text-slate-400">Per OPD Visit</span>
          </div>
        </div>

        {/* Credentials Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-navy-850 border border-navy-700/80 space-y-1">
            <div className="text-xs text-slate-400 flex items-center gap-1">
              <Award className="h-3.5 w-3.5 text-cyanAccent-400" />
              <span>Medical License (MCI/SMC)</span>
            </div>
            <p className="text-xs font-bold text-white font-mono">{doctor.medicalCouncilRegistration}</p>
            <p className="text-[10px] text-emerald-400">State Medical Council Verified</p>
          </div>

          <div className="p-3.5 rounded-xl bg-navy-850 border border-navy-700/80 space-y-1">
            <div className="text-xs text-slate-400 flex items-center gap-1">
              <UserCheck className="h-3.5 w-3.5 text-brand-400" />
              <span>Clinical Experience</span>
            </div>
            <p className="text-xs font-bold text-white">{doctor.yearsOfExperience} Years Clinical Practice</p>
            <p className="text-[10px] text-slate-400">OPD & Inpatient Care</p>
          </div>

          <div className="p-3.5 rounded-xl bg-navy-850 border border-navy-700/80 space-y-1">
            <div className="text-xs text-slate-400 flex items-center gap-1">
              <Globe className="h-3.5 w-3.5 text-amber-400" />
              <span>Languages Spoken</span>
            </div>
            <p className="text-xs font-bold text-white truncate">{doctor.languagesSpoken.join(', ')}</p>
            <p className="text-[10px] text-slate-400">Multilingual Consultation</p>
          </div>
        </div>

        {/* Qualifications Details */}
        <div className="p-4 rounded-xl bg-navy-850 border border-navy-700/80 space-y-1">
          <span className="text-xs font-bold text-slate-400">Formal Medical Degrees & Fellowships:</span>
          <p className="text-xs text-slate-200">{doctor.qualifications}</p>
        </div>

        {/* Select OPD Slot */}
        <div className="space-y-4 pt-2 border-t border-navy-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-cyanAccent-400" />
              <h4 className="text-sm font-bold text-white">Select OPD Consultation Date & Time</h4>
            </div>
            <span className="text-xs text-slate-400">Immediate Queue Token Issued</span>
          </div>

          {/* Date Picker Pills */}
          <div className="grid grid-cols-3 gap-2">
            {dates.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setSelectedDate(d.id as any);
                  setSelectedTimeSlot(null);
                }}
                className={`p-3 rounded-xl border text-center transition ${
                  selectedDate === d.id
                    ? 'border-cyanAccent-400 bg-cyanAccent-500/10 text-white'
                    : 'border-navy-700 bg-navy-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="text-xs font-semibold">{d.label}</div>
                <div className="text-xs font-mono font-bold mt-0.5">{d.date}</div>
              </button>
            ))}
          </div>

          {/* Time Slots Grid */}
          <div className="space-y-1.5">
            <span className="text-xs text-slate-400">Available OPD Slots:</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {slots.map((slot) => {
                const isSelected = selectedTimeSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedTimeSlot(slot)}
                    className={`py-2 px-3 rounded-xl border text-xs font-medium font-mono flex items-center justify-center gap-1.5 transition ${
                      isSelected
                        ? 'border-brand-400 bg-brand-500/20 text-brand-300 font-bold'
                        : 'border-navy-700 bg-navy-900 text-slate-300 hover:border-navy-600'
                    }`}
                  >
                    <Clock className="h-3 w-3" />
                    <span>{slot}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Action Confirmation Banner */}
        {bookingSuccess ? (
          <div className="p-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <div>
              <p className="text-sm font-bold">Appointment Confirmed!</p>
              <p className="text-xs">Queue Token #15 generated. Redirecting to digital ticket...</p>
            </div>
          </div>
        ) : (
          <div className="pt-2 flex items-center justify-between gap-3">
            <div className="text-xs text-slate-400">
              {selectedTimeSlot ? (
                <span className="text-slate-200">
                  Selected: <strong className="text-cyanAccent-300">{selectedTimeSlot}</strong> ({dates.find(d => d.id === selectedDate)?.date})
                </span>
              ) : (
                'Select a time slot to proceed'
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={!selectedTimeSlot}
                onClick={handleConfirmSlot}
              >
                <span>Confirm & Generate Token</span>
                <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
