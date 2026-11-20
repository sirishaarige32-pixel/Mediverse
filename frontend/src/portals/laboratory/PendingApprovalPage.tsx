import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
  AlertTriangle,
  User,
  ShieldCheck,
  Building2,
  Sparkles,
  Download,
  Eye,
  X
} from 'lucide-react';
import { LabOrder } from '../../types/index.js';
import { MOCK_LAB_ORDERS } from './LabDashboard.js';

export const PendingApprovalPage: React.FC = () => {
  const [orders, setOrders] = useState<LabOrder[]>(MOCK_LAB_ORDERS);
  const pendingOrders = orders.filter((o) => o.status === 'PENDING_SUPERVISOR_APPROVAL');

  const [activeReviewOrder, setActiveReviewOrder] = useState<LabOrder | null>(
    pendingOrders[0] || null
  );
  const [rejectModalOrder, setRejectModalOrder] = useState<LabOrder | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [successBanner, setSuccessBanner] = useState('');

  const handleApprove = (order: LabOrder) => {
    const updated = orders.map((o) => {
      if (o.id === order.id) {
        return {
          ...o,
          status: 'FINALIZED' as const,
          verificationSource: 'HOSPITAL_VERIFIED',
          updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
        };
      }
      return o;
    });

    setOrders(updated);
    setSuccessBanner(
      `Order #${order.orderNumber} (${order.testName}) approved & finalized! Digitally stamped and published to patient vault.`
    );
    setTimeout(() => setSuccessBanner(''), 4500);

    const remaining = updated.filter((o) => o.status === 'PENDING_SUPERVISOR_APPROVAL');
    setActiveReviewOrder(remaining[0] || null);
  };

  const handleRejectConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectModalOrder || !rejectionReason.trim()) return;

    const updated = orders.map((o) => {
      if (o.id === rejectModalOrder.id) {
        return {
          ...o,
          status: 'REJECTED' as const,
          rejectionReason,
          updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
        };
      }
      return o;
    });

    setOrders(updated);
    setSuccessBanner(
      `Order #${rejectModalOrder.orderNumber} rejected back to bench. Reason logged: "${rejectionReason}"`
    );
    setTimeout(() => setSuccessBanner(''), 4500);

    setRejectModalOrder(null);
    setRejectionReason('');
    const remaining = updated.filter((o) => o.status === 'PENDING_SUPERVISOR_APPROVAL');
    setActiveReviewOrder(remaining[0] || null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
            <ShieldCheck className="h-6 w-6 text-amber-400" />
            Pathologist & Supervisor Review Queue
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Mandatory clinical review, delta-check validation, and digital certificate signing.
          </p>
        </div>

        <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30 text-xs">
          {pendingOrders.length} Reports Pending Sign-Off
        </span>
      </div>

      {successBanner && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fade-in shadow-glow-emerald">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <span>{successBanner}</span>
        </div>
      )}

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Pending Reports List */}
        <div className="lg:col-span-5 space-y-3">
          <div className="p-4 rounded-2xl bg-navy-900 border border-navy-700 shadow-xl space-y-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-400" />
              Pending Sign-Off Roster ({pendingOrders.length})
            </h2>

            <div className="space-y-2 max-h-[550px] overflow-y-auto pr-1">
              {pendingOrders.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-xs">
                  Zero pending reports! All diagnostic orders are signed off.
                </div>
              ) : (
                pendingOrders.map((ord) => (
                  <div
                    key={ord.id}
                    onClick={() => setActiveReviewOrder(ord)}
                    className={`p-3.5 rounded-xl border transition cursor-pointer ${
                      activeReviewOrder?.id === ord.id
                        ? 'bg-navy-800 border-amber-500 shadow-glow-amber'
                        : 'bg-navy-950 border-navy-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-bold text-white text-xs">{ord.patientName}</div>
                        <div className="text-[11px] text-slate-300">{ord.testName}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {ord.patientGender}, {ord.patientAge}y • Ref: {ord.orderingDoctorName}
                        </div>
                      </div>

                      <span className="px-2 py-0.5 rounded text-[9px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        {ord.priority}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                      <span>Order #{ord.orderNumber}</span>
                      <span>Ready since: {ord.updatedAt}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right: Detailed Inspection & Sign-off Panel */}
        <div className="lg:col-span-7">
          {activeReviewOrder ? (
            <div className="rounded-2xl bg-navy-900 border border-navy-700 p-6 space-y-6 shadow-xl">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <FileText className="h-5 w-5 text-amber-400" />
                    Review Report #{activeReviewOrder.orderNumber}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Patient: <span className="text-white font-bold">{activeReviewOrder.patientName}</span> ({activeReviewOrder.patientGender}, {activeReviewOrder.patientAge}y)
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setRejectModalOrder(activeReviewOrder)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold hover:bg-rose-500/30 transition"
                  >
                    <XCircle className="h-4 w-4" />
                    <span>Reject</span>
                  </button>
                  <button
                    onClick={() => handleApprove(activeReviewOrder)}
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-navy-950 text-xs font-extrabold hover:from-emerald-400 hover:to-teal-300 shadow-glow-emerald transition active:scale-98"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Approve & Sign</span>
                  </button>
                </div>
              </div>

              {/* Clinical Indication */}
              <div className="p-3.5 rounded-xl bg-navy-950 border border-navy-800 text-xs space-y-1">
                <span className="text-slate-400 font-bold">Clinical Notes / Reason for Testing:</span>
                <p className="text-slate-300 italic">"{activeReviewOrder.clinicalNotes}"</p>
              </div>

              {/* Specimen Barcode & Chain of Custody */}
              {activeReviewOrder.specimen && (
                <div className="p-3.5 rounded-xl bg-navy-950 border border-navy-800 text-xs flex items-center justify-between">
                  <div>
                    <span className="text-slate-500">Specimen Barcode:</span>
                    <p className="font-mono font-bold text-emerald-400 mt-0.5">
                      {activeReviewOrder.specimen.barcode}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Specimen Type:</span>
                    <p className="font-bold text-white mt-0.5">{activeReviewOrder.specimen.specimenType}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Phlebotomist:</span>
                    <p className="font-bold text-white mt-0.5">{activeReviewOrder.specimen.collectedByName}</p>
                  </div>
                </div>
              )}

              {/* Structured Parameters Table if available */}
              {activeReviewOrder.results && activeReviewOrder.results.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Analyzed Biomarkers & Flags
                  </h3>
                  <div className="rounded-xl border border-navy-800 overflow-hidden">
                    <table className="w-full text-left text-xs text-slate-300">
                      <thead className="bg-navy-950 text-[10px] font-extrabold uppercase text-slate-400 border-b border-navy-800">
                        <tr>
                          <th className="py-2.5 px-3">Parameter</th>
                          <th className="py-2.5 px-3">Result</th>
                          <th className="py-2.5 px-3">Biological Reference</th>
                          <th className="py-2.5 px-3 text-right">Flag</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-navy-800 bg-navy-950/60">
                        {activeReviewOrder.results.map((res) => (
                          <tr key={res.id}>
                            <td className="py-2.5 px-3 font-semibold text-white">{res.parameterName}</td>
                            <td className="py-2.5 px-3 font-mono font-bold text-white">
                              {res.value} {res.unit}
                            </td>
                            <td className="py-2.5 px-3 text-slate-400">{res.referenceRange}</td>
                            <td className="py-2.5 px-3 text-right">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                                  res.flag === 'HIGH'
                                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                                    : res.flag === 'LOW'
                                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                }`}
                              >
                                {res.flag}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Uploaded PDF Attachment Preview */}
              {activeReviewOrder.reportFileUrl && (
                <div className="p-4 rounded-xl bg-navy-950 border border-navy-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-lg bg-red-500/20 text-red-400 flex items-center justify-center">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">Attached Lab Report PDF</div>
                      <div className="text-[10px] text-slate-400">{activeReviewOrder.reportFileSize || '245 KB'} • Ready for Verification</div>
                    </div>
                  </div>
                  <a
                    href={activeReviewOrder.reportFileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-750 text-slate-300 text-xs font-bold transition"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download PDF</span>
                  </a>
                </div>
              )}

              {/* Digital Signing Notice */}
              <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  By approving, your verified medical license and digital signature stamp will be permanently embedded onto Version 1.0 of this diagnostic record.
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-navy-900 border border-navy-700 p-12 text-center text-slate-500 text-xs">
              Select a report from the pending queue to inspect parameters and sign off.
            </div>
          )}
        </div>
      </div>

      {/* Reject Modal */}
      {rejectModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm animate-fade-in">
          <form
            onSubmit={handleRejectConfirm}
            className="w-full max-w-md rounded-2xl bg-navy-900 border border-navy-700 p-6 space-y-4 shadow-2xl relative"
          >
            <button
              type="button"
              onClick={() => setRejectModalOrder(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
                <XCircle className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Reject Diagnostic Report</h3>
                <p className="text-xs text-slate-400">Order #{rejectModalOrder.orderNumber}</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-slate-300">
                Rejecting sends this order back to the bench technician for recalibration, re-run, or re-collection.
              </p>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Mandatory Clinical Rejection Reason *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. Specimen hemolyzed, severe lipemia interfering with photometric assay, re-collection requested..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectModalOrder(null)}
                className="px-4 py-2 rounded-xl bg-navy-800 hover:bg-navy-750 text-xs font-bold text-slate-300 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition shadow-lg shadow-rose-900/30"
              >
                Confirm Rejection
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
