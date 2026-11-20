import React, { useState } from 'react';
import {
  CreditCard,
  Download,
  CheckCircle2,
  Clock,
  Receipt,
  ShieldCheck,
  Building2,
  Calendar,
  AlertCircle,
  X,
  Sparkles,
  QrCode,
  DollarSign
} from 'lucide-react';
import { BillInvoice } from '../../types/index.js';

const MOCK_INVOICES: BillInvoice[] = [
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
      { description: 'OPD Specialist Consultation - Dr. Srinivas Rao, MD (Cardiology)', quantity: 1, unitPrice: 800, total: 800 }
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
      { description: 'Complete Blood Count (CBC) with Differential [LOINC-57021-8]', quantity: 1, unitPrice: 450, total: 450 },
      { description: 'HbA1c & Fasting Glucose Automated Assay', quantity: 1, unitPrice: 650, total: 650 },
      { description: 'Phlebotomy Vacutainer & Sample Custody Fee', quantity: 1, unitPrice: 350, total: 350 }
    ]
  },
  {
    id: 'inv-103',
    invoiceNumber: 'INV-2026-6541',
    patientId: 'pat-1',
    patientName: 'Ramesh Varma',
    hospitalId: 'pharm-1',
    hospitalName: 'MedPlus Pharmacy & Wellness, Banjara Hills',
    serviceCategory: 'PHARMACY',
    amount: 720,
    taxAmount: 86.4,
    totalAmount: 806.4,
    paymentStatus: 'PAID',
    paymentMethod: 'CREDIT_CARD',
    insuranceClaimStatus: 'NOT_APPLICABLE',
    paidAt: '2026-11-15 17:40',
    dueDate: '2026-11-15',
    itemDetails: [
      { description: 'Telmisartan 40mg Tablets (Strip of 15) - 25% Discount applied', quantity: 2, unitPrice: 160, total: 320 },
      { description: 'Metformin 500mg SR Tablets (Strip of 20)', quantity: 2, unitPrice: 200, total: 400 }
    ]
  }
];

