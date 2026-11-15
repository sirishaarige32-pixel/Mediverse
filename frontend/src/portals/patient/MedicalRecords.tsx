import React, { useState } from 'react';
import { FileText, Shield, Lock, Eye, Download, Upload, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { MedicalRecord } from '../../types/index.js';

export const MedicalRecords: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'RECORDS' | 'CONSENT' | 'AUDIT'>('RECORDS');

  const records: MedicalRecord[] = [
    {
      id: 'rec-001',
      patientId: 'pat-1',
      recordCategory: 'PRESCRIPTION',
      clinicalSummary: 'Metformin 500mg (twice daily after meals), Atorvastatin 10mg (once daily at bedtime). Routine glycemic review in 6 weeks.',
      createdAt: '2026-11-10',
      doctorName: 'Dr. Ramesh Kumar (Cardiology)',
      hospitalName: 'Apollo City Hospital',
    },
    {
      id: 'rec-002',
      patientId: 'pat-1',
      recordCategory: 'LAB_REPORT',
      clinicalSummary: 'HbA1c: 6.8%, Fasting Blood Glucose: 118 mg/dL, Serum Creatinine: 0.9 mg/dL. Lipid Profile within normal limits.',
      createdAt: '2026-11-08',
      doctorName: 'Central Diagnostic Lab',
      hospitalName: 'Apollo City Hospital',
    },
    {
      id: 'rec-003',
      patientId: 'pat-1',
      recordCategory: 'DISCHARGE_SUMMARY',
      clinicalSummary: 'Admitted for acute gastroenteritis with mild dehydration. Managed with IV hydration and antiemetics. Stable at discharge.',
      createdAt: '2026-08-15',
      doctorName: 'Dr. Suresh Varma',
      hospitalName: 'Suraksha Rural Health Center',
    },
  ];

  const consents = [
    {
      id: 'c-001',
      doctorName: 'Dr. Ramesh Kumar',
      hospitalName: 'Apollo City Hospital',
      categories: ['PRESCRIPTION', 'LAB_REPORT'],
      purpose: 'Cardiology consultation & medication adjustment',
      grantedAt: '2026-11-10',
      expiresAt: '2026-11-24',
      status: 'ACTIVE',
    },
    {
      id: 'c-002',
      doctorName: 'Dr. Priya Sharma',
      hospitalName: 'Care Community Hospital',
      categories: ['ALL'],
      purpose: 'Pediatric records consultation',
      grantedAt: '2026-10-01',
      expiresAt: '2026-10-08',
      status: 'EXPIRED',
    },
  ];

  const auditLogs = [
    {
      id: 'log-1',
      timestamp: '2026-11-10 11:42 AM',
      actor: 'Dr. Ramesh Kumar',
      role: 'DOCTOR',
      action: 'DOCTOR_READ',
      details: 'Accessed Prescription rec-001 under Consent c-001',
      ip: '103.22.45.18',
    },
    {
      id: 'log-2',
      timestamp: '2026-11-08 09:15 AM',
      actor: 'Patient (You)',
      role: 'PATIENT',
      action: 'PATIENT_READ',
      details: 'Viewed Lab Report rec-002',
      ip: '49.207.199.112',
    },
  ];

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">Patient Medical Vault</h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Encrypted personal health records with patient-controlled consent and immutable audit logging.
          </p>
        </div>
        <Button variant="outline" size="sm" className="shrink-0">
          <Upload className="h-4 w-4" />
          <span>Upload Document</span>
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800 gap-6 text-sm font-semibold">
        {[
          { key: 'RECORDS', label: 'My Records' },
          { key: 'CONSENT', label: 'Doctor Consent (2)' },
          { key: 'AUDIT', label: 'Access Audit Trail' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`pb-3 text-xs sm:text-sm transition relative ${
              activeTab === tab.key ? 'text-brand-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
            {activeTab === tab.key && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-400 rounded-full" />
            )}
          </button>
        ))}
      </div>

      {/* Tab: RECORDS */}
      {activeTab === 'RECORDS' && (
        <div className="space-y-4">
          {records.map((rec) => (
            <Card key={rec.id} className="border-slate-800 hover:border-slate-700 bg-slate-900/60 p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="info">{rec.recordCategory.replace('_', ' ')}</Badge>
                    <span className="text-xs text-slate-400">{rec.createdAt}</span>
                  </div>
                  <h3 className="text-sm font-bold text-white">{rec.hospitalName}</h3>
                  <p className="text-xs text-slate-400">{rec.doctorName}</p>
                </div>
                <Button variant="ghost" size="sm">
                  <Eye className="h-4 w-4" />
                </Button>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs text-slate-300 leading-relaxed font-mono">
                {rec.clinicalSummary}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Tab: CONSENT */}
      {activeTab === 'CONSENT' && (
        <div className="space-y-4">
          <p className="text-xs text-slate-400">
            Doctors cannot view your records unless you grant explicit consent. You can revoke access at any time.
          </p>

          {consents.map((c) => (
            <Card key={c.id} className="p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-white">{c.doctorName}</h3>
                  <p className="text-xs text-slate-400">{c.hospitalName}</p>
                </div>
                <Badge variant={c.status === 'ACTIVE' ? 'verified' : 'neutral'}>
                  {c.status}
                </Badge>
              </div>

              <div className="text-xs text-slate-300 space-y-1">
                <p><strong>Purpose:</strong> {c.purpose}</p>
                <p><strong>Permitted Categories:</strong> {c.categories.join(', ')}</p>
                <p className="text-slate-400">Expires: {c.expiresAt}</p>
              </div>

              {c.status === 'ACTIVE' && (
                <div className="pt-2 border-t border-slate-800">
                  <Button variant="danger" size="sm">
                    Revoke Consent Immediately
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Tab: AUDIT */}
      {activeTab === 'AUDIT' && (
        <div className="space-y-3">
          <p className="text-xs text-slate-400">
            Immutable database access log. Every view or print of your medical history is cryptographically recorded.
          </p>
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 divide-y divide-slate-800/80">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-3.5 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200">{log.actor} ({log.role})</span>
                  <span className="text-[10px] text-slate-500 font-mono">{log.timestamp}</span>
                </div>
                <p className="text-slate-400">{log.details}</p>
                <p className="text-[10px] text-slate-500 font-mono">IP: {log.ip} · Action: {log.action}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
