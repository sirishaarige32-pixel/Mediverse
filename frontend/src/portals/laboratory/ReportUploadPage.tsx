import React, { useState } from 'react';
import {
  FileUp,
  FlaskConical,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  UploadCloud,
  FileText,
  Clock,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { LabOrder, LabResultItem } from '../../types/index.js';
import { MOCK_LAB_ORDERS } from './LabDashboard.js';

export const ReportUploadPage: React.FC = () => {
  const [orders, setOrders] = useState<LabOrder[]>(MOCK_LAB_ORDERS);
  const eligibleOrders = orders.filter(
    (o) => o.status === 'SAMPLE_COLLECTED' || o.status === 'ORDERED'
  );

  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    eligibleOrders[0]?.id || ''
  );
  const selectedOrder = orders.find((o) => o.id === selectedOrderId);

  // Upload or manual entry mode
  const [entryMode, setEntryMode] = useState<'STRUCTURED' | 'PDF_UPLOAD'>('STRUCTURED');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [clinicalSummary, setClinicalSummary] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  // Structured parameters table
  const [parameters, setParameters] = useState<LabResultItem[]>([
    { id: 'p1', parameterName: 'Hemoglobin', value: '13.8', unit: 'g/dL', referenceRange: '13.0 - 17.0', flag: 'NORMAL' },
    { id: 'p2', parameterName: 'Total Leucocyte Count (WBC)', value: '8200', unit: '/cumm', referenceRange: '4000 - 11000', flag: 'NORMAL' },
    { id: 'p3', parameterName: 'Platelet Count', value: '240000', unit: '/cumm', referenceRange: '150000 - 450000', flag: 'NORMAL' }
  ]);

  const handleAddParameter = () => {
    setParameters([
      ...parameters,
      {
        id: `p-${Date.now()}`,
        parameterName: '',
        value: '',
        unit: '',
        referenceRange: '',
        flag: 'NORMAL'
      }
    ]);
  };

  const handleUpdateParameter = (id: string, field: keyof LabResultItem, value: any) => {
    setParameters(
      parameters.map((p) => {
        if (p.id === id) {
          return { ...p, [field]: value };
        }
        return p;
      })
    );
  };

  const handleDeleteParameter = (id: string) => {
    setParameters(parameters.filter((p) => p.id !== id));
  };

  const handleFileDrop = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadedFileName(e.target.files[0].name);
    }
  };

  const handleSubmitForReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    const updatedOrders = orders.map((o) => {
      if (o.id === selectedOrderId) {
        return {
          ...o,
          status: 'PENDING_SUPERVISOR_APPROVAL' as const,
          results: entryMode === 'STRUCTURED' ? parameters : undefined,
          reportFileUrl: uploadedFileName ? `/mock/reports/${uploadedFileName}` : undefined,
          reportFileSize: uploadedFileName ? '320 KB' : undefined,
          clinicalNotes: clinicalSummary || o.clinicalNotes,
          updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
        };
      }
      return o;
    });

    setOrders(updatedOrders);
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      setUploadedFileName('');
      setClinicalSummary('');
    }, 4500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
            <FileUp className="h-6 w-6 text-emerald-400" />
            Enter / Upload Diagnostic Results
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Input structured analyzer values or upload authorized laboratory PDF documentation.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-navy-900 border border-navy-700 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setEntryMode('STRUCTURED')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              entryMode === 'STRUCTURED'
                ? 'bg-cyan-500 text-navy-950 shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Structured Data Entry
          </button>
          <button
            type="button"
            onClick={() => setEntryMode('PDF_UPLOAD')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              entryMode === 'PDF_UPLOAD'
                ? 'bg-cyan-500 text-navy-950 shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            PDF Report Dropzone
          </button>
        </div>
      </div>

      {isSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fade-in shadow-glow-emerald">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <span>
            Diagnostic results saved and submitted to Laboratory Supervisor for clinical verification!
          </span>
        </div>
      )}

      {/* Main Form */}
      <form onSubmit={handleSubmitForReview} className="space-y-6">
        {/* Order Selector Card */}
        <div className="rounded-2xl bg-navy-900 border border-navy-700 p-5 space-y-4 shadow-xl">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Clock className="h-4 w-4 text-cyan-400" />
            1. Select Test Order for Results Entry
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Active Orders Awaiting Results *
              </label>
              <select
                value={selectedOrderId}
                onChange={(e) => setSelectedOrderId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-xs text-white focus:outline-none focus:border-cyan-500"
              >
                {eligibleOrders.map((ord) => (
                  <option key={ord.id} value={ord.id}>
                    {ord.orderNumber} - {ord.patientName} ({ord.testName})
                  </option>
                ))}
              </select>
            </div>

            {selectedOrder && (
              <div className="p-3.5 rounded-xl bg-navy-950 border border-navy-800 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-white">{selectedOrder.patientName}</div>
                  <div className="text-[11px] text-slate-400">
                    Test: <span className="text-cyan-300 font-semibold">{selectedOrder.testName}</span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Priority: {selectedOrder.priority} • Doctor: {selectedOrder.orderingDoctorName}
                  </div>
                </div>

                <div className="text-right">
                  <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    {selectedOrder.status.replace(/_/g, ' ')}
                  </span>
                  {selectedOrder.specimen && (
                    <div className="text-[10px] text-emerald-400 font-mono mt-1">
                      Barcode: {selectedOrder.specimen.barcode}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Entry Area: Structured or PDF */}
        {entryMode === 'STRUCTURED' ? (
          <div className="rounded-2xl bg-navy-900 border border-navy-700 p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <FlaskConical className="h-4 w-4 text-cyan-400" />
                  2. Analyzed Biomarkers & Quantitative Values
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Values will automatically be mapped to standard LOINC formats and verified against biological reference ranges.
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddParameter}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy-800 hover:bg-navy-750 text-cyan-300 border border-cyan-500/30 text-xs font-bold transition"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Row</span>
              </button>
            </div>

            {/* Table of Parameters */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-navy-950/80 text-[11px] font-extrabold uppercase tracking-wider text-slate-400 border-b border-navy-700">
                  <tr>
                    <th className="py-2.5 px-3">Parameter / Biomarker</th>
                    <th className="py-2.5 px-3">Result Value</th>
                    <th className="py-2.5 px-3">Unit</th>
                    <th className="py-2.5 px-3">Reference Interval</th>
                    <th className="py-2.5 px-3">Interpretation Flag</th>
                    <th className="py-2.5 px-3 text-right">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-800">
                  {parameters.map((param) => (
                    <tr key={param.id} className="hover:bg-navy-800/30 transition">
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          required
                          value={param.parameterName}
                          onChange={(e) => handleUpdateParameter(param.id, 'parameterName', e.target.value)}
                          placeholder="e.g. Hemoglobin"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-navy-950 border border-navy-700 text-white font-semibold focus:outline-none focus:border-cyan-500"
                        />
                      </td>

                      <td className="py-2 px-3">
                        <input
                          type="text"
                          required
                          value={param.value}
                          onChange={(e) => handleUpdateParameter(param.id, 'value', e.target.value)}
                          placeholder="e.g. 14.2"
                          className="w-28 px-2.5 py-1.5 rounded-lg bg-navy-950 border border-navy-700 text-white font-mono font-bold focus:outline-none focus:border-cyan-500"
                        />
                      </td>

                      <td className="py-2 px-3">
                        <input
                          type="text"
                          value={param.unit}
                          onChange={(e) => handleUpdateParameter(param.id, 'unit', e.target.value)}
                          placeholder="e.g. g/dL"
                          className="w-24 px-2.5 py-1.5 rounded-lg bg-navy-950 border border-navy-700 text-slate-300 focus:outline-none focus:border-cyan-500"
                        />
                      </td>

                      <td className="py-2 px-3">
                        <input
                          type="text"
                          value={param.referenceRange}
                          onChange={(e) => handleUpdateParameter(param.id, 'referenceRange', e.target.value)}
                          placeholder="e.g. 13.0 - 17.0"
                          className="w-32 px-2.5 py-1.5 rounded-lg bg-navy-950 border border-navy-700 text-slate-300 focus:outline-none focus:border-cyan-500"
                        />
                      </td>

                      <td className="py-2 px-3">
                        <select
                          value={param.flag || 'NORMAL'}
                          onChange={(e) => handleUpdateParameter(param.id, 'flag', e.target.value)}
                          className={`px-2 py-1.5 rounded-lg font-bold text-xs bg-navy-950 border ${
                            param.flag === 'HIGH'
                              ? 'text-rose-400 border-rose-500/40'
                              : param.flag === 'LOW'
                              ? 'text-amber-400 border-amber-500/40'
                              : param.flag === 'CRITICAL'
                              ? 'text-red-400 border-red-500/80 animate-pulse'
                              : 'text-emerald-400 border-emerald-500/40'
                          }`}
                        >
                          <option value="NORMAL">NORMAL</option>
                          <option value="HIGH">HIGH (↑)</option>
                          <option value="LOW">LOW (↓)</option>
                          <option value="CRITICAL">CRITICAL (!)</option>
                        </select>
                      </td>

                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteParameter(param.id)}
                          className="p-1 rounded text-slate-400 hover:text-rose-400 transition"
                          title="Remove Parameter"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-navy-900 border border-navy-700 p-5 space-y-4 shadow-xl">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <UploadCloud className="h-4 w-4 text-emerald-400" />
              2. Upload Certified PDF Diagnostic Document
            </h2>

            <div className="border-2 border-dashed border-navy-700 hover:border-cyan-500/50 rounded-2xl p-8 text-center bg-navy-950/60 transition group">
              <input
                type="file"
                accept=".pdf,.png,.jpg"
                id="report-file-input"
                className="hidden"
                onChange={handleFileDrop}
              />
              <label htmlFor="report-file-input" className="cursor-pointer block space-y-3">
                <div className="h-12 w-12 mx-auto rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition">
                  <UploadCloud className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-xs font-bold text-cyan-400 group-hover:underline">
                    Click to select file
                  </span>
                  <span className="text-xs text-slate-400"> or drag and drop laboratory report PDF</span>
                </div>
                <p className="text-[10px] text-slate-500">
                  Supported formats: PDF, PNG, JPG (NABL watermark & certified stamp recommended, max 15MB)
                </p>
              </label>

              {uploadedFileName && (
                <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-900 border border-cyan-500/40 text-xs font-bold text-white">
                  <FileText className="h-4 w-4 text-cyan-400" />
                  <span>{uploadedFileName}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Clinical Summary & Pathologist Sign-off */}
        <div className="rounded-2xl bg-navy-900 border border-navy-700 p-5 space-y-3 shadow-xl">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-amber-400" />
            3. Clinical Impression & Pathologist Comments
          </h2>

          <div>
            <textarea
              rows={3}
              placeholder="e.g. Findings correlate with microcytic hypochromic anemia. Recommend serum ferritin and clinical correlation..."
              value={clinicalSummary}
              onChange={(e) => setClinicalSummary(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
            <span>
              Quality Gate: Submitting will place report in "Pending Supervisor Approval". Only verified Pathologists can release to patient EHR and ABHA gateway.
            </span>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-navy-950 text-xs font-extrabold shadow-glow-cyan transition active:scale-98"
            >
              Submit Report for Supervisor Sign-Off
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
