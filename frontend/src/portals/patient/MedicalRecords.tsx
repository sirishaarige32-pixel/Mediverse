import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Shield,
  Lock,
  Eye,
  Download,
  Upload,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  History,
  ShieldCheck,
  Building2,
  Calendar,
  ArrowRight
} from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { Modal } from '../../components/ui/Modal.js';
import { MedicalRecord } from '../../types/index.js';

export const MedicalRecords: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'RECORDS' | 'AUDIT'>('RECORDS');
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const [records, setRecords] = useState<MedicalRecord[]>([
    {
      id: 'rec-001',
      patientId: 'pat-1',
      recordCategory: 'PRESCRIPTION',
      clinicalSummary: 'Tab. Telmisartan 40mg (once daily after breakfast), Tab. Rosuvastatin 10mg (once daily at bedtime). Routine blood pressure review in 4 weeks.',
      createdAt: '2026-11-10',
      doctorName: 'Dr. Ramesh Kumar (Cardiology)',
      hospitalName: 'Apollo Speciality Hospital',
    },
    {
      id: 'rec-002',
      patientId: 'pat-1',
      recordCategory: 'LAB_REPORT',
      clinicalSummary: 'HbA1c: 6.4%, Fasting Blood Glucose: 104 mg/dL, Total Cholesterol: 182 mg/dL, Serum Creatinine: 0.9 mg/dL. Normal renal function.',
      createdAt: '2026-11-08',
      doctorName: 'Central Diagnostic Lab',
      hospitalName: 'Apollo Speciality Hospital',
    },
    {
      id: 'rec-003',
      patientId: 'pat-1',
      recordCategory: 'IMAGING',
      clinicalSummary: '12-Lead Electrocardiogram (ECG): Normal sinus rhythm at 72 bpm. Normal axis, no acute ischemic ST-T changes. QTc 410 ms.',
      createdAt: '2026-10-14',
      doctorName: 'Dr. Ramesh Kumar',
      hospitalName: 'Apollo Speciality Hospital',
    },
    {
      id: 'rec-004',
      patientId: 'pat-1',
      recordCategory: 'DISCHARGE_SUMMARY',
      clinicalSummary: 'Admitted for acute gastroenteritis with moderate dehydration. Treated with IV fluids and antiemetics. Hemodynamically stable at discharge.',
      createdAt: '2026-08-15',
      doctorName: 'Dr. Suresh Varma',
      hospitalName: 'Suraksha Rural Health Center',
    },
  ]);

  const auditLogs = [
    {
      id: 'log-1',
      timestamp: '15 Nov 2026, 10:14 AM',
      actor: 'Dr. Ramesh Kumar',
      role: 'DOCTOR',
      action: 'DOCTOR_READ',
      details: 'Accessed ECG Imaging rec-003 under Active Consent #cons-001',
      ip: '103.22.45.18',
    },
    {
      id: 'log-2',
      timestamp: '10 Nov 2026, 04:30 PM',
      actor: 'Dr. Ramesh Kumar',
      role: 'DOCTOR',
      action: 'DOCTOR_WRITE',
      details: 'Issued Prescription rec-001',
      ip: '103.22.45.18',
    },
    {
      id: 'log-3',
      timestamp: '08 Nov 2026, 09:15 AM',
      actor: 'Patient (Self)',
      role: 'PATIENT',
      action: 'PATIENT_READ',
      details: 'Viewed Lab Report rec-002',
      ip: '49.207.199.112',
    },
  ];

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">Patient Medical Records Vault</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-cyanAccent-500/10 border border-cyanAccent-500/30 text-cyanAccent-400 text-xs font-semibold">
              AES-256 Encrypted
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Secure, patient-owned health records. All accesses are signed with immutable cryptographic audit events.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link to="/patient/consent">
            <button className="px-3 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-cyanAccent-300 border border-navy-700 text-xs font-bold transition flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-brand-400" />
              <span>Manage Consent (1 Pending)</span>
            </button>
          </Link>
          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyanAccent-500 to-brand-500 hover:opacity-95 text-navy-950 font-bold text-xs transition flex items-center gap-1.5 shadow"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Upload Document</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-navy-700">
        {[
          { key: 'RECORDS', label: 'My Clinical Records', count: records.length },
          { key: 'AUDIT', label: 'Immutable Audit Trail', count: auditLogs.length },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`py-3 px-4 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-2 transition ${
              activeTab === tab.key
                ? 'border-cyanAccent-400 text-cyanAccent-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>{tab.label}</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] ${
              activeTab === tab.key ? 'bg-cyanAccent-500/20 text-cyanAccent-300' : 'bg-navy-800 text-slate-400'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Tab: RECORDS */}
      {activeTab === 'RECORDS' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {records.map((rec) => (
            <div
              key={rec.id}
              className="rounded-2xl border border-navy-700 bg-navy-900/90 p-5 space-y-3.5 shadow-lg flex flex-col justify-between hover:border-navy-600 transition"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-cyanAccent-500/10 border border-cyanAccent-500/30 text-cyanAccent-400 font-mono text-[10px] font-bold">
                        {rec.recordCategory}
                      </span>
                      <span className="text-xs text-slate-400">{rec.createdAt}</span>
                    </div>
                    <h3 className="text-sm font-bold text-white">{rec.hospitalName}</h3>
                    <p className="text-xs text-slate-300">{rec.doctorName}</p>
                  </div>

                  <button
                    onClick={() => setSelectedRecord(rec)}
                    className="p-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-cyanAccent-400 border border-navy-700 transition"
                    title="View Document"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                </div>

                <div className="p-3.5 rounded-xl bg-navy-850 border border-navy-800 text-xs text-slate-300 leading-relaxed font-mono">
                  {rec.clinicalSummary}
                </div>
              </div>

              <div className="pt-3 border-t border-navy-800 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1 text-[11px]">
                  <Lock className="h-3 w-3 text-emerald-400" />
                  <span>Tamper-evident hash verified</span>
                </span>
                <button
                  onClick={() => alert(`Downloading signed copy of ${rec.recordCategory} (${rec.id})...`)}
                  className="text-cyanAccent-400 hover:underline flex items-center gap-1 font-semibold"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download PDF</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab: AUDIT */}
      {activeTab === 'AUDIT' && (
        <div className="rounded-2xl border border-navy-700 bg-navy-900/90 p-5 space-y-4 shadow-lg">
          <div className="flex items-center justify-between pb-3 border-b border-navy-700">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <History className="h-4 w-4 text-cyanAccent-400" />
                <span>Cryptographic Medical Record Access Trail</span>
              </h3>
              <p className="text-xs text-slate-400">
                Every file read, download, or write is registered immutably in PostgreSQL audit log tables.
              </p>
            </div>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
              Audited by SHA-256
            </span>
          </div>

          <div className="divide-y divide-navy-800">
            {auditLogs.map((log) => (
              <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{log.actor}</span>
                    <span className="text-[10px] bg-navy-800 text-slate-300 px-1.5 py-0.5 rounded border border-navy-700 font-mono">
                      {log.role}
                    </span>
                    <span className="text-[11px] text-cyanAccent-400 font-mono font-bold">
                      {log.action}
                    </span>
                  </div>
                  <p className="text-slate-400">{log.details}</p>
                </div>

                <div className="text-left sm:text-right shrink-0">
                  <p className="text-slate-300 font-medium">{log.timestamp}</p>
                  <p className="text-[10px] text-slate-500 font-mono">IP: {log.ip}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Document View Modal */}
      {selectedRecord && (
        <Modal
          isOpen={Boolean(selectedRecord)}
          onClose={() => setSelectedRecord(null)}
          title={`Clinical Document: ${selectedRecord.recordCategory}`}
          size="md"
        >
          <div className="space-y-4 text-xs">
            <div className="p-3 rounded-xl bg-navy-800 border border-navy-700 space-y-1">
              <p className="font-bold text-white">{selectedRecord.hospitalName}</p>
              <p className="text-slate-400">{selectedRecord.doctorName} · {selectedRecord.createdAt}</p>
            </div>

            <div className="p-4 rounded-xl bg-navy-850 border border-navy-800 space-y-2">
              <span className="text-slate-400 font-semibold">Doctor Clinical Notes:</span>
              <p className="text-slate-200 leading-relaxed font-mono">{selectedRecord.clinicalSummary}</p>
            </div>

            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Digital signature verified by hospital Medical Council cryptographic authority.</span>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" size="sm" onClick={() => setSelectedRecord(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  alert('Downloading encrypted copy...');
                  setSelectedRecord(null);
                }}
              >
                <Download className="h-3.5 w-3.5 mr-1" />
                <span>Download PDF</span>
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Upload Document Modal */}
      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        title="Upload Medical Record to Vault"
        size="md"
      >
        <div className="space-y-4 text-xs">
          <p className="text-slate-300">
            Upload lab reports, discharge summaries, or previous prescriptions. Documents are encrypted on upload with client-side keys.
          </p>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Document Category</label>
            <select className="w-full px-3 py-2 rounded-xl bg-navy-800 border border-navy-700 text-white focus:outline-none focus:border-cyanAccent-400">
              <option value="LAB_REPORT">Diagnostic Lab Report</option>
              <option value="PRESCRIPTION">Prescription Slip</option>
              <option value="IMAGING">Imaging (X-Ray, ECG, MRI)</option>
              <option value="DISCHARGE_SUMMARY">Hospital Discharge Summary</option>
              <option value="VACCINATION">Vaccination Certificate</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">File Attachment (PDF, JPG, PNG)</label>
            <div className="border-2 border-dashed border-navy-700 hover:border-cyanAccent-400 rounded-xl p-6 text-center cursor-pointer transition">
              <Upload className="h-8 w-8 text-cyanAccent-400 mx-auto mb-2" />
              <p className="text-slate-300 font-semibold">Click to browse or drop document here</p>
              <p className="text-[10px] text-slate-500 mt-1">Up to 25 MB · AES-256 encrypted</p>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-navy-700">
            <Button variant="ghost" size="sm" onClick={() => setIsUploadModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                alert('Document uploaded and encrypted in vault.');
                setIsUploadModalOpen(false);
              }}
            >
              Upload to Secure Vault
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
