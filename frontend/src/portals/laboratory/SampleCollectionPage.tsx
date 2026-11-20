import React, { useState } from 'react';
import {
  Microscope,
  Barcode,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Thermometer,
  User,
  Search,
  Sparkles,
  QrCode,
  Tag
} from 'lucide-react';
import { LabOrder } from '../../types/index.js';
import { MOCK_LAB_ORDERS } from './LabDashboard.js';

export const SampleCollectionPage: React.FC = () => {
  const [orders, setOrders] = useState<LabOrder[]>(MOCK_LAB_ORDERS);
  const [selectedOrder, setSelectedOrder] = useState<LabOrder | null>(
    orders.find((o) => o.status === 'ORDERED') || orders[0]
  );

  // Form states
  const [barcodeInput, setBarcodeInput] = useState(
    `BAR-${Math.floor(10000 + Math.random() * 90000)}`
  );
  const [specimenType, setSpecimenType] = useState('Whole Blood (EDTA)');
  const [phlebotomistName, setPhlebotomistName] = useState('Phlebotomist S. Meena');
  const [storageCondition, setStorageCondition] = useState<'AMBIENT' | 'REFRIGERATED_4C' | 'FROZEN_MINUS_20C'>('REFRIGERATED_4C');
  const [notes, setNotes] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const awaitingOrders = orders.filter((o) => o.status === 'ORDERED');
  const collectedOrders = orders.filter((o) => o.status !== 'ORDERED' && o.specimen);

  const handleRecordCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    const updatedSpecimen = {
      id: `spec-${Date.now()}`,
      labOrderId: selectedOrder.id,
      barcode: barcodeInput,
      specimenType,
      collectedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
      collectedByName: phlebotomistName,
      storageCondition,
      status: 'COLLECTED' as const
    };

    const updatedOrders = orders.map((o) => {
      if (o.id === selectedOrder.id) {
        return {
          ...o,
          status: 'SAMPLE_COLLECTED' as const,
          specimen: updatedSpecimen,
          updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
        };
      }
      return o;
    });

    setOrders(updatedOrders);
    setSuccessMessage(`Specimen ${barcodeInput} successfully collected for ${selectedOrder.patientName}!`);
    setTimeout(() => setSuccessMessage(''), 4000);

    // Pick next awaiting order
    const nextAwaiting = updatedOrders.find((o) => o.status === 'ORDERED');
    setSelectedOrder(nextAwaiting || null);
    setBarcodeInput(`BAR-${Math.floor(10000 + Math.random() * 90000)}`);
  };

  const handleGenerateBarcode = () => {
    setBarcodeInput(`BAR-${Math.floor(10000 + Math.random() * 90000)}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
            <Microscope className="h-6 w-6 text-cyan-400" />
            Specimen Intake & Phlebotomy Station
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Barcode custody tracking, temperature logging, and chain-of-custody transfer.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30">
            {awaitingOrders.length} Samples Awaiting Intake
          </span>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Two-Column Grid: Queue on left, Custody Intake form on right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Awaiting Sample Queue */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl bg-navy-900 border border-navy-700 p-4 space-y-3 shadow-xl">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-400" />
              Pending Phlebotomy Queue ({awaitingOrders.length})
            </h2>

            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {awaitingOrders.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-xs">
                  All test orders have collected specimens!
                </div>
              ) : (
                awaitingOrders.map((ord) => (
                  <div
                    key={ord.id}
                    onClick={() => setSelectedOrder(ord)}
                    className={`p-3.5 rounded-xl border transition cursor-pointer ${
                      selectedOrder?.id === ord.id
                        ? 'bg-navy-800 border-cyan-500 shadow-glow-cyan'
                        : 'bg-navy-950 border-navy-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-bold text-white text-xs">{ord.patientName}</div>
                        <div className="text-[11px] text-slate-400">{ord.testName}</div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[9px] font-extrabold border ${
                          ord.priority === 'STAT_EMERGENCY'
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse'
                            : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}
                      >
                        {ord.priority}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
                      <span>Order #{ord.orderNumber}</span>
                      <span>Requested: {ord.createdAt}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recently Collected Log */}
          <div className="rounded-2xl bg-navy-900 border border-navy-700 p-4 space-y-3">
            <h3 className="text-xs font-bold text-slate-300 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Recent Custody Log ({collectedOrders.length})
            </h3>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1 text-xs">
              {collectedOrders.map((ord) => (
                <div key={ord.id} className="p-2.5 rounded-lg bg-navy-950 border border-navy-800 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-slate-200">{ord.patientName}</div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {ord.specimen?.barcode} • {ord.specimen?.specimenType}
                    </div>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-bold">COLLECTED</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Custody Intake Form */}
        <div className="lg:col-span-7">
          {selectedOrder ? (
            <div className="rounded-2xl bg-navy-900 border border-navy-700 p-6 space-y-6 shadow-xl">
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Barcode className="h-5 w-5 text-cyan-400" />
                    Record Specimen Custody
                  </h2>
                  <span className="text-xs font-mono text-cyan-300 bg-cyan-950/60 border border-cyan-800 px-2 py-0.5 rounded">
                    Order #{selectedOrder.orderNumber}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Assign sample barcode, verify patient identity, and log storage condition.
                </p>
              </div>

              {/* Patient and Test Summary Card */}
              <div className="p-4 rounded-xl bg-navy-950 border border-navy-800 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500">Patient:</span>
                  <p className="font-bold text-white mt-0.5">{selectedOrder.patientName}</p>
                  <p className="text-[11px] text-slate-400">{selectedOrder.patientPhone}</p>
                </div>
                <div>
                  <span className="text-slate-500">Test Required:</span>
                  <p className="font-bold text-cyan-300 mt-0.5">{selectedOrder.testName}</p>
                  <p className="text-[11px] text-slate-400">{selectedOrder.category}</p>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleRecordCollection} className="space-y-4 text-xs">
                {/* Barcode Scanner / Generator */}
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Specimen Barcode Tag *</label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Barcode className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={barcodeInput}
                        onChange={(e) => setBarcodeInput(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-white font-mono font-bold focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleGenerateBarcode}
                      className="px-3 py-2 rounded-xl bg-navy-800 hover:bg-navy-750 text-slate-200 border border-navy-700 flex items-center gap-1.5 font-bold transition"
                      title="Generate new unique barcode"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                      <span>Regen</span>
                    </button>
                  </div>
                </div>

                {/* Specimen Type */}
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Specimen Type & Container *</label>
                  <select
                    value={specimenType}
                    onChange={(e) => setSpecimenType(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Whole Blood (EDTA - Purple Top)">Whole Blood (EDTA - Purple Top)</option>
                    <option value="Serum (SST Gel Separator - Gold Top)">Serum (SST Gel Separator - Gold Top)</option>
                    <option value="Fluoride Plasma (Glucose - Grey Top)">Fluoride Plasma (Glucose - Grey Top)</option>
                    <option value="Citrate Plasma (Coagulation - Light Blue Top)">Citrate Plasma (Coagulation - Light Blue Top)</option>
                    <option value="Midstream Clean Catch Urine Container">Midstream Clean Catch Urine Container</option>
                    <option value="Nasopharyngeal / Throat Swab (VTM)">Nasopharyngeal / Throat Swab (VTM)</option>
                    <option value="Cerebrospinal Fluid (Sterile Universal)">Cerebrospinal Fluid (Sterile Universal)</option>
                  </select>
                </div>

                {/* Storage Condition & Phlebotomist */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Storage Condition *</label>
                    <select
                      value={storageCondition}
                      onChange={(e) => setStorageCondition(e.target.value as any)}
                      className="w-full px-3 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                    >
                      <option value="REFRIGERATED_4C">Refrigerated (2°C - 8°C)</option>
                      <option value="AMBIENT">Ambient Room Temp (20°C - 25°C)</option>
                      <option value="FROZEN_MINUS_20C">Frozen (-20°C or below)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Phlebotomist / Technician</label>
                    <input
                      type="text"
                      value={phlebotomistName}
                      onChange={(e) => setPhlebotomistName(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                {/* Phlebotomy Observations */}
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Collection Notes (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Fasting confirmed, left antecubital vein, adequate volume"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-navy-950 font-extrabold shadow-glow-cyan text-xs transition active:scale-98"
                  >
                    Confirm Sample Collection & Advance to Analysis
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="rounded-2xl bg-navy-900 border border-navy-700 p-12 text-center text-slate-500 text-xs">
              Select an order from the pending queue to record specimen collection.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
