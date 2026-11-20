import React, { useState } from 'react';
import {
  Users,
  ShieldCheck,
  Plus,
  Search,
  UserCheck,
  FileBadge,
  Mail,
  Phone,
  X
} from 'lucide-react';
import { HospitalStaffMember } from '../../types/index.js';

const MOCK_LAB_STAFF: HospitalStaffMember[] = [
  {
    id: 'staff-1',
    hospitalId: 'hosp-1',
    userId: 'u-1',
    fullName: 'Dr. Suresh Verma, MD',
    phone: '+91 98480 11221',
    role: 'LAB_SUPERVISOR',
    department: 'Pathology & Cytogenetics',
    isActive: true,
    joinedDate: '2023-04-15'
  },
  {
    id: 'staff-2',
    hospitalId: 'hosp-1',
    userId: 'u-2',
    fullName: 'Dr. Ritu Chawla, MD',
    phone: '+91 94401 33442',
    role: 'LAB_SUPERVISOR',
    department: 'Clinical Biochemistry',
    isActive: true,
    joinedDate: '2024-01-10'
  },
  {
    id: 'staff-3',
    hospitalId: 'hosp-1',
    userId: 'u-3',
    fullName: 'S. Meena, DMLT',
    phone: '+91 97766 88990',
    role: 'LAB_TECHNICIAN',
    department: 'Phlebotomy & Sample Ingestion',
    isActive: true,
    joinedDate: '2024-06-20'
  },
  {
    id: 'staff-4',
    hospitalId: 'hosp-1',
    userId: 'u-4',
    fullName: 'K. Kumar, B.Sc MLT',
    phone: '+91 99887 44556',
    role: 'LAB_TECHNICIAN',
    department: 'Automated Hematology Analyzer Unit',
    isActive: true,
    joinedDate: '2025-02-01'
  }
];

export const LabStaffManagement: React.FC = () => {
  const [staff, setStaff] = useState<HospitalStaffMember[]>(MOCK_LAB_STAFF);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form states
  const [newFullName, setNewFullName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newRole, setNewRole] = useState<'LAB_SUPERVISOR' | 'LAB_TECHNICIAN'>('LAB_TECHNICIAN');
  const [newDepartment, setNewDepartment] = useState('');

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName || !newPhone) return;

    const newMember: HospitalStaffMember = {
      id: `staff-${Date.now()}`,
      hospitalId: 'hosp-1',
      userId: `u-${Date.now()}`,
      fullName: newFullName,
      phone: newPhone,
      role: newRole,
      department: newDepartment || 'Diagnostic General',
      isActive: true,
      joinedDate: new Date().toISOString().slice(0, 10)
    };

    setStaff([newMember, ...staff]);
    setIsAddModalOpen(false);
    setNewFullName('');
    setNewPhone('');
    setNewDepartment('');
  };

  const filteredStaff = staff.filter((s) => {
    return (
      s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.department && s.department.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
            <Users className="h-6 w-6 text-cyan-400" />
            Laboratory Staff & Privilege Roster
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Least-privilege role segregation between bench technicians and certifying pathologists.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-navy-950 font-extrabold text-xs shadow-glow-cyan transition"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Add Personnel</span>
        </button>
      </div>

      {/* Search */}
      <div className="p-4 rounded-2xl bg-navy-900 border border-navy-700">
        <div className="relative max-w-md">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name or department..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredStaff.map((member) => (
          <div
            key={member.id}
            className="rounded-2xl bg-navy-900 border border-navy-700 p-5 space-y-4 shadow-xl"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`h-11 w-11 rounded-xl flex items-center justify-center font-black text-xs ${
                    member.role === 'LAB_SUPERVISOR'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  }`}
                >
                  <UserCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{member.fullName}</h3>
                  <p className="text-xs text-slate-400">{member.department}</p>
                </div>
              </div>

              <span
                className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                  member.role === 'LAB_SUPERVISOR'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                    : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
                }`}
              >
                {member.role === 'LAB_SUPERVISOR' ? 'PATHOLOGIST / SUPERVISOR' : 'BENCH TECHNICIAN'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-navy-950 border border-navy-800 text-xs space-y-2">
              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <Phone className="h-3.5 w-3.5" />
                  <span>Phone:</span>
                </span>
                <span className="font-mono font-bold text-white">{member.phone}</span>
              </div>

              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <FileBadge className="h-3.5 w-3.5" />
                  <span>Privilege Scope:</span>
                </span>
                <span className="font-semibold text-cyan-300">
                  {member.role === 'LAB_SUPERVISOR'
                    ? 'Full Clinical Sign-off & Revision'
                    : 'Intake, Barcoding & Result Entry'}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
              <span>Active since: {member.joinedDate}</span>
              <span className="text-emerald-400 font-bold">● Operational</span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Staff Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm animate-fade-in">
          <form
            onSubmit={handleAddStaff}
            className="w-full max-w-md rounded-2xl bg-navy-900 border border-navy-700 p-6 space-y-4 shadow-2xl relative"
          >
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Plus className="h-5 w-5 stroke-[2.5]" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Add Lab Personnel</h3>
                <p className="text-xs text-slate-400">Assign role and security clearance</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Full Name & Degree *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Harish Rao, MD (Pathology)"
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Mobile Contact *</label>
                <input
                  type="text"
                  required
                  placeholder="+91 98000 00000"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Clearance Role *</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-slate-300 focus:outline-none focus:border-cyan-500"
                >
                  <option value="LAB_TECHNICIAN">Laboratory Technician (Bench & Sample Intake)</option>
                  <option value="LAB_SUPERVISOR">Pathologist / Lab Supervisor (Digital Sign-Off)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Sub-Department</label>
                <input
                  type="text"
                  placeholder="e.g. Hematology, Microbiology, Phlebotomy"
                  value={newDepartment}
                  onChange={(e) => setNewDepartment(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-navy-800 hover:bg-navy-750 text-xs font-bold text-slate-300 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-navy-950 text-xs font-extrabold shadow-glow-cyan transition"
              >
                Assign & Grant Credentials
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
