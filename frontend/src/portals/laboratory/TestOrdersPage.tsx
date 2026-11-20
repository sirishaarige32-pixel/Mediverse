import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Search,
  Filter,
  Plus,
  Clock,
  CheckCircle2,
  AlertTriangle,
  FileText,
  User,
  Building2,
  Calendar,
  X,
  Microscope,
  Eye
} from 'lucide-react';
import { LabOrder } from '../../types/index.js';
import { MOCK_LAB_ORDERS } from './LabDashboard.js';

export const TestOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<LabOrder[]>(MOCK_LAB_ORDERS);
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [selectedOrder, setSelectedOrder] = useState<LabOrder | null>(null);
  const [isNewOrderModalOpen, setIsNewOrderModalOpen] = useState(false);

  // New order form state
  const [newPatientName, setNewPatientName] = useState('');
  const [newPatientPhone, setNewPatientPhone] = useState('');
  const [newTestName, setNewTestName] = useState('');
  const [newCategory, setNewCategory] = useState<'Hematology' | 'Biochemistry' | 'Microbiology' | 'Radiology'>('Hematology');
  const [newPriority, setNewPriority] = useState<'ROUTINE' | 'URGENT' | 'STAT_EMERGENCY'>('ROUTINE');
  const [newClinicalNotes, setNewClinicalNotes] = useState('');

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatientName || !newTestName) return;

    const newOrd: LabOrder = {
      id: `ord-${Date.now()}`,
      orderNumber: `LAB-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      hospitalId: 'hosp-1',
      hospitalName: 'Apollo Speciality Hospital, Hyderabad',
      patientId: `pat-${Date.now()}`,
      patientName: newPatientName,
      patientPhone: newPatientPhone || '+91 98000 00000',
      patientAge: 40,
      patientGender: 'Not Specified',
      orderingDoctorId: 'doc-1',
      orderingDoctorName: 'Dr. Walk-In Intake / Casualty',
      testCode: `TEST-${Math.floor(100 + Math.random() * 900)}`,
      testName: newTestName,
      category: newCategory,
      priority: newPriority,
      status: 'ORDERED',
      clinicalNotes: newClinicalNotes || 'Routine investigation ordered via Lab Desk',
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
      updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
    };

    setOrders([newOrd, ...orders]);
    setIsNewOrderModalOpen(false);
    setNewPatientName('');
    setNewPatientPhone('');
    setNewTestName('');
    setNewClinicalNotes('');
  };

  const filteredOrders = orders.filter((ord) => {
    const matchesSearch =
      ord.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ord.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ord.testName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPriority = priorityFilter === 'ALL' || ord.priority === priorityFilter;
    const matchesStatus = statusFilter === 'ALL' || ord.status === statusFilter;
    const matchesCategory = categoryFilter === 'ALL' || ord.category === categoryFilter;
    return matchesSearch && matchesPriority && matchesStatus && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
            <ClipboardList className="h-6 w-6 text-cyan-400" />
            Diagnostic Test Orders
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage test requisitions, track specimen collection status, and dispatch results.
          </p>
        </div>

        <button
          onClick={() => setIsNewOrderModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 text-navy-950 text-xs font-extrabold hover:from-cyan-400 hover:to-emerald-300 shadow-glow-cyan transition"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>New Test Requisition</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-navy-900 border border-navy-700 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by patient, order #, test..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-xs text-slate-300 focus:outline-none focus:border-cyan-500"
            >
              <option value="ALL">All Priorities</option>
              <option value="STAT_EMERGENCY">STAT Emergency</option>
              <option value="URGENT">Urgent</option>
              <option value="ROUTINE">Routine</option>
            </select>
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-xs text-slate-300 focus:outline-none focus:border-cyan-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="ORDERED">Ordered (Awaiting Sample)</option>
              <option value="SAMPLE_COLLECTED">Sample Collected</option>
              <option value="PENDING_SUPERVISOR_APPROVAL">Pending Approval</option>
              <option value="FINALIZED">Finalized</option>
            </select>
          </div>

          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-xs text-slate-300 focus:outline-none focus:border-cyan-500"
            >
              <option value="ALL">All Categories</option>
              <option value="Hematology">Hematology</option>
              <option value="Biochemistry">Biochemistry</option>
              <option value="Microbiology">Microbiology</option>
              <option value="Immunology">Immunology</option>
            </select>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-2xl bg-navy-900 border border-navy-700 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-navy-950/70 text-[11px] font-extrabold uppercase tracking-wider text-slate-400 border-b border-navy-700">
              <tr>
                <th className="py-3 px-4">Order Details</th>
                <th className="py-3 px-4">Patient</th>
                <th className="py-3 px-4">Test Name & Category</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Specimen Status</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    No orders match your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-navy-800/40 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold text-white">{ord.orderNumber}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{ord.createdAt}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white">{ord.patientName}</div>
                      <div className="text-[11px] text-slate-400">{ord.patientPhone}</div>
                      <div className="text-[10px] text-slate-500 truncate max-w-[150px]">By: {ord.orderingDoctorName}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-200">{ord.testName}</div>
                      <span className="inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-bold bg-navy-800 text-cyan-300 border border-navy-700">
                        {ord.category}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                          ord.priority === 'STAT_EMERGENCY'
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                            : ord.priority === 'URGENT'
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                            : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}
                      >
                        {ord.priority.replace('_', ' ')}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      {ord.specimen ? (
                        <div className="text-[11px] text-emerald-400 font-medium">
                          ✓ {ord.specimen.specimenType}
                          <div className="text-[10px] text-slate-400 font-mono">{ord.specimen.barcode}</div>
                        </div>
                      ) : (
                        <span className="text-[11px] text-amber-400">Awaiting Custody</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${
                          ord.status === 'FINALIZED'
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                            : ord.status === 'PENDING_SUPERVISOR_APPROVAL'
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                            : ord.status === 'SAMPLE_COLLECTED'
                            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}
                      >
                        {ord.status.replace(/_/g, ' ')}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedOrder(ord)}
                          className="p-1.5 rounded-lg bg-navy-800 hover:bg-navy-750 text-slate-300 hover:text-white transition"
                          title="View Order Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>

                        {ord.status === 'ORDERED' && (
                          <Link
                            to="/lab/specimens"
                            className="px-2.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-bold text-[11px] transition"
                          >
                            Collect
                          </Link>
                        )}
                        {ord.status === 'SAMPLE_COLLECTED' && (
                          <Link
                            to="/lab/upload"
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-bold text-[11px] transition"
                          >
                            Upload
                          </Link>
                        )}
                        {ord.status === 'PENDING_SUPERVISOR_APPROVAL' && (
                          <Link
                            to="/lab/approvals"
                            className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-navy-950 font-bold text-[11px] transition"
                          >
                            Review
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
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
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Lab Order #{selectedOrder.orderNumber}</h3>
                <p className="text-xs text-slate-400">Registered {selectedOrder.createdAt}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs p-3 rounded-xl bg-navy-950 border border-navy-800">
              <div>
                <span className="text-slate-500">Patient:</span>
                <p className="font-bold text-white mt-0.5">{selectedOrder.patientName}</p>
              </div>
              <div>
                <span className="text-slate-500">Phone:</span>
                <p className="font-bold text-white mt-0.5">{selectedOrder.patientPhone}</p>
              </div>
              <div>
                <span className="text-slate-500">Test:</span>
                <p className="font-bold text-cyan-300 mt-0.5">{selectedOrder.testName}</p>
              </div>
              <div>
                <span className="text-slate-500">Category:</span>
                <p className="font-bold text-white mt-0.5">{selectedOrder.category}</p>
              </div>
              <div>
                <span className="text-slate-500">Ordering Physician:</span>
                <p className="font-bold text-white mt-0.5">{selectedOrder.orderingDoctorName}</p>
              </div>
              <div>
                <span className="text-slate-500">Priority:</span>
                <p className="font-bold text-white mt-0.5">{selectedOrder.priority}</p>
              </div>
            </div>

            <div>
              <span className="text-xs text-slate-400">Clinical Notes & Indications:</span>
              <p className="text-xs text-slate-300 mt-1 p-2.5 rounded-lg bg-navy-950 border border-navy-800 italic">
                "{selectedOrder.clinicalNotes}"
              </p>
            </div>

            {selectedOrder.specimen && (
              <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/30 space-y-1 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Specimen Barcode: {selectedOrder.specimen.barcode}</span>
                </div>
                <div className="text-[11px] text-slate-300">
                  Type: {selectedOrder.specimen.specimenType} • Collected: {selectedOrder.specimen.collectedAt} by {selectedOrder.specimen.collectedByName}
                </div>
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

      {/* New Test Requisition Modal */}
      {isNewOrderModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm animate-fade-in">
          <form
            onSubmit={handleCreateOrder}
            className="w-full max-w-lg rounded-2xl bg-navy-900 border border-navy-700 p-6 space-y-4 shadow-2xl relative"
          >
            <button
              type="button"
              onClick={() => setIsNewOrderModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Plus className="h-5 w-5 stroke-[2.5]" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Create Test Requisition</h3>
                <p className="text-xs text-slate-400">Order diagnostic test for OPD walk-in or admitted patient</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Patient Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Anand Murthy"
                  value={newPatientName}
                  onChange={(e) => setNewPatientName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Contact Phone</label>
                <input
                  type="text"
                  placeholder="+91 98000 00000"
                  value={newPatientPhone}
                  onChange={(e) => setNewPatientPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Test Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Serum Creatinine"
                    value={newTestName}
                    onChange={(e) => setNewTestName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-slate-300 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Hematology">Hematology</option>
                    <option value="Biochemistry">Biochemistry</option>
                    <option value="Microbiology">Microbiology</option>
                    <option value="Radiology">Radiology</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Priority Level</label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-slate-300 focus:outline-none focus:border-cyan-500"
                >
                  <option value="ROUTINE">Routine (Normal turnaround)</option>
                  <option value="URGENT">Urgent (Priority handling)</option>
                  <option value="STAT_EMERGENCY">STAT Emergency (Immediate)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Clinical Indication / Notes</label>
                <textarea
                  rows={2}
                  placeholder="Notes for phlebotomist or pathologist..."
                  value={newClinicalNotes}
                  onChange={(e) => setNewClinicalNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="pt-3 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsNewOrderModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-navy-800 hover:bg-navy-750 text-xs font-bold text-slate-300 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-navy-950 text-xs font-extrabold shadow-glow-cyan transition"
              >
                Submit Requisition
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
