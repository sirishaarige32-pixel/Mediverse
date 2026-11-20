import React, { useState } from 'react';
import {
  Building2,
  Users,
  Activity,
  Plus,
  Search,
  CheckCircle2,
  Layers,
  Sparkles,
  MapPin,
  X
} from 'lucide-react';
import { HospitalDepartment } from '../../types/index.js';

const MOCK_DEPARTMENTS: HospitalDepartment[] = [
  {
    id: 'dept-1',
    hospitalId: 'hosp-1',
    name: 'Cardiology & Cardiac Surgery',
    headDoctorName: 'Dr. Srinivas Rao, MD, DM',
    activeDoctorsCount: 6,
    totalConsultationsToday: 38,
    currentQueueLength: 8,
    floorWing: 'Block A, 2nd Floor'
  },
  {
    id: 'dept-2',
    hospitalId: 'hosp-1',
    name: 'Endocrinology & Diabetology',
    headDoctorName: 'Dr. Priya Nair, MD',
    activeDoctorsCount: 4,
    totalConsultationsToday: 29,
    currentQueueLength: 5,
    floorWing: 'Block B, 1st Floor'
  },
  {
    id: 'dept-3',
    hospitalId: 'hosp-1',
    name: 'Orthopedics & Joint Replacement',
    headDoctorName: 'Dr. Ananya Roy, MS',
    activeDoctorsCount: 5,
    totalConsultationsToday: 34,
    currentQueueLength: 6,
    floorWing: 'Block C, Ground Floor'
  },
  {
    id: 'dept-4',
    hospitalId: 'hosp-1',
    name: 'Pediatrics & Neonatology',
    headDoctorName: 'Dr. Priya Sharma, MD',
    activeDoctorsCount: 4,
    totalConsultationsToday: 22,
    currentQueueLength: 3,
    floorWing: 'Block A, 3rd Floor'
  },
  {
    id: 'dept-5',
    hospitalId: 'hosp-1',
    name: 'Emergency & Trauma Critical Care',
    headDoctorName: 'Dr. Vivek Sharma, MS',
    activeDoctorsCount: 8,
    totalConsultationsToday: 54,
    currentQueueLength: 12,
    floorWing: 'Ground Floor, North Wing'
  }
];

export const HospitalDepartments: React.FC = () => {
  const [departments, setDepartments] = useState<HospitalDepartment[]>(MOCK_DEPARTMENTS);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [floorWing, setFloorWing] = useState('');
  const [headDoctorName, setHeadDoctorName] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    const newDept: HospitalDepartment = {
      id: `dept-${Date.now()}`,
      hospitalId: 'hosp-1',
      name,
      headDoctorName: headDoctorName || 'To Be Assigned',
      activeDoctorsCount: 1,
      totalConsultationsToday: 0,
      currentQueueLength: 0,
      floorWing: floorWing || 'Block A'
    };

    setDepartments([...departments, newDept]);
    setIsModalOpen(false);
    setName('');
    setFloorWing('');
    setHeadDoctorName('');
  };

  const filtered = departments.filter((d) =>
    d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.floorWing.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
            <Building2 className="h-6 w-6 text-cyan-400" />
            Clinical Departments & OPD Wings
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Department roster, staffing allocation, wing management, and live consultation load.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 text-navy-950 font-extrabold text-xs shadow-glow-cyan transition hover:from-cyan-400 hover:to-emerald-300"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Add Clinical Department</span>
        </button>
      </div>

      {/* Search */}
      <div className="p-4 rounded-2xl bg-navy-900 border border-navy-700">
        <div className="relative max-w-md">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search departments or wings..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Departments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((dept) => (
          <div
            key={dept.id}
            className="rounded-2xl bg-navy-900 border border-navy-700 p-5 space-y-4 hover:border-cyan-500/40 transition shadow-xl"
          >
            <div>
              <div className="flex items-center gap-2 text-[11px] text-cyan-400 font-medium">
                <MapPin className="h-3.5 w-3.5" />
                <span>{dept.floorWing}</span>
              </div>
              <h3 className="text-base font-bold text-white mt-1">{dept.name}</h3>
              <p className="text-xs text-slate-400 mt-0.5">Head: {dept.headDoctorName}</p>
            </div>

            <div className="p-3 rounded-xl bg-navy-950 border border-navy-800 grid grid-cols-3 gap-2 text-center text-xs">
              <div>
                <span className="text-[10px] text-slate-500 block">Doctors</span>
                <span className="font-bold text-white text-sm">{dept.activeDoctorsCount}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">Today OPD</span>
                <span className="font-bold text-emerald-400 text-sm">{dept.totalConsultationsToday}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">In Queue</span>
                <span className="font-bold text-amber-400 text-sm">{dept.currentQueueLength}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Department Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm animate-fade-in">
          <form
            onSubmit={handleAdd}
            className="w-full max-w-md rounded-2xl bg-navy-900 border border-navy-700 p-6 space-y-4 shadow-2xl relative"
          >
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Plus className="h-5 w-5 stroke-[2.5]" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Add Department</h3>
                <p className="text-xs text-slate-400">Configure new medical specialty unit</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Department Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Neurology & Neurosurgery"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Head of Department (HOD)</label>
                <input
                  type="text"
                  placeholder="e.g. Dr. K. Viswanathan, M.Ch"
                  value={headDoctorName}
                  onChange={(e) => setHeadDoctorName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Floor & Wing Location</label>
                <input
                  type="text"
                  placeholder="e.g. Block C, 3rd Floor"
                  value={floorWing}
                  onChange={(e) => setFloorWing(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-navy-800 hover:bg-navy-750 text-xs font-bold text-slate-300 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-navy-950 text-xs font-extrabold shadow-glow-cyan transition"
              >
                Save Department
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
