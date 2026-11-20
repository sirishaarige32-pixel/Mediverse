import React, { useState } from 'react';
import {
  Receipt,
  Search,
  Download,
  CheckCircle2,
  Clock,
  DollarSign,
  TrendingUp,
  CreditCard
} from 'lucide-react';
import { BillInvoice } from '../../types/index.js';

const MOCK_HOSPITAL_INVOICES: BillInvoice[] = [
  {
    id: 'inv-101',
    invoiceNumber: 'INV-2026-7819',
    patientId: 'pat-1',
    patientName: 'Ramesh Varma',
    hospitalId: 'hosp-1',
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
    serviceCategory: 'OPD_CONSULTATION',
    amount: 800,
    taxAmount: 0,
    totalAmount: 800,
    paymentStatus: 'PAID',
    paymentMethod: 'ONLINE_UPI',
    insuranceClaimStatus: 'NOT_APPLICABLE',
    paidAt: '2026-11-18 09:15',
    dueDate: '2026-11-18',
    itemDetails: [
      { description: 'OPD Consultation - Dr. Srinivas Rao', quantity: 1, unitPrice: 800, total: 800 }
    ]
  },
  {
    id: 'inv-102',
    invoiceNumber: 'INV-2026-7820',
    patientId: 'pat-1',
    patientName: 'Ramesh Varma',
    hospitalId: 'hosp-1',
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
    serviceCategory: 'LAB_TEST',
    amount: 1450,
    taxAmount: 0,
    totalAmount: 1450,
    paymentStatus: 'PENDING',
    insuranceClaimStatus: 'PRE_AUTH_APPROVED',
    dueDate: '2026-11-20',
    itemDetails: [
      { description: 'Complete Blood Count (CBC) with Differential', quantity: 1, unitPrice: 450, total: 450 },
      { description: 'HbA1c & Fasting Glucose Automated Assay', quantity: 1, unitPrice: 650, total: 650 },
      { description: 'Phlebotomy Vacutainer & Sample Custody Fee', quantity: 1, unitPrice: 350, total: 350 }
    ]
  },
  {
    id: 'inv-104',
    invoiceNumber: 'INV-2026-7821',
    patientId: 'pat-4',
    patientName: 'Deepa Iyer',
    hospitalId: 'hosp-1',
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
    serviceCategory: 'LAB_TEST',
    amount: 600,
    taxAmount: 0,
    totalAmount: 600,
    paymentStatus: 'PAID',
    paymentMethod: 'ONLINE_UPI',
    insuranceClaimStatus: 'NOT_APPLICABLE',
    paidAt: '2026-11-17 14:30',
    dueDate: '2026-11-17',
    itemDetails: [
      { description: 'Thyroid Stimulating Hormone (TSH, Ultrasensitive)', quantity: 1, unitPrice: 600, total: 600 }
    ]
  }
];

export const HospitalBills: React.FC = () => {
  const [invoices] = useState<BillInvoice[]>(MOCK_HOSPITAL_INVOICES);
  const [searchTerm, setSearchTerm] = useState('');

  const totalCollectedToday = invoices
    .filter((inv) => inv.paymentStatus === 'PAID')
    .reduce((sum, inv) => sum + inv.totalAmount, 0);

  const totalPending = invoices
    .filter((inv) => inv.paymentStatus === 'PENDING')
    .reduce((sum, inv) => sum + inv.totalAmount, 0);

  const filtered = invoices.filter((inv) =>
    inv.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
            <Receipt className="h-6 w-6 text-cyan-400" />
            Hospital Billing & Revenue Console
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time reconciliation of OPD consultation fees, diagnostic billings, and insurance pre-authorizations.
          </p>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-navy-900 border border-navy-700 shadow-xl space-y-1">
          <span className="text-xs text-slate-400 font-medium">Collected Revenue</span>
          <div className="text-2xl font-black text-emerald-400">₹{totalCollectedToday.toFixed(2)}</div>
          <span className="text-[11px] text-slate-400">Settled via UPI & Cash counters</span>
        </div>

        <div className="p-5 rounded-2xl bg-navy-900 border border-navy-700 shadow-xl space-y-1">
          <span className="text-xs text-slate-400 font-medium">Pending Receivables</span>
          <div className="text-2xl font-black text-amber-400">₹{totalPending.toFixed(2)}</div>
          <span className="text-[11px] text-slate-400">Awaiting TPA / Patient settlement</span>
        </div>

        <div className="p-5 rounded-2xl bg-navy-900 border border-navy-700 shadow-xl space-y-1">
          <span className="text-xs text-slate-400 font-medium">Total Invoices Dispatched</span>
          <div className="text-2xl font-black text-white">{invoices.length}</div>
          <span className="text-[11px] text-cyan-400">100% digital audit compliance</span>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-navy-900 border border-navy-700 overflow-hidden shadow-xl">
        <div className="p-4 sm:p-5 border-b border-navy-700 flex items-center justify-between">
          <div className="relative max-w-xs w-full">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by invoice # or patient..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-navy-950 border border-navy-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-navy-950/70 text-[11px] font-extrabold uppercase text-slate-400 border-b border-navy-700">
              <tr>
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Patient Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800">
              {filtered.map((inv) => (
                <tr key={inv.id} className="hover:bg-navy-800/40 transition">
                  <td className="py-3.5 px-4 font-mono font-bold text-white">
                    {inv.invoiceNumber}
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-white">{inv.patientName}</div>
                    <div className="text-[10px] text-slate-400">{inv.paidAt || `Due: ${inv.dueDate}`}</div>
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-navy-950 text-cyan-300 border border-navy-800">
                      {inv.serviceCategory.replace(/_/g, ' ')}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 font-mono font-bold text-white">
                    ₹{inv.totalAmount.toFixed(2)}
                  </td>

                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                        inv.paymentStatus === 'PAID'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      }`}
                    >
                      {inv.paymentStatus}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => alert(`Generating GST tax invoice print for ${inv.invoiceNumber}`)}
                      className="px-2.5 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-750 text-slate-300 text-[11px] font-bold transition"
                    >
                      Print GST Bill
                    </button>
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
