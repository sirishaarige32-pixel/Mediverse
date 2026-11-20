import React, { useState } from 'react';
import {
  FileCheck,
  Search,
  Download,
  Share2,
  Printer,
  ShieldCheck,
  Calendar,
  ExternalLink,
  Eye,
  CheckCircle2,
  Building2
} from 'lucide-react';
import { LabOrder } from '../../types/index.js';
import { MOCK_LAB_ORDERS } from './LabDashboard.js';

export const FinalizedReportsPage: React.FC = () => {
  const [orders] = useState<LabOrder[]>(MOCK_LAB_ORDERS);
  const finalizedOrders = orders.filter((o) => o.status === 'FINALIZED');
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = finalizedOrders.filter((ord) => {
    return (
      ord.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ord.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ord.testName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
            <FileCheck className="h-6 w-6 text-emerald-400" />
            Finalized Diagnostic Reports
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Pathologist-verified, digitally signed diagnostic reports published to Patient Health Vault.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30 text-xs">
            {finalizedOrders.length} Published Reports
          </span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-4 rounded-2xl bg-navy-900 border border-navy-700">
        <div className="relative max-w-md">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by patient, test name, order number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-2 p-12 text-center text-slate-500 text-xs rounded-2xl bg-navy-900 border border-navy-700">
            No finalized reports match your search query.
          </div>
        ) : (
          filtered.map((ord) => (
            <div
              key={ord.id}
              className="rounded-2xl bg-navy-900 border border-navy-700 p-5 space-y-4 hover:border-emerald-500/40 transition shadow-xl"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-white">#{ord.orderNumber}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                      <ShieldCheck className="h-3 w-3" />
                      NABL VERIFIED
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-cyan-300 mt-1">{ord.testName}</h3>
                </div>

                <div className="text-right text-[11px] text-slate-400 font-mono">
                  {ord.updatedAt}
                </div>
              </div>

              {/* Patient and Hospital Meta */}
              <div className="p-3 rounded-xl bg-navy-950 border border-navy-800 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-500">Patient:</span>
                  <p className="font-bold text-white mt-0.5">{ord.patientName}</p>
                  <p className="text-[10px] text-slate-400">{ord.patientGender}, {ord.patientAge}y</p>
                </div>
                <div>
                  <span className="text-slate-500">Consultant:</span>
                  <p className="font-bold text-slate-200 mt-0.5">{ord.orderingDoctorName}</p>
                  <p className="text-[10px] text-slate-400">{ord.category}</p>
                </div>
              </div>

              {/* Results Preview */}
              {ord.results && ord.results.length > 0 && (
                <div className="space-y-1.5 text-xs">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Key Findings:
                  </span>
                  <div className="space-y-1">
                    {ord.results.map((res) => (
                      <div
                        key={res.id}
                        className="flex items-center justify-between p-2 rounded-lg bg-navy-950 border border-navy-800 text-[11px]"
                      >
                        <span className="text-slate-300 font-medium">{res.parameterName}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-white">
                            {res.value} {res.unit}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold ${
                              res.flag === 'HIGH'
                                ? 'bg-rose-500/20 text-rose-300'
                                : res.flag === 'LOW'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-emerald-500/20 text-emerald-300'
                            }`}
                          >
                            {res.flag}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="pt-2 border-t border-navy-800 flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-mono">
                  SHA-256 Verified Signature
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => alert(`Printing report #${ord.orderNumber}`)}
                    className="p-2 rounded-lg bg-navy-800 hover:bg-navy-750 text-slate-300 hover:text-white transition"
                    title="Print Laboratory Report"
                  >
                    <Printer className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => alert(`Simulated ABHA / WhatsApp share link generated for ${ord.patientPhone}`)}
                    className="p-2 rounded-lg bg-navy-800 hover:bg-navy-750 text-slate-300 hover:text-white transition"
                    title="Share with Patient"
                  >
                    <Share2 className="h-4 w-4" />
                  </button>
                  <a
                    href={ord.reportFileUrl || '#'}
                    download
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-navy-950 text-xs font-extrabold transition shadow-glow-emerald"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download PDF</span>
                  </a>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
