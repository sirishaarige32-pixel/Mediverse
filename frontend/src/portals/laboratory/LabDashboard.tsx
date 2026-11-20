import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FlaskConical,
  ClipboardList,
  Microscope,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowUpRight,
  Search,
  Filter,
  FileText,
  Activity,
  Plus,
  Network,
  ChevronRight,
  ShieldCheck,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { LabOrder } from '../../types/index.js';

// Realistic sample orders for clinical lab
export const MOCK_LAB_ORDERS: LabOrder[] = [
  {
    id: 'ord-101',
    orderNumber: 'LAB-2026-0891',
    hospitalId: 'hosp-1',
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
    patientId: 'pat-1',
    patientName: 'Ramesh Varma',
    patientPhone: '+91 98480 22334',
    patientAge: 52,
    patientGender: 'Male',
    orderingDoctorId: 'doc-1',
    orderingDoctorName: 'Dr. Srinivas Rao, MD (Cardiology)',
    testCode: 'LOINC-57021-8',
    testName: 'Complete Blood Count (CBC) with Differential',
    category: 'Hematology',
    priority: 'STAT_EMERGENCY',
    status: 'SAMPLE_COLLECTED',
    clinicalNotes: 'Pre-op cardiac assessment; rule out acute infection/anemia',
    createdAt: '2026-11-18 07:30',
    updatedAt: '2026-11-18 08:15',
    specimen: {
      id: 'spec-1',
      labOrderId: 'ord-101',
      barcode: 'BAR-EDTA-88219',
      specimenType: 'Whole Blood (EDTA)',
      collectedAt: '2026-11-18 08:10',
      collectedByName: 'Phlebotomist S. Meena',
      storageCondition: 'REFRIGERATED_4C',
      status: 'COLLECTED'
    }
  },
  {
    id: 'ord-102',
    orderNumber: 'LAB-2026-0892',
    hospitalId: 'hosp-1',
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
    patientId: 'pat-2',
    patientName: 'Sunita Sharma',
    patientPhone: '+91 94401 55667',
    patientAge: 44,
    patientGender: 'Female',
    orderingDoctorId: 'doc-2',
    orderingDoctorName: 'Dr. Priya Nair, MD (Endocrinology)',
    testCode: 'LOINC-4548-4',
    testName: 'HbA1c & Fasting Lipid Panel',
    category: 'Biochemistry',
    priority: 'ROUTINE',
    status: 'PENDING_SUPERVISOR_APPROVAL',
    clinicalNotes: 'Type 2 Diabetes quarterly monitoring. Prior HbA1c: 7.8%',
    createdAt: '2026-11-18 06:45',
    updatedAt: '2026-11-18 08:40',
    specimen: {
      id: 'spec-2',
      labOrderId: 'ord-102',
      barcode: 'BAR-SER-44910',
      specimenType: 'Serum & Fluoride Plasma',
      collectedAt: '2026-11-18 07:15',
      collectedByName: 'Phlebotomist K. Kumar',
      storageCondition: 'REFRIGERATED_4C',
      status: 'COLLECTED'
    },
    results: [
      { id: 'res-1', parameterName: 'Glycated Hemoglobin (HbA1c)', value: '7.1', unit: '%', referenceRange: '< 5.7', flag: 'HIGH' },
      { id: 'res-2', parameterName: 'Estimated Avg Glucose (eAG)', value: '157', unit: 'mg/dL', referenceRange: '70 - 100', flag: 'HIGH' },
      { id: 'res-3', parameterName: 'Total Cholesterol', value: '188', unit: 'mg/dL', referenceRange: '< 200', flag: 'NORMAL' },
      { id: 'res-4', parameterName: 'LDL Cholesterol', value: '112', unit: 'mg/dL', referenceRange: '< 100', flag: 'HIGH' },
      { id: 'res-5', parameterName: 'Triglycerides', value: '165', unit: 'mg/dL', referenceRange: '< 150', flag: 'HIGH' }
    ],
    reportFileUrl: '/mock/reports/lipid_hba1c_0892.pdf',
    reportFileSize: '245 KB'
  },
  {
    id: 'ord-103',
    orderNumber: 'LAB-2026-0893',
    hospitalId: 'hosp-1',
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
    patientId: 'pat-3',
    patientName: 'Venkat Reddy',
    patientPhone: '+91 99887 11223',
    patientAge: 68,
    patientGender: 'Male',
    orderingDoctorId: 'doc-3',
    orderingDoctorName: 'Dr. Ananya Roy, MS (Orthopedics)',
    testCode: 'LOINC-1751-7',
    testName: 'Serum Albumin & CRP Quantitative',
    category: 'Biochemistry',
    priority: 'URGENT',
    status: 'ORDERED',
    clinicalNotes: 'Post-operative day 3, assessing systemic inflammation',
    createdAt: '2026-11-18 08:05',
    updatedAt: '2026-11-18 08:05'
  },
  {
    id: 'ord-104',
    orderNumber: 'LAB-2026-0890',
    hospitalId: 'hosp-1',
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
    patientId: 'pat-4',
    patientName: 'Deepa Iyer',
    patientPhone: '+91 97766 55443',
    patientAge: 31,
    patientGender: 'Female',
    orderingDoctorId: 'doc-4',
    orderingDoctorName: 'Dr. Rajesh Gupta, MD (Internal Medicine)',
    testCode: 'LOINC-3016-3',
    testName: 'Thyroid Stimulating Hormone (TSH, Ultrasensitive)',
    category: 'Immunology',
    priority: 'ROUTINE',
    status: 'FINALIZED',
    clinicalNotes: 'Evaluate lethargy, cold intolerance. On Levothyroxine 50mcg.',
    createdAt: '2026-11-17 14:20',
    updatedAt: '2026-11-18 07:10',
    specimen: {
      id: 'spec-4',
      labOrderId: 'ord-104',
      barcode: 'BAR-IMM-99120',
      specimenType: 'Serum',
      collectedAt: '2026-11-17 15:00',
      collectedByName: 'Phlebotomist S. Meena',
      storageCondition: 'REFRIGERATED_4C',
      status: 'COLLECTED'
    },
    results: [
      { id: 'res-6', parameterName: 'Thyroid Stimulating Hormone (TSH)', value: '2.45', unit: 'uIU/mL', referenceRange: '0.45 - 4.50', flag: 'NORMAL' }
    ],
    reportFileUrl: '/mock/reports/tsh_0890.pdf',
    reportFileSize: '180 KB',
    verificationSource: 'HOSPITAL_VERIFIED'
  }
];

