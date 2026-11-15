import React, { useState } from 'react';
import {
  User,
  Phone,
  Mail,
  Calendar,
  ShieldCheck,
  Heart,
  Bell,
  Globe,
  Lock,
  CheckCircle2,
  AlertCircle,
  Save,
  QrCode
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';

export const PatientProfile: React.FC = () => {
  const { user } = useAuth();
  const { language, setLanguage } = useLanguage();

  const [fullName, setFullName] = useState(user?.fullName || 'Arigela Patient');
  const [phone, setPhone] = useState(user?.phone || '+91 98765 43210');
  const [email, setEmail] = useState('arigela.patient@mediverse.in');
  const [bloodGroup, setBloodGroup] = useState('B+ Positive');
  const [allergies, setAllergies] = useState('Penicillin, Sulfa drugs');
  const [emergencyPhone, setEmergencyPhone] = useState('+91 98480 11223');
  const [emergencyName, setEmergencyName] = useState('Suryanarayana (Father)');
  const [abhaLinked, setAbhaLinked] = useState(true);
  const [abhaNumber, setAbhaNumber] = useState('91-4402-9912-3841');
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">Patient Profile & Health ID</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-cyanAccent-500/10 border border-cyanAccent-500/30 text-cyanAccent-400 text-xs font-semibold">
              Verified Identity
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Manage your personal demographics, emergency medical card, and ABHA interoperability.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* 1. ABHA Card Banner */}
        <div className="p-6 rounded-3xl border border-cyan-500/40 bg-gradient-to-r from-navy-900 via-navy-850 to-cyan-950/20 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-cyanAccent-500/20 text-cyanAccent-400 border border-cyanAccent-500/30">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-cyanAccent-400 tracking-wider">
                  National Digital Health Mission
                </span>
                <h3 className="text-base font-bold text-white">Ayushman Bharat Health Account (ABHA)</h3>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {abhaLinked ? (
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  ABHA Verified & Linked
                </span>
              ) : (
                <Button variant="primary" size="sm" onClick={() => setAbhaLinked(true)}>
                  Link ABHA ID
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
            <div className="p-3 rounded-xl bg-navy-800/80 border border-navy-700">
              <span className="text-slate-400">ABHA Number</span>
              <p className="font-mono font-bold text-cyanAccent-300 mt-0.5">{abhaNumber}</p>
            </div>
            <div className="p-3 rounded-xl bg-navy-800/80 border border-navy-700">
              <span className="text-slate-400">ABHA Address (PHR)</span>
              <p className="font-mono font-bold text-white mt-0.5">arigela@abdm</p>
            </div>
            <div className="p-3 rounded-xl bg-navy-800/80 border border-navy-700">
              <span className="text-slate-400">Consent Gateway</span>
              <p className="font-bold text-emerald-400 mt-0.5">Auto-Verify Active</p>
            </div>
          </div>
        </div>

        {/* 2. Personal Information */}
        <div className="p-6 rounded-2xl border border-navy-700 bg-navy-900/90 space-y-4 shadow-lg">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <User className="h-4 w-4 text-cyanAccent-400" />
            <span>Personal Demographics</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Full Legal Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-navy-800 border border-navy-700 text-white focus:outline-none focus:border-cyanAccent-400"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Registered Phone (OTP Verified)</label>
              <input
                type="text"
                disabled
                value={phone}
                className="w-full px-3 py-2.5 rounded-xl bg-navy-850 border border-navy-700/60 text-slate-400 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-navy-800 border border-navy-700 text-white focus:outline-none focus:border-cyanAccent-400"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Preferred Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className="w-full px-3 py-2.5 rounded-xl bg-navy-800 border border-navy-700 text-white focus:outline-none focus:border-cyanAccent-400"
              >
                <option value="en">English</option>
                <option value="te">తెలుగు (Telugu)</option>
                <option value="hi">हिंदी (Hindi)</option>
              </select>
            </div>
          </div>
        </div>

        {/* 3. Emergency Medical Profile */}
        <div className="p-6 rounded-2xl border border-navy-700 bg-navy-900/90 space-y-4 shadow-lg">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Heart className="h-4 w-4 text-red-400" />
            <span>Emergency Medical Card & Trauma Info</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Blood Group</label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-navy-800 border border-navy-700 text-white focus:outline-none focus:border-cyanAccent-400"
              >
                <option value="A+ Positive">A+ Positive</option>
                <option value="A- Negative">A- Negative</option>
                <option value="B+ Positive">B+ Positive</option>
                <option value="B- Negative">B- Negative</option>
                <option value="O+ Positive">O+ Positive</option>
                <option value="O- Negative">O- Negative</option>
                <option value="AB+ Positive">AB+ Positive</option>
                <option value="AB- Negative">AB- Negative</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Known Drug Allergies</label>
              <input
                type="text"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="e.g. Penicillin, Sulfa"
                className="w-full px-3 py-2.5 rounded-xl bg-navy-800 border border-navy-700 text-white focus:outline-none focus:border-cyanAccent-400"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Emergency Contact Person</label>
              <input
                type="text"
                value={emergencyName}
                onChange={(e) => setEmergencyName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-navy-800 border border-navy-700 text-white focus:outline-none focus:border-cyanAccent-400"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Emergency Contact Phone Number</label>
              <input
                type="text"
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-navy-800 border border-navy-700 text-white focus:outline-none focus:border-cyanAccent-400"
              />
            </div>
          </div>
        </div>

        {/* Save & Feedback Banner */}
        <div className="flex items-center justify-between pt-2">
          {isSaved ? (
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span>Profile preferences saved successfully!</span>
            </div>
          ) : (
            <span className="text-xs text-slate-400">All data stored with AES-256 client encryption</span>
          )}

          <Button variant="primary" size="md" type="submit">
            <Save className="h-4 w-4 mr-1.5" />
            <span>Save Profile</span>
          </Button>
        </div>
      </form>
    </div>
  );
};
