import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  CheckCircle2,
  ShieldCheck,
  MapPin,
  Ticket,
  ArrowRight,
  QrCode,
  AlertCircle,
  FileText,
  XCircle,
  Building2,
  UserCheck,
  RefreshCw,
  Download,
  AlertTriangle
} from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { Modal } from '../../components/ui/Modal.js';
import { Appointment } from '../../types/index.js';

export const AppointmentsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'UPCOMING' | 'COMPLETED' | 'CANCELLED'>('UPCOMING');
  const [selectedTicket, setSelectedTicket] = useState<Appointment | null>(null);
  const [rescheduleAppointment, setRescheduleAppointment] = useState<Appointment | null>(null);
  const [cancelModalAppointment, setCancelModalAppointment] = useState<Appointment | null>(null);

  // Sample appointments list
  const [appointments, setAppointments] = useState<Appointment[]>([
    {
      id: 'apt-001',
      bookingReference: 'MV-89210',
      doctorName: 'Dr. Ramesh Kumar',
      specialty: 'Cardiology',
      hospitalName: 'Apollo Speciality Hospital & Heart Institute',
      appointmentDate: '2026-11-15',
      appointmentTime: '04:30 PM',
      consultationFee: 600,
      status: 'CONFIRMED',
      queueTokenNumber: 14,
    },
    {
      id: 'apt-002',
      bookingReference: 'MV-77401',
      doctorName: 'Dr. Priya Sharma',
      specialty: 'Pediatrics',
      hospitalName: 'Care Community Hospital',
      appointmentDate: '2026-11-18',
      appointmentTime: '10:00 AM',
      consultationFee: 450,
      status: 'SCHEDULED',
      queueTokenNumber: 6,
    },
    {
      id: 'apt-003',
      bookingReference: 'MV-55192',
      doctorName: 'Dr. Suresh Varma',
      specialty: 'General Medicine',
      hospitalName: 'Suraksha Rural Health Center',
      appointmentDate: '2026-10-24',
      appointmentTime: '02:00 PM',
      consultationFee: 350,
      status: 'COMPLETED',
      queueTokenNumber: 9,
    },
    {
      id: 'apt-004',
      bookingReference: 'MV-31089',
      doctorName: 'Dr. Ananya Reddy',
      specialty: 'Neurology',
      hospitalName: 'Apollo Speciality Hospital & Heart Institute',
      appointmentDate: '2026-09-12',
      appointmentTime: '11:15 AM',
      consultationFee: 750,
      status: 'CANCELLED',
      queueTokenNumber: 12,
    },
  ]);

  const handleCancel = (id: string) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === id ? { ...apt, status: 'CANCELLED' } : apt))
    );
    setCancelModalAppointment(null);
  };

  const handleReschedule = (id: string, newTime: string) => {
    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === id
          ? {
              ...apt,
              appointmentDate: '2026-11-16',
              appointmentTime: newTime,
              status: 'CONFIRMED',
            }
          : apt
      )
    );
    setRescheduleAppointment(null);
  };

  const filtered = appointments.filter((apt) => {
    if (activeTab === 'UPCOMING') return apt.status === 'CONFIRMED' || apt.status === 'SCHEDULED';
    if (activeTab === 'COMPLETED') return apt.status === 'COMPLETED';
    if (activeTab === 'CANCELLED') return apt.status === 'CANCELLED';
    return true;
  });

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">Appointments & Digital Passes</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-cyanAccent-500/10 border border-cyanAccent-500/30 text-cyanAccent-400 text-xs font-semibold">
              Live Queue Integrated
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Manage your scheduled hospital consultations, download QR tokens, or reschedule appointments.
          </p>
        </div>

        <Link to="/patient/doctors">
          <Button variant="primary" size="sm">
            <span>Book New Consultation</span>
            <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-navy-700">
        {[
          { id: 'UPCOMING', label: 'Upcoming Consultations', count: appointments.filter(a => a.status === 'CONFIRMED' || a.status === 'SCHEDULED').length },
          { id: 'COMPLETED', label: 'Past Consultations', count: appointments.filter(a => a.status === 'COMPLETED').length },
          { id: 'CANCELLED', label: 'Cancelled', count: appointments.filter(a => a.status === 'CANCELLED').length },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`py-3 px-4 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-2 transition ${
              activeTab === tab.id
                ? 'border-cyanAccent-400 text-cyanAccent-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>{tab.label}</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] ${
              activeTab === tab.id ? 'bg-cyanAccent-500/20 text-cyanAccent-300' : 'bg-navy-800 text-slate-400'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Content List */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-navy-700 bg-navy-900/60 p-12 text-center space-y-3">
            <Calendar className="h-12 w-12 text-slate-500 mx-auto" />
            <h3 className="text-base font-bold text-white">No appointments found</h3>
            <p className="text-xs text-slate-400">You don't have any appointments in this category.</p>
            {activeTab !== 'UPCOMING' && (
              <button
                onClick={() => setActiveTab('UPCOMING')}
                className="px-4 py-2 rounded-xl bg-navy-800 text-cyanAccent-400 text-xs font-semibold hover:bg-navy-700 transition"
              >
                View Upcoming
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((apt) => (
              <div
                key={apt.id}
                className="rounded-2xl border border-navy-700 bg-navy-900/90 p-5 flex flex-col justify-between hover:border-navy-600 transition shadow-lg"
              >
                <div className="space-y-3.5">
                  {/* Top Bar: Booking Ref & Status */}
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-cyanAccent-400 bg-navy-800 px-2.5 py-1 rounded-lg border border-navy-700">
                      REF: {apt.bookingReference}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        apt.status === 'CONFIRMED'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : apt.status === 'SCHEDULED'
                          ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30'
                          : apt.status === 'COMPLETED'
                          ? 'bg-slate-800 text-slate-300 border border-slate-700'
                          : 'bg-red-500/10 text-red-400 border border-red-500/30'
                      }`}
                    >
                      {apt.status}
                    </span>
                  </div>

                  {/* Doctor & Hospital */}
                  <div className="space-y-1">
                    <div className="text-base font-bold text-white flex items-center gap-1.5">
                      <span>{apt.doctorName}</span>
                      <CheckCircle2 className="h-4 w-4 text-brand-400" />
                    </div>
                    <p className="text-xs text-cyanAccent-300">{apt.specialty}</p>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 pt-1">
                      <Building2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{apt.hospitalName}</span>
                    </div>
                  </div>

                  {/* Date, Time & Queue Token */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="p-2.5 rounded-xl bg-navy-800/80 border border-navy-700/80">
                      <div className="text-[11px] text-slate-400">Date & Slot</div>
                      <div className="text-xs font-bold text-white mt-0.5 flex items-center gap-1">
                        <Clock className="h-3 w-3 text-cyanAccent-400" />
                        <span>{apt.appointmentDate} at {apt.appointmentTime}</span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-navy-800/80 border border-navy-700/80">
                      <div className="text-[11px] text-slate-400">Queue Token</div>
                      <div className="text-xs font-bold text-amber-400 mt-0.5 flex items-center gap-1">
                        <Ticket className="h-3 w-3 text-amber-400" />
                        <span>Token #{apt.queueTokenNumber}</span>
                      </div>
                    </div>
                  </div>

                  {/* Fee & Payment Notice */}
                  <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                    <span>OPD Consultation Fee:</span>
                    <span className="font-bold text-emerald-400">₹{apt.consultationFee} (Pay at Reception)</span>
                  </div>
                </div>

                {/* Bottom Actions based on status */}
                <div className="pt-4 mt-4 border-t border-navy-800 flex items-center justify-between gap-2">
                  {apt.status === 'CONFIRMED' || apt.status === 'SCHEDULED' ? (
                    <>
                      <button
                        onClick={() => setSelectedTicket(apt)}
                        className="px-3 py-2 rounded-xl bg-cyanAccent-500/10 hover:bg-cyanAccent-500/20 text-cyanAccent-300 border border-cyanAccent-500/30 text-xs font-bold transition flex items-center gap-1.5"
                      >
                        <QrCode className="h-3.5 w-3.5" />
                        <span>Digital Pass</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setRescheduleAppointment(apt)}
                          className="px-3 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-300 text-xs font-medium transition"
                        >
                          Reschedule
                        </button>
                        <button
                          onClick={() => setCancelModalAppointment(apt)}
                          className="px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-medium transition"
                        >
                          Cancel
                        </button>
                      </div>
                    </>
                  ) : apt.status === 'COMPLETED' ? (
                    <>
                      <Link
                        to="/patient/records"
                        className="px-3 py-2 rounded-xl bg-brand-500/10 hover:bg-brand-500/20 text-brand-300 border border-brand-500/30 text-xs font-bold transition flex items-center gap-1.5"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>View Prescription & Records</span>
                      </Link>
                      <Link
                        to={`/patient/doctors?hospitalId=hosp-001`}
                        className="px-3 py-2 rounded-xl bg-navy-800 text-slate-300 text-xs font-medium hover:bg-navy-700 transition"
                      >
                        Book Follow-up
                      </Link>
                    </>
                  ) : (
                    <div className="text-xs text-slate-400 flex items-center gap-1">
                      <XCircle className="h-3.5 w-3.5 text-red-400" />
                      <span>Cancelled by Patient. Slot released back to hospital pool.</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Digital Pass / QR Modal */}
      {selectedTicket && (
        <Modal
          isOpen={Boolean(selectedTicket)}
          onClose={() => setSelectedTicket(null)}
          title="Hospital OPD Digital Entry Pass"
          size="md"
        >
          <div className="space-y-5 text-center">
            {/* Pass Graphic */}
            <div className="p-6 rounded-2xl border-2 border-dashed border-cyanAccent-500/40 bg-gradient-to-b from-navy-850 to-navy-950 text-left space-y-4 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-navy-700">
                <div>
                  <p className="text-[10px] text-slate-400 font-mono">TOKEN NUMBER</p>
                  <p className="text-3xl font-black text-amber-400">#{selectedTicket.queueTokenNumber}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 font-mono">BOOKING REF</p>
                  <p className="text-xs font-mono font-bold text-cyanAccent-300">{selectedTicket.bookingReference}</p>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-xs text-slate-400">Consulting Specialist</p>
                <p className="text-base font-bold text-white">{selectedTicket.doctorName}</p>
                <p className="text-xs text-cyanAccent-400">{selectedTicket.specialty}</p>
              </div>

              <div className="space-y-1">
                <p className="text-xs text-slate-400">Hospital & Room</p>
                <p className="text-xs font-bold text-white">{selectedTicket.hospitalName}</p>
                <p className="text-xs text-slate-400">OPD Floor 2 · Consultation Room 204</p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-navy-700 text-xs">
                <div>
                  <p className="text-[10px] text-slate-400">DATE & TIME</p>
                  <p className="font-bold text-white">{selectedTicket.appointmentDate} · {selectedTicket.appointmentTime}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400">CONSULTATION FEE</p>
                  <p className="font-bold text-emerald-400">₹{selectedTicket.consultationFee}</p>
                </div>
              </div>

              {/* QR Code Graphic Simulation */}
              <div className="p-4 rounded-xl bg-white text-navy-950 flex flex-col items-center justify-center space-y-2 mt-4">
                <div className="w-36 h-36 border-4 border-navy-950 p-2 flex items-center justify-center relative">
                  <QrCode className="w-full h-full text-navy-950" />
                </div>
                <span className="text-[10px] font-mono font-bold text-navy-950">
                  SCAN AT OPD ADMISSION SCANNER
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  alert('Pass downloaded as PDF for offline presentation.');
                }}
              >
                <Download className="h-4 w-4 mr-1.5" />
                <span>Save Offline Pass</span>
              </Button>
              <Button variant="primary" size="sm" onClick={() => setSelectedTicket(null)}>
                Done
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Reschedule Modal */}
      {rescheduleAppointment && (
        <Modal
          isOpen={Boolean(rescheduleAppointment)}
          onClose={() => setRescheduleAppointment(null)}
          title="Reschedule Appointment"
          size="md"
        >
          <div className="space-y-4">
            <p className="text-xs text-slate-300">
              Select a new OPD consultation slot for <strong>{rescheduleAppointment.doctorName}</strong>. Your previous slot will be released back to other waiting patients.
            </p>

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-400">Available Slots for Tomorrow (16 Nov):</span>
              <div className="grid grid-cols-2 gap-2">
                {['09:30 AM', '11:00 AM', '03:00 PM', '05:30 PM'].map((slot) => (
                  <button
                    key={slot}
                    onClick={() => handleReschedule(rescheduleAppointment.id, slot)}
                    className="p-3 rounded-xl border border-navy-700 bg-navy-800 hover:border-cyanAccent-400 hover:bg-cyanAccent-500/10 text-xs font-bold text-white transition text-center"
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <Button variant="ghost" size="sm" onClick={() => setRescheduleAppointment(null)}>
                Cancel
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Cancel Confirmation Modal */}
      {cancelModalAppointment && (
        <Modal
          isOpen={Boolean(cancelModalAppointment)}
          onClose={() => setCancelModalAppointment(null)}
          title="Confirm Appointment Cancellation"
          size="sm"
        >
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 flex items-start gap-2 text-xs">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Are you sure you want to cancel your consultation with <strong>{cancelModalAppointment.doctorName}</strong> on {cancelModalAppointment.appointmentDate}?
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Your token will be released immediately so other waiting patients can receive care.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="ghost" size="sm" onClick={() => setCancelModalAppointment(null)}>
                Keep Appointment
              </Button>
              <button
                onClick={() => handleCancel(cancelModalAppointment.id)}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs transition"
              >
                Yes, Cancel Appointment
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
