import React, { useState } from 'react';
import {
  UserCheck,
  ShieldCheck,
  Award,
  BookOpen,
  DollarSign,
  Globe,
  Building2,
  CheckCircle2,
  FileBadge,
  Phone
} from 'lucide-react';

export const DoctorProfilePage: React.FC = () => {
  const [fee, setFee] = useState(800);
  const [saveBanner, setSaveBanner] = useState('');

  const handleSave = () => {
    setSaveBanner('Doctor profile and consultation fee schedule updated successfully.');
    setTimeout(() => setSaveBanner(''), 4000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
          <UserCheck className="h-6 w-6 text-cyan-400" />
          Doctor Credentials & Professional Profile
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          State Medical Council registry validation, clinical qualifications, and OPD consultation rates.
        </p>
      </div>

      {saveBanner && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fade-in shadow-glow-emerald">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <span>{saveBanner}</span>
        </div>
      )}

      {/* Main Credentials Card */}
      <div className="rounded-2xl bg-navy-900 border border-navy-700 p-6 space-y-6 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-navy-800">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-cyan-500 to-emerald-400 flex items-center justify-center text-navy-950 font-black text-xl shadow-glow-cyan">
              SR
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white">Dr. Srinivas Rao</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3" />
                  NMC VERIFIED
                </span>
              </div>
              <p className="text-xs text-cyan-300 mt-0.5">Consultant Interventional Cardiologist</p>
              <p className="text-[11px] text-slate-400">14 Years of Clinical Experience</p>
            </div>
          </div>
        </div>

        {/* Verification Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-navy-950 border border-navy-800 space-y-1">
            <span className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              Medical Council Registration:
            </span>
            <div className="font-mono text-sm font-bold text-white">NMC-AP-489201</div>
            <div className="text-[11px] text-emerald-400">Andhra Pradesh / Telangana Medical Council</div>
          </div>

          <div className="p-4 rounded-xl bg-navy-950 border border-navy-800 space-y-1">
            <span className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              Academic Degrees:
            </span>
            <div className="text-sm font-bold text-white">MBBS, MD (Gen Med), DM (Cardiology)</div>
            <div className="text-[11px] text-slate-400">All India Institute of Medical Sciences (AIIMS)</div>
          </div>
        </div>

        {/* Fees & Languages */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-slate-300 font-bold mb-1.5">
              Standard OPD Consultation Fee (₹)
            </label>
            <input
              type="number"
              value={fee}
              onChange={(e) => setFee(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-white font-mono font-bold focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-bold mb-1.5">
              Languages Spoken
            </label>
            <div className="flex items-center gap-2 pt-1">
              {['English', 'Telugu', 'Hindi'].map((lang) => (
                <span
                  key={lang}
                  className="px-3 py-1 rounded-lg bg-navy-950 border border-navy-800 text-slate-200 text-xs font-semibold"
                >
                  {lang}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={handleSave}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-navy-950 text-xs font-extrabold shadow-glow-cyan transition"
          >
            Update Credentials
          </button>
        </div>
      </div>
    </div>
  );
};
