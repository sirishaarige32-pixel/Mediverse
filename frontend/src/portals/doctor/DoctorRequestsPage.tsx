import React, { useState } from 'react';
import {
  ClipboardList,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Plus,
  ShieldCheck,
  X
} from 'lucide-react';

interface LeaveRequest {
  id: string;
  startDate: string;
  endDate: string;
  reason: string;
  affectedAppointments: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  adminDecisionNotes?: string;
  submittedAt: string;
}

const MOCK_LEAVES: LeaveRequest[] = [
  {
    id: 'lr-1',
    startDate: '2026-11-25',
    endDate: '2026-11-26',
    reason: 'Attending All-India Cardiology Summit 2026 (Annual Conference)',
    affectedAppointments: 8,
    status: 'APPROVED',
    adminDecisionNotes: 'Approved by Medical Superintendent Dr. Rao. Appointments transitioned to NEEDS_RESCHEDULING without data loss.',
    submittedAt: '2026-11-15 11:30'
  },
  {
    id: 'lr-2',
    startDate: '2026-12-05',
    endDate: '2026-12-07',
    reason: 'Personal Family Leave',
    affectedAppointments: 12,
    status: 'PENDING',
    submittedAt: '2026-11-18 08:20'
  }
];

export const DoctorRequestsPage: React.FC = () => {
  const [leaves, setLeaves] = useState<LeaveRequest[]>(MOCK_LEAVES);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [successBanner, setSuccessBanner] = useState('');

  const handleSubmitLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !reason) return;

    const newLeave: LeaveRequest = {
      id: `lr-${Date.now()}`,
      startDate,
      endDate: endDate || startDate,
      reason,
      affectedAppointments: 6,
      status: 'PENDING',
      submittedAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
    };

    setLeaves([newLeave, ...leaves]);
    setIsModalOpen(false);
    setStartDate('');
    setEndDate('');
    setReason('');
    setSuccessBanner(
      'Leave request dispatched to Hospital Administration. Once approved, affected booking slots will automatically trigger rescheduling notices.'
    );
    setTimeout(() => setSuccessBanner(''), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
            <ClipboardList className="h-6 w-6 text-cyan-400" />
            Schedule Modification & Leave Requests
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Submit planned leave applications and track hospital administrative approvals.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 text-navy-950 font-extrabold text-xs shadow-glow-cyan transition hover:from-cyan-400 hover:to-emerald-300"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Apply for Leave</span>
        </button>
      </div>

      {successBanner && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fade-in shadow-glow-emerald">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <span>{successBanner}</span>
        </div>
      )}

      {/* Requests History List */}
      <div className="space-y-4">
        {leaves.map((lr) => (
          <div
            key={lr.id}
            className="rounded-2xl bg-navy-900 border border-navy-700 p-5 space-y-4 shadow-xl"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Calendar className="h-5 w-5 text-cyan-400" />
                <span className="text-sm font-bold text-white">
                  {lr.startDate} {lr.endDate !== lr.startDate ? `to ${lr.endDate}` : ''}
                </span>
              </div>

              <span
                className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${
                  lr.status === 'APPROVED'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                    : lr.status === 'PENDING'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                    : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                }`}
              >
                {lr.status}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-navy-950 border border-navy-800 text-xs space-y-2">
              <div className="text-slate-300">
                <span className="text-slate-500 font-bold">Reason: </span>
                {lr.reason}
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-navy-900">
                <span>Affected Bookings: {lr.affectedAppointments} slots</span>
                <span>Submitted: {lr.submittedAt}</span>
              </div>
            </div>

            {lr.adminDecisionNotes && (
              <div className="p-3 rounded-xl bg-cyan-950/20 border border-cyan-500/30 text-xs text-cyan-300">
                <span className="font-bold">Admin Resolution: </span>
                {lr.adminDecisionNotes}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Apply Leave Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm animate-fade-in">
          <form
            onSubmit={handleSubmitLeave}
            className="w-full max-w-md rounded-2xl bg-navy-900 border border-navy-700 p-6 space-y-4 shadow-2xl relative"
          >
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Apply for OPD Leave</h3>
                <p className="text-xs text-slate-400">Submit date range for hospital approval</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Start Date *</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Reason for Leave *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. Medical conference, CME program, personal emergency..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-500/30 text-amber-300 text-[11px]">
                Upon approval, affected patient appointments will be marked as NEEDS_RESCHEDULING without data loss.
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-navy-800 hover:bg-navy-750 text-xs font-bold text-slate-300 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-navy-950 text-xs font-extrabold shadow-glow-cyan transition"
              >
                Submit Application
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
