import React, { useState } from 'react';
import {
  ShieldAlert,
  Search,
  Filter,
  Clock,
  User,
  Activity,
  FileCode,
  ShieldCheck,
  Lock
} from 'lucide-react';

interface AuditLogEntry {
  id: string;
  eventType: string;
  actor: string;
  actorRole: string;
  ipAddress: string;
  details: string;
  status: 'SUCCESS' | 'DENIED' | 'FLAGGED';
  timestamp: string;
}

const MOCK_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'aud-1',
    eventType: 'MEDICAL_RECORD_ACCESS',
    actor: 'Dr. Srinivas Rao',
    actorRole: 'DOCTOR',
    ipAddress: '192.168.1.104',
    details: 'Accessed EHR record #mr-1 for patient Ramesh Varma under active consent token #cid-8821.',
    status: 'SUCCESS',
    timestamp: '2026-11-18 09:16:22'
  },
  {
    id: 'aud-2',
    eventType: 'UNAUTHORIZED_RECORD_READ',
    actor: 'Dr. External Tester',
    actorRole: 'DOCTOR',
    ipAddress: '49.207.181.22',
    details: 'Access blocked: Doctor does not have active consent grant for patient #pat-2.',
    status: 'DENIED',
    timestamp: '2026-11-18 08:44:10'
  },
  {
    id: 'aud-3',
    eventType: 'LAB_REPORT_SIGN_OFF',
    actor: 'Dr. Suresh Verma',
    actorRole: 'LAB_SUPERVISOR',
    ipAddress: '192.168.1.120',
    details: 'Digitally signed version 2.0 of lab order #LAB-2026-0892. NABL cryptographic cert stamped.',
    status: 'SUCCESS',
    timestamp: '2026-11-18 08:40:05'
  },
  {
    id: 'aud-4',
    eventType: 'HOSPITAL_LEAVE_APPROVAL',
    actor: 'Admin Medical Sup.',
    actorRole: 'HOSPITAL_ADMIN',
    ipAddress: '192.168.1.10',
    details: 'Approved leave for Dr. Ramesh Kumar. Triggered automated rescheduling safeguard for 8 appointments.',
    status: 'SUCCESS',
    timestamp: '2026-11-18 07:15:33'
  },
  {
    id: 'aud-5',
    eventType: 'EMERGENCY_SOS_TRIGGERED',
    actor: 'Patient App User #pat-9',
    actorRole: 'PATIENT',
    ipAddress: '106.51.78.14',
    details: 'Emergency SOS beacon dispatched to Apollo Jubilee Hills Emergency Command. Lat/Long relayed.',
    status: 'SUCCESS',
    timestamp: '2026-11-18 06:22:18'
  }
];

export const AuditTrailViewer: React.FC = () => {
  const [logs] = useState<AuditLogEntry[]>(MOCK_AUDIT_LOGS);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filtered = logs.filter((log) => {
    const matchesSearch =
      log.eventType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.actor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.ipAddress.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || log.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
          <ShieldAlert className="h-6 w-6 text-cyan-400" />
          Security Audit Trail & Clinical Access Logs
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Append-only, immutable PostgreSQL security ledger tracking all consent validations and access events.
        </p>
      </div>

      {/* Filter and Search */}
      <div className="p-4 rounded-2xl bg-navy-900 border border-navy-700 space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-md">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by event type, actor, IP, details..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-xs text-slate-300 focus:outline-none focus:border-cyan-500"
          >
            <option value="ALL">All Outcomes</option>
            <option value="SUCCESS">SUCCESS (Allowed)</option>
            <option value="DENIED">DENIED (Security Block)</option>
          </select>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="rounded-2xl bg-navy-900 border border-navy-700 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-navy-950/70 text-[11px] font-extrabold uppercase text-slate-400 border-b border-navy-700">
              <tr>
                <th className="py-3 px-4">Event Type</th>
                <th className="py-3 px-4">Actor & Role</th>
                <th className="py-3 px-4">Client IP</th>
                <th className="py-3 px-4">Audit Details</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4 text-right">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-navy-800/40 transition">
                  <td className="py-3.5 px-4 font-mono font-bold text-cyan-300">
                    {log.eventType}
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-white">{log.actor}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{log.actorRole}</div>
                  </td>

                  <td className="py-3.5 px-4 font-mono text-slate-400">
                    {log.ipAddress}
                  </td>

                  <td className="py-3.5 px-4 text-slate-300 max-w-sm">
                    {log.details}
                  </td>

                  <td className="py-3.5 px-4 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                    {log.timestamp}
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                        log.status === 'SUCCESS'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
