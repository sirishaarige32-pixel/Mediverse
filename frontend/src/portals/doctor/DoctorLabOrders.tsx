import React, { useState } from 'react';
import {
  FlaskConical,
  Search,
  Plus,
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Download,
  X
} from 'lucide-react';
import { LabOrder } from '../../types/index.js';
import { MOCK_LAB_ORDERS } from '../laboratory/LabDashboard.js';

export const DoctorLabOrders: React.FC = () => {
  const [orders, setOrders] = useState<LabOrder[]>(MOCK_LAB_ORDERS);
  const [searchTerm, setSearchTerm] = useState('');
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<LabOrder | null>(null);

  // New order state
  const [patientName, setPatientName] = useState('Anil Reddy');
  const [testName, setTestName] = useState('Serum Troponin I & CK-MB Quantitative');
  const [category, setCategory] = useState<'Hematology' | 'Biochemistry' | 'Microbiology'>('Biochemistry');
  const [priority, setPriority] = useState<'ROUTINE' | 'URGENT' | 'STAT_EMERGENCY'>('STAT_EMERGENCY');
  const [clinicalNotes, setClinicalNotes] = useState('Rule out acute coronary syndrome / NSTEMI');
  const [successBanner, setSuccessBanner] = useState('');

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const newOrd: LabOrder = {
      id: `ord-${Date.now()}`,
      orderNumber: `LAB-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      hospitalId: 'hosp-1',
      hospitalName: 'Apollo Speciality Hospital, Hyderabad',
      patientId: `pat-${Date.now()}`,
      patientName,
      patientAge: 48,
      patientGender: 'Male',
      orderingDoctorId: 'doc-1',
      orderingDoctorName: 'Dr. Srinivas Rao, MD (Cardiology)',
      testCode: `CARD-${Math.floor(100 + Math.random() * 900)}`,
      testName,
      category,
      priority,
      status: 'ORDERED',
      clinicalNotes,
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
      updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
    };

    setOrders([newOrd, ...orders]);
    setIsOrderModalOpen(false);
    setSuccessBanner(`Requisition #${newOrd.orderNumber} sent directly to Hospital Central Lab!`);
    setTimeout(() => setSuccessBanner(''), 5000);
  };

  const filtered = orders.filter((o) => {
    return (
      o.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.testName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
            <FlaskConical className="h-6 w-6 text-cyan-400" />
            Diagnostic Lab Investigations & Requisitions
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Order blood & pathology panels, track phlebotomy specimen status, and review verified findings.
          </p>
        </div>

        <button
          onClick={() => setIsOrderModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 text-navy-950 font-extrabold text-xs shadow-glow-cyan transition hover:from-cyan-400 hover:to-emerald-300"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Prescribe Diagnostic Investigation</span>
        </button>
      </div>

      {successBanner && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fade-in shadow-glow-emerald">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <span>{successBanner}</span>
        </div>
      )}

      {/* Orders Table */}
      <div className="rounded-2xl bg-navy-900 border border-navy-700 overflow-hidden shadow-xl">
        <div className="p-4 sm:p-5 border-b border-navy-700 flex items-center justify-between">
          <div className="relative max-w-xs w-full">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by patient or test..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-navy-950 border border-navy-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <span className="text-xs font-bold text-slate-400">
            {orders.length} Lab Requisitions
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-navy-950/70 text-[11px] font-extrabold uppercase text-slate-400 border-b border-navy-700">
              <tr>
                <th className="py-3 px-4">Order #</th>
                <th className="py-3 px-4">Patient</th>
                <th className="py-3 px-4">Test Name</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Specimen Status</th>
                <th className="py-3 px-4">Result Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800">
              {filtered.map((ord) => (
                <tr key={ord.id} className="hover:bg-navy-800/40 transition">
                  <td className="py-3.5 px-4 font-mono font-bold text-white">
                    {ord.orderNumber}
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="font-bold text-white">{ord.patientName}</div>
                    <div className="text-[10px] text-slate-400">{ord.patientGender}, {ord.patientAge}y</div>
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-200">{ord.testName}</div>
                    <div className="text-[10px] text-cyan-400 font-mono">{ord.category}</div>
                  </td>

                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                        ord.priority === 'STAT_EMERGENCY'
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {ord.priority}
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
                    {ord.specimen ? (
                      <span className="text-emerald-400 font-medium">✓ Sample Collected</span>
                    ) : (
                      <span className="text-amber-400">Awaiting Phlebotomy</span>
                    )}
                  </td>

                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                        ord.status === 'FINALIZED'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : ord.status === 'PENDING_SUPERVISOR_APPROVAL'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                          : 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      {ord.status.replace(/_/g, ' ')}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => setSelectedOrder(ord)}
                      className="px-2.5 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-750 text-slate-200 text-[11px] font-bold transition"
                    >
                      Inspect Results
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inspect Results Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg rounded-2xl bg-navy-900 border border-navy-700 p-6 space-y-4 shadow-2xl relative">
            <button
              onClick={() => setSelectedOrder(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <FlaskConical className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">{selectedOrder.testName}</h3>
                <p className="text-xs text-slate-400">Patient: {selectedOrder.patientName} • Order #{selectedOrder.orderNumber}</p>
              </div>
            </div>

            {selectedOrder.results && selectedOrder.results.length > 0 ? (
              <div className="rounded-xl border border-navy-800 overflow-hidden text-xs">
                <table className="w-full text-left text-slate-300">
                  <thead className="bg-navy-950 text-[10px] uppercase font-bold text-slate-400 border-b border-navy-800">
                    <tr>
                      <th className="py-2.5 px-3">Parameter</th>
                      <th className="py-2.5 px-3">Result</th>
                      <th className="py-2.5 px-3">Biological Ref</th>
                      <th className="py-2.5 px-3 text-right">Flag</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-navy-800 bg-navy-950/60">
                    {selectedOrder.results.map((res) => (
                      <tr key={res.id}>
                        <td className="py-2.5 px-3 font-medium text-white">{res.parameterName}</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-white">{res.value} {res.unit}</td>
                        <td className="py-2.5 px-3 text-slate-400">{res.referenceRange}</td>
                        <td className="py-2.5 px-3 text-right">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold ${
                              res.flag === 'HIGH' ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'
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
            ) : (
              <div className="p-6 rounded-xl bg-navy-950 border border-navy-800 text-center text-xs text-slate-400">
                Analysis in progress at hospital laboratory. Values will populate once validated by bench technician.
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 rounded-xl bg-navy-800 hover:bg-navy-750 text-xs font-bold text-white transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Lab Order Modal */}
      {isOrderModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm animate-fade-in">
          <form
            onSubmit={handleCreateOrder}
            className="w-full max-w-md rounded-2xl bg-navy-900 border border-navy-700 p-6 space-y-4 shadow-2xl relative"
          >
            <button
              type="button"
              onClick={() => setIsOrderModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Plus className="h-5 w-5 stroke-[2.5]" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Prescribe Lab Investigation</h3>
                <p className="text-xs text-slate-400">Dispatches order to Hospital Central Laboratory</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Patient Name *</label>
                <input
                  type="text"
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Test Panel Name *</label>
                <input
                  type="text"
                  required
                  value={testName}
                  onChange={(e) => setTestName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-slate-300 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Biochemistry">Biochemistry</option>
                    <option value="Hematology">Hematology</option>
                    <option value="Microbiology">Microbiology</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-slate-300 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="STAT_EMERGENCY">STAT Emergency</option>
                    <option value="URGENT">Urgent</option>
                    <option value="ROUTINE">Routine</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Clinical Indication</label>
                <textarea
                  rows={2}
                  value={clinicalNotes}
                  onChange={(e) => setClinicalNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsOrderModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-navy-800 hover:bg-navy-750 text-xs font-bold text-slate-300 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-navy-950 text-xs font-extrabold shadow-glow-cyan transition"
              >
                Dispatch to Lab
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