export const LabDashboard: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('ALL');

  const filteredOrders = MOCK_LAB_ORDERS.filter((ord) => {
    const matchesSearch =
      ord.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ord.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ord.testName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPriority = priorityFilter === 'ALL' || ord.priority === priorityFilter;
    return matchesSearch && matchesPriority;
  });

  const statCards = [
    {
      title: 'Active Test Orders',
      value: '24',
      sub: '4 awaiting collection',
      icon: ClipboardList,
      color: 'from-blue-500/20 to-cyan-500/10 border-blue-500/30 text-blue-400'
    },
    {
      title: 'STAT Emergency',
      value: '3',
      sub: 'Turnaround < 45 mins',
      icon: AlertTriangle,
      color: 'from-rose-500/20 to-red-500/10 border-rose-500/30 text-rose-400'
    },
    {
      title: 'Awaiting Supervisor Approval',
      value: '7',
      sub: 'Pathologist verification',
      icon: Clock,
      color: 'from-amber-500/20 to-yellow-500/10 border-amber-500/30 text-amber-400'
    },
    {
      title: 'Finalized Today',
      value: '48',
      sub: 'Published to Vault & ABHA',
      icon: CheckCircle2,
      color: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-400'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-navy-900 via-navy-850 to-navy-900 border border-navy-700 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-gradient-to-tr from-cyan-500 to-emerald-400 flex items-center justify-center text-navy-950 shadow-glow-emerald">
            <FlaskConical className="h-8 w-8 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl md:text-2xl font-extrabold text-white tracking-tight">
                Hospital Diagnostic Laboratory Console
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                NABL ACCREDITED
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Sample barcode custody, structured LIS integration, pathologist review queue & ABHA FHIR publisher.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Link
            to="/lab/orders"
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-750 text-slate-200 border border-navy-600 text-xs font-bold transition"
          >
            <Search className="h-4 w-4" />
            <span>Search Orders</span>
          </Link>
          <Link
            to="/lab/upload"
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-navy-950 text-xs font-extrabold shadow-glow-cyan transition"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>Enter / Upload Results</span>
          </Link>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className={`rounded-2xl bg-gradient-to-b ${stat.color} bg-navy-900 border p-5 flex flex-col justify-between shadow-lg`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300">{stat.title}</span>
                <Icon className="h-5 w-5" />
              </div>
              <div className="mt-3">
                <div className="text-2xl font-black text-white">{stat.value}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">{stat.sub}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Action Navigation Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Link
          to="/lab/specimens"
          className="p-4 rounded-xl bg-navy-900 border border-navy-700 hover:border-cyan-500/50 hover:bg-navy-850 transition group flex flex-col items-center text-center space-y-2 shadow"
        >
          <div className="h-10 w-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition">
            <Microscope className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-white group-hover:text-cyan-300">Sample Collection</div>
            <div className="text-[10px] text-slate-400">Barcode scan & intake</div>
          </div>
        </Link>

        <Link
          to="/lab/upload"
          className="p-4 rounded-xl bg-navy-900 border border-navy-700 hover:border-emerald-500/50 hover:bg-navy-850 transition group flex flex-col items-center text-center space-y-2 shadow"
        >
          <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition">
            <Plus className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-white group-hover:text-emerald-300">Upload Reports</div>
            <div className="text-[10px] text-slate-400">PDF drop or manual entry</div>
          </div>
        </Link>

        <Link
          to="/lab/approvals"
          className="p-4 rounded-xl bg-navy-900 border border-navy-700 hover:border-amber-500/50 hover:bg-navy-850 transition group flex flex-col items-center text-center space-y-2 shadow"
        >
          <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 group-hover:scale-110 transition">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-white group-hover:text-amber-300">Supervisor Review</div>
            <div className="text-[10px] text-slate-400">Sign-off & approvals</div>
          </div>
        </Link>

        <Link
          to="/lab/integrations"
          className="p-4 rounded-xl bg-navy-900 border border-navy-700 hover:border-purple-500/50 hover:bg-navy-850 transition group flex flex-col items-center text-center space-y-2 shadow"
        >
          <div className="h-10 w-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 group-hover:scale-110 transition">
            <Network className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-white group-hover:text-purple-300">LIS & FHIR Connectors</div>
            <div className="text-[10px] text-slate-400">HL7 v2 & REST sync</div>
          </div>
        </Link>
      </div>

      {/* Main Table: Active Diagnostic Orders */}
      <div className="rounded-2xl bg-navy-900 border border-navy-700 overflow-hidden shadow-xl">
        <div className="p-4 sm:p-5 border-b border-navy-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-cyan-400" />
              Active Diagnostic Orders
            </h2>
            <p className="text-xs text-slate-400">Real-time status of orders, specimens, and review progress</p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search patient or test..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-navy-950 border border-navy-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-navy-950 border border-navy-700 text-xs text-slate-300 focus:outline-none focus:border-cyan-500"
            >
              <option value="ALL">All Priorities</option>
              <option value="STAT_EMERGENCY">STAT Emergency</option>
              <option value="URGENT">Urgent</option>
              <option value="ROUTINE">Routine</option>
            </select>
          </div>
        </div>

        {/* Orders Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-navy-950/70 text-[11px] font-extrabold uppercase tracking-wider text-slate-400 border-b border-navy-700">
              <tr>
                <th className="py-3 px-4">Order # & Priority</th>
                <th className="py-3 px-4">Patient Information</th>
                <th className="py-3 px-4">Test Requested</th>
                <th className="py-3 px-4">Specimen Status</th>
                <th className="py-3 px-4">Workflow State</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500 text-xs">
                    No matching laboratory orders found.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-navy-800/50 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold text-white">{ord.orderNumber}</div>
                      <span
                        className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                          ord.priority === 'STAT_EMERGENCY'
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse'
                            : ord.priority === 'URGENT'
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                            : 'bg-slate-700/40 text-slate-300 border-slate-600'
                        }`}
                      >
                        {ord.priority.replace('_', ' ')}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white">{ord.patientName}</div>
                      <div className="text-[11px] text-slate-400">
                        {ord.patientGender}, {ord.patientAge} yrs • {ord.patientPhone}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate max-w-[200px]">
                        Ref: {ord.orderingDoctorName}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-200">{ord.testName}</div>
                      <div className="text-[11px] text-cyan-400 font-mono mt-0.5">{ord.category} • {ord.testCode}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      {ord.specimen ? (
                        <div>
                          <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
                            <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
                            <span>{ord.specimen.specimenType}</span>
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                            {ord.specimen.barcode}
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-amber-400">
                          <Clock className="h-3.5 w-3.5" />
                          <span>Awaiting Collection</span>
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                          ord.status === 'FINALIZED'
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                            : ord.status === 'PENDING_SUPERVISOR_APPROVAL'
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                            : ord.status === 'SAMPLE_COLLECTED'
                            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
                            : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}
                      >
                        {ord.status.replace(/_/g, ' ')}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {ord.status === 'ORDERED' && (
                        <Link
                          to="/lab/specimens"
                          className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-navy-950 font-extrabold text-[11px] inline-flex items-center gap-1 transition"
                        >
                          Collect Sample
                        </Link>
                      )}
                      {ord.status === 'SAMPLE_COLLECTED' && (
                        <Link
                          to="/lab/upload"
                          className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-extrabold text-[11px] inline-flex items-center gap-1 transition"
                        >
                          Enter Results
                        </Link>
                      )}
                      {ord.status === 'PENDING_SUPERVISOR_APPROVAL' && (
                        <Link
                          to="/lab/approvals"
                          className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-navy-950 font-extrabold text-[11px] inline-flex items-center gap-1 transition"
                        >
                          Review & Sign
                        </Link>
                      )}
                      {ord.status === 'FINALIZED' && (
                        <Link
                          to="/lab/reports"
                          className="px-3 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-750 text-slate-300 font-bold text-[11px] inline-flex items-center gap-1 transition"
                        >
                          View Report
                        </Link>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
