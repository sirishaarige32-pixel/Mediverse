import React, { useState } from 'react';
import {
  UserCog,
  Plus,
  Search,
  CheckCircle2,
  Phone,
  ShieldCheck,
  Building2,
  X
} from 'lucide-react';
import { HospitalStaffMember } from '../../types/index.js';

const MOCK_HOSPITAL_STAFF: HospitalStaffMember[] = [
  {
    id: 'hstaff-1',
    hospitalId: 'hosp-1',
    userId: 'u-10',
    fullName: 'Ravi Teja V.',
    phone: '+91 98480 55441',
    role: 'RECEPTIONIST',
    department: 'Central OPD Registration Desk 1',
    isActive: true,
    joinedDate: '2024-03-10'
  },
  {
    id: 'hstaff-2',
    hospitalId: 'hosp-1',
    userId: 'u-11',
    fullName: 'M. Sridevi',
    phone: '+91 94401 77882',
    role: 'RECEPTIONIST',
    department: 'Emergency Triage & Casualty Intake',
    isActive: true,
    joinedDate: '2024-05-15'
  },
  {
    id: 'hstaff-3',
    hospitalId: 'hosp-1',
    userId: 'u-12',
    fullName: 'Anitha Kumari',
    phone: '+91 97766 11223',
    role: 'NURSE',
    department: 'Cardiology Pre-Op & ECG Station',
    isActive: true,
    joinedDate: '2023-11-20'
  }
];

export const HospitalStaffPage: React.FC = () => {
  const [staff, setStaff] = useState<HospitalStaffMember[]>(MOCK_HOSPITAL_STAFF);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'RECEPTIONIST' | 'NURSE' | 'HOSPITAL_STAFF'>('RECEPTIONIST');
  const [department, setDepartment] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone) return;

    const newStaff: HospitalStaffMember = {
      id: `hstaff-${Date.now()}`,
      hospitalId: 'hosp-1',
      userId: `u-${Date.now()}`,
      fullName,
      phone,
      role,
      department: department || 'OPD Desk',
      isActive: true,
      joinedDate: new Date().toISOString().slice(0, 10)
    };

    setStaff([newStaff, ...staff]);
    setIsModalOpen(false);
    setFullName('');
    setPhone('');
    setDepartment('');
  };

  const filtered = staff.filter((s) =>
    s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.department && s.department.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
            <UserCog className="h-6 w-6 text-cyan-400" />
            Hospital Front Desk & Operational Staff
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Receptionists, triage nurses, and front-desk coordinators managing live walk-in dispensers.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 text-navy-950 font-extrabold text-xs shadow-glow-cyan transition hover:from-cyan-400 hover:to-emerald-300"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Add Staff Member</span>
        </button>
      </div>

      {/* Search */}
      <div className="p-4 rounded-2xl bg-navy-900 border border-navy-700">
        <div className="relative max-w-md">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search staff by name or desk..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((s) => (
          <div
            key={s.id}
            className="rounded-2xl bg-navy-900 border border-navy-700 p-5 space-y-4 hover:border-cyan-500/40 transition shadow-xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-white">{s.fullName}</h3>
                <p className="text-xs text-slate-400">{s.department}</p>
              </div>

              <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                {s.role}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-navy-950 border border-navy-800 text-xs space-y-1.5">
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-500">Contact:</span>
                <span className="font-mono font-bold text-white">{s.phone}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-500">Active Since:</span>
                <span className="text-slate-400">{s.joinedDate}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] pt-1">
              <span className="text-emerald-400 font-bold">● Shift Active</span>
              <button
                onClick={() => alert(`Reset password/PIN dispatched for ${s.fullName}`)}
                className="text-xs text-cyan-400 hover:underline"
              >
                Reset Access PIN
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Staff Modal */}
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
                <h3 className="text-base font-bold text-white">Add Hospital Staff</h3>
                <p className="text-xs text-slate-400">Assign front desk registration privileges</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Suresh Goud"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Mobile Phone *</label>
                <input
                  type="text"
                  required
                  placeholder="+91 98000 00000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Role *</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-slate-300 focus:outline-none focus:border-cyan-500"
                >
                  <option value="RECEPTIONIST">Receptionist (Dispense Walk-In Tokens)</option>
                  <option value="NURSE">Triage Nurse (Vitals & Chief Complaint)</option>
                  <option value="HOSPITAL_STAFF">Hospital Administrative Staff</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Assigned Desk / Station</label>
                <input
                  type="text"
                  placeholder="e.g. Central Counter 3"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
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
                Create Staff Account
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