export const BillsPayments: React.FC = () => {
  const [invoices, setInvoices] = useState<BillInvoice[]>(MOCK_INVOICES);
  const [selectedInvoice, setSelectedInvoice] = useState<BillInvoice | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [payingInvoice, setPayingInvoice] = useState<BillInvoice | null>(null);
  const [selectedPayMethod, setSelectedPayMethod] = useState<'UPI' | 'CARD' | 'NETBANKING'>('UPI');
  const [isProcessing, setIsProcessing] = useState(false);
  const [successPaymentMsg, setSuccessPaymentMsg] = useState('');

  const totalOutstanding = invoices
    .filter((inv) => inv.paymentStatus === 'PENDING')
    .reduce((sum, inv) => sum + inv.totalAmount, 0);

  const handlePayNow = (inv: BillInvoice) => {
    setPayingInvoice(inv);
    setIsCheckoutOpen(true);
  };

  const handleConfirmPayment = () => {
    if (!payingInvoice) return;
    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      setInvoices(
        invoices.map((inv) => {
          if (inv.id === payingInvoice.id) {
            return {
              ...inv,
              paymentStatus: 'PAID' as const,
              paymentMethod: 'ONLINE_UPI' as const,
              paidAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
            };
          }
          return inv;
        })
      );
      setIsCheckoutOpen(false);
      setSuccessPaymentMsg(
        `Payment of ₹${payingInvoice.totalAmount} for Invoice #${payingInvoice.invoiceNumber} processed successfully via simulated Razorpay gateway!`
      );
      setTimeout(() => setSuccessPaymentMsg(''), 5000);
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-navy-900 via-navy-850 to-navy-900 border border-navy-700 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-gradient-to-tr from-cyan-500 to-emerald-400 flex items-center justify-center text-navy-950 shadow-glow-emerald">
            <CreditCard className="h-8 w-8 stroke-[2.2]" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
              Hospital Invoices & Payments
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Transparent digital receipts, cashless insurance pre-authorization, and UPI settlement.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 p-4 rounded-xl bg-navy-950 border border-navy-800">
          <div>
            <span className="text-[11px] text-slate-400">Total Outstanding Due:</span>
            <div className="text-xl font-black text-rose-400">₹{totalOutstanding.toFixed(2)}</div>
          </div>
        </div>
      </div>

      {successPaymentMsg && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fade-in shadow-glow-emerald">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <span>{successPaymentMsg}</span>
        </div>
      )}

      {/* Invoices List */}
      <div className="rounded-2xl bg-navy-900 border border-navy-700 overflow-hidden shadow-xl">
        <div className="p-4 sm:p-5 border-b border-navy-700 flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Receipt className="h-4 w-4 text-cyan-400" />
            Billing & Invoices History
          </h2>
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-navy-800 text-slate-300 border border-navy-700">
            {invoices.length} Bills
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-navy-950/70 text-[11px] font-extrabold uppercase tracking-wider text-slate-400 border-b border-navy-700">
              <tr>
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Provider / Hospital</th>
                <th className="py-3 px-4">Service Category</th>
                <th className="py-3 px-4">Total Amount</th>
                <th className="py-3 px-4">Payment Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-navy-800/40 transition">
                  <td className="py-3.5 px-4">
                    <div className="font-mono font-bold text-white">{inv.invoiceNumber}</div>
                    <div className="text-[10px] text-slate-400">{inv.paidAt || `Due: ${inv.dueDate}`}</div>
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-white">{inv.hospitalName}</div>
                    {inv.insuranceClaimStatus && inv.insuranceClaimStatus !== 'NOT_APPLICABLE' && (
                      <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                        TPA: {inv.insuranceClaimStatus.replace(/_/g, ' ')}
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-navy-800 text-cyan-300 border border-navy-700">
                      {inv.serviceCategory.replace(/_/g, ' ')}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 font-mono font-bold text-white text-sm">
                    ₹{inv.totalAmount.toFixed(2)}
                  </td>

                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                        inv.paymentStatus === 'PAID'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      }`}
                    >
                      {inv.paymentStatus === 'PAID' ? 'PAID' : 'PENDING'}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setSelectedInvoice(inv)}
                        className="px-2.5 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-750 text-slate-200 text-[11px] font-bold transition"
                      >
                        Breakdown
                      </button>

                      {inv.paymentStatus === 'PENDING' ? (
                        <button
                          onClick={() => handlePayNow(inv)}
                          className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-navy-950 font-black text-[11px] shadow-glow-cyan transition"
                        >
                          Pay ₹{inv.totalAmount}
                        </button>
                      ) : (
                        <button
                          onClick={() => alert(`Downloading verified tax receipt for ${inv.invoiceNumber}`)}
                          className="p-1.5 rounded-lg bg-navy-800 hover:bg-navy-750 text-slate-400 hover:text-white transition"
                          title="Download Receipt PDF"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Breakdown Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg rounded-2xl bg-navy-900 border border-navy-700 p-6 space-y-4 shadow-2xl relative">
            <button
              onClick={() => setSelectedInvoice(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Receipt className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Invoice #{selectedInvoice.invoiceNumber}</h3>
                <p className="text-xs text-slate-400">{selectedInvoice.hospitalName}</p>
              </div>
            </div>

            {/* Line Items */}
            <div className="rounded-xl border border-navy-800 overflow-hidden text-xs">
              <table className="w-full text-left text-slate-300">
                <thead className="bg-navy-950 text-[10px] uppercase font-bold text-slate-400 border-b border-navy-800">
                  <tr>
                    <th className="py-2.5 px-3">Service / Item</th>
                    <th className="py-2.5 px-3 text-center">Qty</th>
                    <th className="py-2.5 px-3 text-right">Rate</th>
                    <th className="py-2.5 px-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-800 bg-navy-950/60">
                  {selectedInvoice.itemDetails.map((item, i) => (
                    <tr key={i}>
                      <td className="py-2.5 px-3 font-medium text-white">{item.description}</td>
                      <td className="py-2.5 px-3 text-center font-mono">{item.quantity}</td>
                      <td className="py-2.5 px-3 text-right font-mono">₹{item.unitPrice}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-white">₹{item.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-3.5 rounded-xl bg-navy-950 border border-navy-800 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal:</span>
                <span className="font-mono">₹{selectedInvoice.amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Healthcare GST / Tax:</span>
                <span className="font-mono">₹{selectedInvoice.taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-white pt-1 border-t border-navy-900">
                <span>Net Total:</span>
                <span className="font-mono text-cyan-300">₹{selectedInvoice.totalAmount.toFixed(2)}</span>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedInvoice(null)}
                className="px-4 py-2 rounded-xl bg-navy-800 hover:bg-navy-750 text-xs font-bold text-white transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Simulated Razorpay Checkout Modal */}
      {isCheckoutOpen && payingInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/85 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md rounded-2xl bg-navy-900 border border-cyan-500/40 p-6 space-y-5 shadow-2xl relative">
            <button
              onClick={() => setIsCheckoutOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-emerald-400 flex items-center justify-center text-navy-950 font-black">
                ₹
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Secure Payment Checkout</h3>
                <p className="text-xs text-slate-400">Razorpay / UPI Payment Gateway Simulator</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-navy-950 border border-navy-800 text-xs space-y-1.5">
              <div className="flex justify-between text-slate-400">
                <span>Payable Amount:</span>
                <span className="font-mono font-bold text-base text-white">₹{payingInvoice.totalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Payee:</span>
                <span className="font-semibold text-slate-200">{payingInvoice.hospitalName}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Invoice:</span>
                <span className="font-mono text-cyan-300">#{payingInvoice.invoiceNumber}</span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2 text-xs">
              <span className="font-bold text-slate-300">Choose Payment Method:</span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedPayMethod('UPI')}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition ${
                    selectedPayMethod === 'UPI'
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 font-bold'
                      : 'bg-navy-950 border-navy-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <QrCode className="h-5 w-5" />
                  <span>UPI / QR</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPayMethod('CARD')}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition ${
                    selectedPayMethod === 'CARD'
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 font-bold'
                      : 'bg-navy-950 border-navy-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <CreditCard className="h-5 w-5" />
                  <span>Cards</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPayMethod('NETBANKING')}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition ${
                    selectedPayMethod === 'NETBANKING'
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 font-bold'
                      : 'bg-navy-950 border-navy-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <Building2 className="h-5 w-5" />
                  <span>NetBanking</span>
                </button>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-cyan-950/20 border border-cyan-500/30 text-[11px] text-cyan-300 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-cyan-400" />
              <span>Simulated Sandbox Environment: No live money will be charged.</span>
            </div>

            <button
              onClick={handleConfirmPayment}
              disabled={isProcessing}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-navy-950 font-extrabold text-xs shadow-glow-cyan transition active:scale-98 disabled:opacity-50"
            >
              {isProcessing ? 'Processing Transaction with Bank...' : `Authorize & Pay ₹${payingInvoice.totalAmount.toFixed(2)}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
