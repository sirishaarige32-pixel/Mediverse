import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Heart,
  Calendar,
  FileText,
  ShieldCheck,
  Phone,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  User
} from 'lucide-react';
import { Button } from '../../components/ui/Button.js';
import { Modal } from '../../components/ui/Modal.js';

interface FamilyMember {
  id: string;
  fullName: string;
  relation: string;
  age: number;
  gender: string;
  bloodGroup: string;
  chronicConditions: string[];
  emergencyContact: string;
  abhaId?: string;
}

export const FamilyProfiles: React.FC = () => {
  const [members, setMembers] = useState<FamilyMember[]>([
    {
      id: 'fam-001',
      fullName: 'Suryanarayana (Father)',
      relation: 'Father',
      age: 68,
      gender: 'Male',
      bloodGroup: 'B+ Positive',
      chronicConditions: ['Type 2 Diabetes', 'Hypertension'],
      emergencyContact: '+91 98480 22334',
      abhaId: '91-4421-9981-2241',
    },
    {
      id: 'fam-002',
      fullName: 'Lakshmi (Mother)',
      relation: 'Mother',
      age: 62,
      gender: 'Female',
      bloodGroup: 'O+ Positive',
      chronicConditions: ['Arthritis'],
      emergencyContact: '+91 98480 22334',
      abhaId: '91-8832-1102-4491',
    },
    {
      id: 'fam-003',
      fullName: 'Aarav (Son)',
      relation: 'Child',
      age: 6,
      gender: 'Male',
      bloodGroup: 'O+ Positive',
      chronicConditions: ['Pediatric Asthma'],
      emergencyContact: '+91 98480 22334',
    },
  ]);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newMember, setNewMember] = useState({
    fullName: '',
    relation: 'Parent',
    age: '',
    gender: 'Male',
    bloodGroup: 'O+ Positive',
    chronicConditions: '',
    emergencyContact: '+91 98480 22334',
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMember.fullName || !newMember.age) return;

    const created: FamilyMember = {
      id: `fam-${Date.now()}`,
      fullName: newMember.fullName,
      relation: newMember.relation,
      age: Number(newMember.age),
      gender: newMember.gender,
      bloodGroup: newMember.bloodGroup,
      chronicConditions: newMember.chronicConditions
        ? newMember.chronicConditions.split(',').map((s) => s.trim())
        : [],
      emergencyContact: newMember.emergencyContact,
    };

    setMembers([...members, created]);
    setIsAddModalOpen(false);
    setNewMember({
      fullName: '',
      relation: 'Parent',
      age: '',
      gender: 'Male',
      bloodGroup: 'O+ Positive',
      chronicConditions: '',
      emergencyContact: '+91 98480 22334',
    });
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">Family Profiles & Dependents</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-cyanAccent-500/10 border border-cyanAccent-500/30 text-cyanAccent-400 text-xs font-semibold">
              Multi-Patient Care
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Manage consultations, digital tokens, and medical records for elderly parents, children, and family members.
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setIsAddModalOpen(true)}>
          <UserPlus className="h-4 w-4 mr-1.5" />
          <span>Add Family Member</span>
        </Button>
      </div>

      {/* Family Profiles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {members.map((member) => (
          <div
            key={member.id}
            className="rounded-2xl border border-navy-700 bg-navy-900/90 p-5 flex flex-col justify-between hover:border-navy-600 transition shadow-lg space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyanAccent-500/20 to-brand-500/20 border border-cyanAccent-500/30 flex items-center justify-center text-cyanAccent-400 font-bold text-lg">
                    {member.fullName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-base">{member.fullName}</h3>
                    <p className="text-xs text-cyanAccent-400 font-medium">
                      {member.relation} · {member.age} yrs ({member.gender})
                    </p>
                  </div>
                </div>
                <span className="text-[10px] bg-navy-800 text-slate-300 px-2 py-0.5 rounded border border-navy-700 font-bold">
                  {member.bloodGroup}
                </span>
              </div>

              {/* ABHA Link if available */}
              {member.abhaId && (
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 bg-navy-850 p-2 rounded-xl border border-navy-800">
                  <ShieldCheck className="h-3.5 w-3.5 text-brand-400" />
                  <span>ABHA: <strong className="font-mono text-slate-300">{member.abhaId}</strong></span>
                </div>
              )}

              {/* Chronic Conditions */}
              <div className="space-y-1">
                <span className="text-[11px] text-slate-400">Clinical Conditions:</span>
                <div className="flex flex-wrap gap-1">
                  {member.chronicConditions.map((cond) => (
                    <span
                      key={cond}
                      className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-semibold"
                    >
                      {cond}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Action Footer */}
            <div className="pt-3 border-t border-navy-800 flex items-center justify-between text-xs">
              <span className="text-slate-400">Emergency: {member.emergencyContact}</span>
              <button
                onClick={() => alert(`Switched booking context to ${member.fullName}`)}
                className="px-3 py-1.5 rounded-xl bg-cyanAccent-500/10 hover:bg-cyanAccent-500/20 text-cyanAccent-300 font-bold text-xs transition"
              >
                Book for {member.relation}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Member Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Register Dependent Family Member"
        size="md"
      >
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={newMember.fullName}
              onChange={(e) => setNewMember({ ...newMember, fullName: e.target.value })}
              placeholder="e.g. Ramesh Varma"
              className="w-full px-3 py-2 rounded-xl bg-navy-800 border border-navy-700 text-white text-xs focus:outline-none focus:border-cyanAccent-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Relationship</label>
              <select
                value={newMember.relation}
                onChange={(e) => setNewMember({ ...newMember, relation: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-navy-800 border border-navy-700 text-white text-xs focus:outline-none focus:border-cyanAccent-400"
              >
                <option value="Parent">Parent</option>
                <option value="Spouse">Spouse</option>
                <option value="Child">Child</option>
                <option value="Sibling">Sibling</option>
                <option value="Other">Other Dependent</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Age</label>
              <input
                type="number"
                required
                value={newMember.age}
                onChange={(e) => setNewMember({ ...newMember, age: e.target.value })}
                placeholder="e.g. 64"
                className="w-full px-3 py-2 rounded-xl bg-navy-800 border border-navy-700 text-white text-xs focus:outline-none focus:border-cyanAccent-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Gender</label>
              <select
                value={newMember.gender}
                onChange={(e) => setNewMember({ ...newMember, gender: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-navy-800 border border-navy-700 text-white text-xs focus:outline-none focus:border-cyanAccent-400"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Blood Group</label>
              <select
                value={newMember.bloodGroup}
                onChange={(e) => setNewMember({ ...newMember, bloodGroup: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-navy-800 border border-navy-700 text-white text-xs focus:outline-none focus:border-cyanAccent-400"
              >
                <option value="A+ Positive">A+ Positive</option>
                <option value="B+ Positive">B+ Positive</option>
                <option value="O+ Positive">O+ Positive</option>
                <option value="AB+ Positive">AB+ Positive</option>
                <option value="O- Negative">O- Negative</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Existing Health Conditions (comma separated)
            </label>
            <input
              type="text"
              value={newMember.chronicConditions}
              onChange={(e) => setNewMember({ ...newMember, chronicConditions: e.target.value })}
              placeholder="e.g. Diabetes, Hypertension, Asthma"
              className="w-full px-3 py-2 rounded-xl bg-navy-800 border border-navy-700 text-white text-xs focus:outline-none focus:border-cyanAccent-400"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-navy-700">
            <Button variant="ghost" size="sm" type="button" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Save Family Member
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
