import React, { useState } from 'react';
import {
  Calendar,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  User,
  Phone,
  FileText,
  Eye,
  Building2
} from 'lucide-react';
import { Appointment } from '../../types/index.js';

const MOCK_ROSTER: Appointment[] = [
  {
    id: 'apt-101',
    bookingReference: 'BK-2026-901',
    doctorName: 'Dr. Srinivas Rao',
    specialty: 'Cardiology',
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
    appointmentDate: '2026-11-18',
    appointmentTime: '04:00 PM',
    consultationFee: 800,
    status: 'COMPLETED',
    queueTokenNumber: 11
  },
  {
    id: 'apt-102',
    bookingReference: 'BK-2026-902',
    doctorName: 'Dr. Srinivas Rao',
    specialty: 'Cardiology',
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
    appointmentDate: '2026-11-18',
    appointmentTime: '04:15 PM',
    consultationFee: 800,
    status: 'IN_CONSULTATION',
    queueTokenNumber: 12
  },
  {
    id: 'apt-103',
    bookingReference: 'BK-2026-903',
    doctorName: 'Dr. Srinivas Rao',
    specialty: 'Cardiology',
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
    appointmentDate: '2026-11-18',
    appointmentTime: '04:30 PM',
    consultationFee: 800,
    status: 'CONFIRMED',
    queueTokenNumber: 13
  },
  {
    id: 'apt-104',
    bookingReference: 'BK-2026-904',
    doctorName: 'Dr. Srinivas Rao',
    specialty: 'Cardiology',
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
    appointmentDate: '2026-11-18',
    appointmentTime: '04:45 PM',
    consultationFee: 800,
    status: 'CONFIRMED',
    queueTokenNumber: 14
  },
  {
    id: 'apt-105',
    bookingReference: 'BK-2026-910',
    doctorName: 'Dr. Srinivas Rao',
    specialty: 'Cardiology',
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
    appointmentDate: '2026-11-19',
    appointmentTime: '10:00 AM',
    consultationFee: 800,
    status: 'CONFIRMED',
    queueTokenNumber: 1
  }
];

export const DoctorConsultationsRoster: React.FC = () => {
  const [appointments] = useState<Appointment[]>(MOCK_ROSTER);
  const [selectedDate, setSelectedDate] = useState('2026-11-18');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filtered = appointments.filter((apt) => {
    const matchesDate = !selectedDate || apt.appointmentDate === selectedDate;
    const matchesStatus = statusFilter === 'ALL' || apt.status === statusFilter;
    return matchesDate && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
            <Calendar className="h-6 w-6 text-cyan-400" />
            Consultations Roster
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Confirmed patient booking slots, consultation status, and daily clinic schedule.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 rounded-xl bg-navy-900 border border-navy-700 text-xs text-white focus:outline-none focus:border-cyan-500"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-navy-900 border border-navy-700 text-xs text-slate-300 focus:outline-none focus:border-cyan-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="IN_CONSULTATION">In Consultation</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>
      </div>

      {/* Roster Table */}
      <div className="rounded-2xl bg-navy-900 border border-navy-700 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-navy-950/70 text-[11px] font-extrabold uppercase text-slate-400 border-b border-navy-700">
              <tr>
                <th className="py-3 px-4">Ref #</th>
                <th className="py-3 px-4">Date & Time Slot</th>
                <th className="py-3 px-4">Token #</th>
                <th className="py-3 px-4">Consultation Fee</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No scheduled consultations found for this date and filter.
                  </td>
                </tr>
              ) : (
                filtered.map((apt) => (
                  <tr key={apt.id} className="hover:bg-navy-800/40 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-white">
                      {apt.bookingReference}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-200">{apt.appointmentTime}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{apt.appointmentDate}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded font-mono font-bold bg-navy-950 text-cyan-300 border border-navy-800">
                        #{apt.queueTokenNumber}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-slate-300">
                      ₹{apt.consultationFee}
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                          apt.status === 'COMPLETED'
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                            : apt.status === 'IN_CONSULTATION'
                            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
                            : 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                        }`}
                      >
                        {apt.status.replace(/_/g, ' ')}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => alert(`Viewing clinical record for ${apt.bookingReference}`)}
                        className="px-2.5 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-750 text-slate-300 text-[11px] font-bold transition"
                      >
                        Case Notes
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
