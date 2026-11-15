import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Calendar, Clock, CheckCircle2, ShieldCheck, MapPin, Ticket, ArrowLeft, ArrowRight } from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { Alert } from '../../components/ui/Alert.js';

export const AppointmentBooking: React.FC = () => {
  const [searchParams] = useSearchParams();
  const doctorId = searchParams.get('doctorId') || 'doc-001';

  const [selectedDate, setSelectedDate] = useState('2026-11-20');
  const [selectedSlot, setSelectedSlot] = useState<string | null>('10:00 AM');
  const [isBooked, setIsBooked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [bookingRef, setBookingRef] = useState<string | null>(null);

  const dates = [
    { date: '2026-11-20', day: 'Today', label: '20 Nov (Fri)' },
    { date: '2026-11-21', day: 'Tomorrow', label: '21 Nov (Sat)' },
    { date: '2026-11-23', day: 'Monday', label: '23 Nov (Mon)' },
  ];

  const slots = [
    { time: '09:00 AM', available: true },
    { time: '09:30 AM', available: true },
    { time: '10:00 AM', available: true },
    { time: '10:30 AM', available: false },
    { time: '11:00 AM', available: true },
    { time: '11:30 AM', available: true },
    { time: '04:00 PM', available: true },
    { time: '04:30 PM', available: true },
  ];

  const handleConfirmBooking = () => {
    setIsLoading(true);
    setTimeout(() => {
      const generatedRef = 'MV-BK-' + Math.floor(100000 + Math.random() * 900000);
      setBookingRef(generatedRef);
      setIsBooked(true);
      setIsLoading(false);
    }, 600);
  };

  if (isBooked && bookingRef) {
    return (
      <div className="max-w-xl mx-auto space-y-6 py-6 pb-20 md:pb-8">
        <Card className="border-brand-500/40 bg-gradient-to-b from-brand-950/20 to-slate-900/80 p-6 text-center space-y-5">
          <div className="h-16 w-16 mx-auto rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-white">Booking Confirmed!</h2>
            <p className="text-xs text-slate-400">
              Your appointment has been registered with the hospital OPD queue system.
            </p>
          </div>

          {/* Digital Ticket */}
          <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-950/70 p-5 text-left space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <p className="text-[10px] text-slate-500 uppercase font-semibold">Booking ID</p>
                <p className="text-base font-mono font-bold text-brand-400">{bookingRef}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-slate-500 uppercase font-semibold">Queue Token</p>
                <p className="text-xl font-mono font-extrabold text-amber-400">#08</p>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <p className="text-slate-200 font-semibold text-sm">Dr. Ramesh Kumar (Cardiology)</p>
              <p className="text-slate-400">Apollo City Hospital & Trauma Center</p>
              <div className="flex items-center gap-4 text-slate-300 pt-1">
                <span>Date: <strong>Friday, 20 Nov 2026</strong></span>
                <span>Time: <strong>{selectedSlot}</strong></span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span>Consultation Fee:</span>
              <span className="text-white font-bold font-mono">₹600 (Pay at OPD Reception)</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link to="/patient/queue" className="flex-1">
              <Button variant="primary" className="w-full">
                <span>Track Live Queue Radar</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/patient" className="flex-1">
              <Button variant="outline" className="w-full">
                Back to Home
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Back button */}
      <Link to="/patient/doctors" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Doctors</span>
      </Link>

      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-extrabold text-white">Select Appointment Slot</h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Dr. Ramesh Kumar · Apollo City Hospital & Trauma Center
        </p>
      </div>

      {/* Date Picker */}
      <Card className="p-5 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">1. Select Date</h3>
        <div className="grid grid-cols-3 gap-2">
          {dates.map((d) => (
            <button
              key={d.date}
              onClick={() => setSelectedDate(d.date)}
              className={`p-3 rounded-xl border text-center transition ${
                selectedDate === d.date
                  ? 'border-brand-500 bg-brand-500/15 text-brand-300 font-bold'
                  : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700'
              }`}
            >
              <p className="text-xs">{d.day}</p>
              <p className="text-sm font-semibold text-slate-200 mt-0.5">{d.label.split(' ')[0]} {d.label.split(' ')[1]}</p>
            </button>
          ))}
        </div>
      </Card>

      {/* Slot Picker */}
      <Card className="p-5 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">2. Select Time Slot</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {slots.map((s) => (
            <button
              key={s.time}
              disabled={!s.available}
              onClick={() => setSelectedSlot(s.time)}
              className={`p-3 rounded-xl border text-center text-xs font-semibold transition ${
                !s.available
                  ? 'border-slate-800/40 bg-slate-950/40 text-slate-600 line-through cursor-not-allowed'
                  : selectedSlot === s.time
                  ? 'border-brand-500 bg-brand-500/20 text-brand-300 font-bold shadow-md shadow-brand-500/20'
                  : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-700'
              }`}
            >
              {s.time}
            </button>
          ))}
        </div>
      </Card>

      {/* Summary & Confirm */}
      <Card className="p-5 space-y-4 border-brand-500/20 bg-slate-900/80">
        <div className="flex items-center justify-between text-xs pb-3 border-b border-slate-800">
          <span className="text-slate-400">Consultation Fee</span>
          <span className="text-base font-bold text-white font-mono">₹600</span>
        </div>
        <p className="text-[11px] text-slate-400">
          * Fee is collected directly at hospital reception during check-in. MediVerse AI does not charge patients any booking surcharge.
        </p>
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          disabled={!selectedSlot}
          isLoading={isLoading}
          onClick={handleConfirmBooking}
        >
          <span>Confirm OPD Appointment</span>
          <ArrowRight className="h-4 w-4" />
        </Button>
      </Card>
    </div>
  );
};
