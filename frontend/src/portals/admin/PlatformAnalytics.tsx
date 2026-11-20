import React from 'react';
import {
  Activity,
  Building2,
  Users,
  Calendar,
  Layers,
  HeartPulse,
  TrendingUp,
  ShieldCheck,
  Globe
} from 'lucide-react';

export const PlatformAnalytics: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
          <Activity className="h-6 w-6 text-cyan-400" />
          National Healthcare Ecosystem Analytics
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Aggregated platform throughput, hospital bed utilization, queue efficiency, and diagnostic velocity.
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-navy-900 border border-navy-700 shadow-xl space-y-1">
          <span className="text-xs text-slate-400 font-medium">Verified Hospitals</span>
          <div className="text-2xl font-black text-white">48</div>
          <span className="text-[11px] text-cyan-400">Across 6 States</span>
        </div>

        <div className="p-5 rounded-2xl bg-navy-900 border border-navy-700 shadow-xl space-y-1">
          <span className="text-xs text-slate-400 font-medium">Accredited Doctors</span>
          <div className="text-2xl font-black text-emerald-400">312</div>
          <span className="text-[11px] text-emerald-400">NMC / State Verified</span>
        </div>

        <div className="p-5 rounded-2xl bg-navy-900 border border-navy-700 shadow-xl space-y-1">
          <span className="text-xs text-slate-400 font-medium">OPD Bookings (MTD)</span>
          <div className="text-2xl font-black text-cyan-400">14,290</div>
          <span className="text-[11px] text-slate-400">+18% MoM growth</span>
        </div>

        <div className="p-5 rounded-2xl bg-navy-900 border border-navy-700 shadow-xl space-y-1">
          <span className="text-xs text-slate-400 font-medium">Live Queue Tokens</span>
          <div className="text-2xl font-black text-amber-400">1,840</div>
          <span className="text-[11px] text-slate-400">Today across all OPDs</span>
        </div>
      </div>

      {/* State Distribution Card */}
      <div className="rounded-2xl bg-navy-900 border border-navy-700 p-6 space-y-4 shadow-xl">
        <h2 className="text-sm font-bold text-white flex items-center gap-2">
          <Globe className="h-4 w-4 text-cyan-400" />
          Hospital Connectivity by State & Region
        </h2>

        <div className="space-y-3 text-xs">
          {[
            { state: 'Telangana (Hyderabad, Warangal, Nizamabad)', count: 18, share: '37.5%' },
            { state: 'Andhra Pradesh (Vijayawada, Visakhapatnam, Guntur)', count: 14, share: '29.2%' },
            { state: 'Karnataka (Bengaluru, Mysuru, Hubballi)', count: 9, share: '18.8%' },
            { state: 'Maharashtra (Mumbai, Pune, Nagpur)', count: 4, share: '8.3%' },
            { state: 'Tamil Nadu (Chennai, Coimbatore)', count: 3, share: '6.2%' }
          ].map((item, idx) => (
            <div key={idx} className="p-3.5 rounded-xl bg-navy-950 border border-navy-800 flex items-center justify-between">
              <div>
                <span className="font-semibold text-white">{item.state}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-bold text-cyan-300">{item.count} Hospitals</span>
                <span className="font-mono text-slate-400 text-[11px]">{item.share}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
