import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Clock,
  UserCheck,
  Building2,
  CheckCircle2,
  XCircle,
  FileText,
  AlertTriangle,
  History,
  Lock,
  Eye,
  Key
} from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { Modal } from '../../components/ui/Modal.js';

interface ConsentRequest {
  id: string;
  doctorName: string;
  specialty: string;
  hospitalName: string;
  requestedAt: string;
  purpose: string;
  categories: string[];
}

interface ActiveConsent {
  id: string;
  doctorName: string;
  hospitalName: string;
  grantedAt: string;
  expiresAt: string;
  categories: string[];
  status: 'ACTIVE' | 'REVOKED' | 'EXPIRED';
}

export const ConsentManagement: React.FC = () => {
  const [pendingRequests, setPendingRequests] = useState<ConsentRequest[]>([
    {
      id: 'req-001',
      doctorName: 'Dr. Priya Sharma',
      specialty: 'Pediatrics',
      hospitalName: 'Care Community Hospital',
      requestedAt: 'Today at 02:15 PM',
      purpose: 'Pre-consultation review of child vaccination history and latest lab panel.',
      categories: ['Prescriptions', 'Diagnostic Labs'],
    },
  ]);

  const [activeConsents, setActiveConsents] = useState<ActiveConsent[]>([
    {
      id: 'cons-001',
      doctorName: 'Dr. Ramesh Kumar',
      hospitalName: 'Apollo Speciality Hospital',
      grantedAt: '15 Nov 2026, 09:30 AM',
      expiresAt: '15 Nov 2026, 09:30 PM (12 hrs remaining)',
      categories: ['Prescriptions', 'Diagnostic Labs', 'Cardiology Imaging'],
      status: 'ACTIVE',
    },
    {
      id: 'cons-002',
      doctorName: 'Dr. Suresh Varma',
      hospitalName: 'Suraksha Rural Health Center',
      grantedAt: '24 Oct 2026, 11:00 AM',
      expiresAt: '24 Oct 2026, 05:00 PM',
      categories: ['Prescriptions'],
      status: 'EXPIRED',
    },
  ]);

  const [auditLogs, setAuditLogs] = useState([
    {
      id: 'aud-001',
      timestamp: '15 Nov 2026, 10:14 AM',
      actor: 'Dr. Ramesh Kumar (Apollo)',
      action: 'READ_DOCUMENT',
      target: 'ECG Report (PDF) - ID: doc-ecg-8821',
      result: 'GRANTED',
    },
    {
      id: 'aud-002',
      timestamp: '15 Nov 2026, 09:30 AM',
      actor: 'Patient (Self)',
      action: 'CONSENT_GRANTED',
      target: 'Active Consent #cons-001 for 12 Hours',
      result: 'GRANTED',
    },
    {
      id: 'aud-003',
      timestamp: '14 Nov 2026, 04:22 PM',
      actor: 'Unknown Staff Attempt (Care Clinic)',
      action: 'READ_DOCUMENT_UNAUTHORIZED',
      target: 'Attempted read without valid consent token',
      result: 'DENIED_BLOCKED',
    },
  ]);

  const [selectedDuration, setSelectedDuration] = useState<'1_DAY' | '12_HOURS' | 'SINGLE_VISIT'>('12_HOURS');

  const handleApprove = (req: ConsentRequest) => {
    // Move from pending to active
    const newConsent: ActiveConsent = {
      id: `cons-${Date.now()}`,
      doctorName: req.doctorName,
      hospitalName: req.hospitalName,
      grantedAt: 'Just now',
      expiresAt: selectedDuration === '12_HOURS' ? 'Expires in 12 hours' : 'Expires in 24 hours',
      categories: req.categories,
      status: 'ACTIVE',
    };

    setActiveConsents([newConsent, ...activeConsents]);
    setPendingRequests(pendingRequests.filter((r) => r.id !== req.id));

    // Append to audit log
    setAuditLogs([
      {
        id: `aud-${Date.now()}`,
        timestamp: 'Just now',
        actor: 'Patient (Self)',
        action: 'CONSENT_GRANTED',
        target: `Consent granted to ${req.doctorName} (${req.categories.join(', ')})`,
        result: 'GRANTED',
      },
      ...auditLogs,
    ]);
  };

  const handleRevoke = (id: string) => {
    setActiveConsents((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: 'REVOKED' } : c))
    );

    setAuditLogs([
      {
        id: `aud-${Date.now()}`,
        timestamp: 'Just now',
        actor: 'Patient (Self)',
        action: 'CONSENT_REVOKED',
        target: `Instant revocation invoked on Consent #${id}`,
        result: 'REVOKED_SUCCESS',
      },
      ...auditLogs,
    ]);
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">Patient Consent & Privacy Control</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-400 text-xs font-semibold flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5" />
              ABDM & DISHA Compliant
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            You hold absolute sovereignty over your medical records. No doctor or hospital can access your data without your explicit approval.
          </p>
        </div>
      </div>

      {/* 1. Pending Access Requests */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Key className="h-4 w-4 text-cyanAccent-400" />
            <span>Pending Authorization Requests</span>
          </h2>
          <span className="text-xs text-amber-400 font-bold bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 rounded-full">
            {pendingRequests.length} Action Needed
          </span>
        </div>

        {pendingRequests.length === 0 ? (
          <div className="p-6 rounded-2xl border border-navy-700 bg-navy-900/60 text-center space-y-1">
            <CheckCircle2 className="h-8 w-8 text-emerald-400 mx-auto" />
            <p className="text-sm font-bold text-white">No pending access requests</p>
            <p className="text-xs text-slate-400">All data access requests have been answered.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {pendingRequests.map((req) => (
              <div
                key={req.id}
                className="rounded-2xl border border-amber-500/40 bg-gradient-to-r from-navy-900 via-navy-850 to-amber-950/20 p-5 space-y-4 shadow-lg"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-navy-700">
                  <div>
                    <h3 className="text-base font-bold text-white">{req.doctorName}</h3>
                    <p className="text-xs text-cyanAccent-300">{req.specialty} · {req.hospitalName}</p>
                  </div>
                  <span className="text-xs text-slate-400">{req.requestedAt}</span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-300">
                  <p><strong>Clinical Reason:</strong> {req.purpose}</p>
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-slate-400">Requested Records:</span>
                    {req.categories.map((c) => (
                      <span key={c} className="px-2 py-0.5 rounded-lg bg-navy-800 text-cyanAccent-300 border border-navy-700 font-mono text-[11px]">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Duration Picker */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-navy-800 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">Grant Duration:</span>
                    <select
                      value={selectedDuration}
                      onChange={(e) => setSelectedDuration(e.target.value as any)}
                      className="bg-navy-800 border border-navy-700 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-cyanAccent-400"
                    >
                      <option value="12_HOURS">12 Hours (Single OPD Session)</option>
                      <option value="1_DAY">24 Hours (Full Day)</option>
                      <option value="SINGLE_VISIT">Single View Only</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPendingRequests(pendingRequests.filter((r) => r.id !== req.id))}
                      className="px-4 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-300 text-xs font-semibold transition"
                    >
                      Deny Access
                    </button>
                    <button
                      onClick={() => handleApprove(req)}
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyanAccent-500 to-brand-500 hover:opacity-95 text-navy-950 font-bold text-xs transition shadow-md shadow-cyan-500/20"
                    >
                      Authorize & Grant Access
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Active Consents (With Instant Revoke) */}
      <div className="space-y-3">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>Active Data Consents</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeConsents.map((consent) => (
            <div
              key={consent.id}
              className="rounded-2xl border border-navy-700 bg-navy-900/90 p-5 flex flex-col justify-between space-y-4 shadow-md"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-white text-base">{consent.doctorName}</h3>
                    <p className="text-xs text-slate-400">{consent.hospitalName}</p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      consent.status === 'ACTIVE'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                        : consent.status === 'REVOKED'
                        ? 'bg-red-500/10 text-red-400 border border-red-500/30'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {consent.status}
                  </span>
                </div>

                <div className="text-xs text-slate-400 space-y-1 pt-1">
                  <p>Granted: <strong>{consent.grantedAt}</strong></p>
                  <p>Expires: <strong className="text-cyanAccent-300">{consent.expiresAt}</strong></p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {consent.categories.map((c) => (
                      <span key={c} className="px-2 py-0.5 rounded bg-navy-800 text-[10px] text-slate-300 border border-navy-700">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {consent.status === 'ACTIVE' && (
                <div className="pt-3 border-t border-navy-800 flex justify-end">
                  <button
                    onClick={() => handleRevoke(consent.id)}
                    className="px-3.5 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-semibold transition flex items-center gap-1.5"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    <span>Instant Revoke Access</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 3. Immutable Security Audit Trail */}
      <div className="rounded-2xl border border-navy-700 bg-navy-900/60 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <History className="h-4 w-4 text-cyanAccent-400" />
            <span>Immutable Record Access Audit Trail</span>
          </h2>
          <span className="text-[11px] text-slate-400 font-mono">PostgreSQL pg_audit verified</span>
        </div>

        <div className="divide-y divide-navy-800">
          {auditLogs.map((log) => (
            <div key={log.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white">{log.actor}</span>
                  <span className="text-[10px] font-mono text-slate-400">({log.action})</span>
                </div>
                <p className="text-slate-400">{log.target}</p>
              </div>

              <div className="text-right shrink-0">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    log.result === 'GRANTED'
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : log.result === 'DENIED_BLOCKED'
                      ? 'bg-red-500/10 text-red-400'
                      : 'bg-amber-500/10 text-amber-300'
                  }`}
                >
                  {log.result}
                </span>
                <p className="text-[10px] text-slate-400 mt-0.5">{log.timestamp}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
