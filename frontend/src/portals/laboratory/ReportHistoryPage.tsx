import React, { useState } from 'react';
import {
  History,
  ShieldCheck,
  FileText,
  Clock,
  ArrowRight,
  GitCommit,
  User,
  Search,
  CheckCircle2,
  FileCode
} from 'lucide-react';

interface VersionItem {
  versionNumber: number;
  timestamp: string;
  actorName: string;
  actorRole: string;
  changeSummary: string;
  verificationSource: string;
  sha256Hash: string;
}

interface ReportAuditTrail {
  reportId: string;
  patientName: string;
  testName: string;
  orderNumber: string;
  versions: VersionItem[];
}

const MOCK_HISTORY: ReportAuditTrail[] = [
  {
    reportId: 'rec-101',
    patientName: 'Sunita Sharma',
    testName: 'HbA1c & Fasting Lipid Panel',
    orderNumber: 'LAB-2026-0892',
    versions: [
      {
        versionNumber: 2,
        timestamp: '2026-11-18 08:40',
        actorName: 'Dr. Suresh Verma, MD (Pathologist)',
        actorRole: 'LAB_SUPERVISOR',
        changeSummary: 'Finalized clinical interpretation and signed digital NABL cryptographic certificate.',
        verificationSource: 'HOSPITAL_VERIFIED',
        sha256Hash: '9a8f2c31e98b049d587216a73c14f08e7b165c71d2e8b91c49e218903b41fae2'
      },
      {
        versionNumber: 1,
        timestamp: '2026-11-18 07:45',
        actorName: 'Phlebotomist K. Kumar',
        actorRole: 'LAB_TECHNICIAN',
        changeSummary: 'Initial automated analyzer data import from Cobas c501 analyzer.',
        verificationSource: 'PENDING_VERIFICATION',
        sha256Hash: '4f23b8192a7e945c2018ea1b0981e7f620584b1279a0cf83112c8230b42c4819'
      }
    ]
  },
  {
    reportId: 'rec-102',
    patientName: 'Deepa Iyer',
    testName: 'Thyroid Stimulating Hormone (TSH, Ultrasensitive)',
    orderNumber: 'LAB-2026-0890',
    versions: [
      {
        versionNumber: 1,
        timestamp: '2026-11-17 15:30',
        actorName: 'Dr. Ritu Chawla, MD (Biochemistry)',
        actorRole: 'LAB_SUPERVISOR',
        changeSummary: 'Direct import & verified sign-off from Beckman Coulter Access 2 immunoassay analyzer.',
        verificationSource: 'LABORATORY_INTEGRATED',
        sha256Hash: 'c7482910fa8394e1b02938472910fa83c7482910fa8394e1b02938472910fa83'
      }
    ]
  }
];

export const ReportHistoryPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [historyList] = useState<ReportAuditTrail[]>(MOCK_HISTORY);

  const filtered = historyList.filter((item) => {
    return (
      item.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.testName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.orderNumber.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
          <History className="h-6 w-6 text-cyan-400" />
          Diagnostic Report Versioning & Audit Trail
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Immutable cryptographic version ledger meeting ABDM Section 4.2 and NABL ISO 15189 compliance standards.
        </p>
      </div>

      {/* Search Bar */}
      <div className="p-4 rounded-2xl bg-navy-900 border border-navy-700">
        <div className="relative max-w-md">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search report version history..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* History Cards */}
      <div className="space-y-6">
        {filtered.map((item) => (
          <div
            key={item.reportId}
            className="rounded-2xl bg-navy-900 border border-navy-700 p-6 space-y-5 shadow-xl"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-navy-800 gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-white">#{item.orderNumber}</span>
                  <span className="text-xs text-slate-400">• Patient:</span>
                  <span className="text-xs font-bold text-white">{item.patientName}</span>
                </div>
                <h3 className="text-sm font-bold text-cyan-300 mt-0.5">{item.testName}</h3>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-navy-800 text-slate-300 border border-navy-700">
                  {item.versions.length} Version{item.versions.length > 1 ? 's' : ''} on Ledger
                </span>
              </div>
            </div>

            {/* Version Timeline */}
            <div className="space-y-4">
              {item.versions.map((ver, idx) => (
                <div key={ver.versionNumber} className="flex items-start gap-4 text-xs">
                  <div className="flex flex-col items-center">
                    <div
                      className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs ${
                        idx === 0
                          ? 'bg-emerald-500 text-navy-950 shadow-glow-emerald'
                          : 'bg-navy-800 text-slate-400 border border-navy-700'
                      }`}
                    >
                      v{ver.versionNumber}
                    </div>
                    {idx < item.versions.length - 1 && (
                      <div className="w-0.5 h-16 bg-navy-800 my-1"></div>
                    )}
                  </div>

                  <div className="flex-1 p-4 rounded-xl bg-navy-950 border border-navy-800 space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">
                          Version {ver.versionNumber}.0
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                            ver.verificationSource === 'HOSPITAL_VERIFIED'
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                              : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                          }`}
                        >
                          {ver.verificationSource}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{ver.timestamp}</span>
                      </div>
                    </div>

                    <p className="text-slate-300 leading-relaxed">{ver.changeSummary}</p>

                    <div className="pt-2 border-t border-navy-900 flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-slate-400 gap-1">
                      <div>
                        Logged by: <span className="font-semibold text-slate-200">{ver.actorName}</span> ({ver.actorRole})
                      </div>
                      <div className="font-mono text-[10px] text-slate-500 flex items-center gap-1">
                        <FileCode className="h-3 w-3" />
                        <span>SHA: {ver.sha256Hash.slice(0, 16)}...</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
