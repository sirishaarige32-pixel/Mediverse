import React from 'react';
import {
  HeartPulse,
  TrendingUp,
  Users,
  Clock,
  Bed,
  CheckCircle2,
  Calendar,
  Sparkles
} from 'lucide-react';

export const HospitalAnalytics: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
          <HeartPulse className="h-6 w-6 text-cyan-400" />
          Hospital Operational Analytics & Bed Occupancy
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Capacity planning, OPD throughput velocities, queue wait-time analysis, and emergency bed readiness.
        </p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-navy-900 border border-navy-700 shadow-xl space-y-1">
          <span className="text-xs text-slate-400 font-medium">Bed Occupancy Rate</span>
          <div className="text-2xl font-black text-white">83.1%</div>
          <span className="text-[11px] text-emerald-400">+2.4% vs last week</span>
        </div>

        <div className="p-5 rounded-2xl bg-navy-900 border border-navy-700 shadow-xl space-y-1">
          <span className="text-xs text-slate-400 font-medium">Daily OPD Consultations</span>
          <div className="text-2xl font-black text-cyan-400">177</div>
          <span className="text-[11px] text-slate-400">Across 18 specialty cabins</span>
        </div>

        <div className="p-5 rounded-2xl bg-navy-900 border border-navy-700 shadow-xl space-y-1">
          <span className="text-xs text-slate-400 font-medium">Average Queue Wait</span>
          <div className="text-2xl font-black text-amber-400">12.8 min</div>
          <span className="text-[11px] text-emerald-400">Within 15-min target</span>
        </div>

        <div className="p-5 rounded-2xl bg-navy-900 border border-navy-700 shadow-xl space-y-1">
          <span className="text-xs text-slate-400 font-medium">Lab Test Turnaround</span>
          <div className="text-2xl font-black text-purple-400">38 min</div>
          <span className="text-[11px] text-slate-400">STAT priority: 19 min</span>
        </div>
      </div>

      {/* Department Breakdown */}
      <div className="rounded-2xl bg-navy-900 border border-navy-700 p-6 space-y-4 shadow-xl">
        <h2 className="text-sm font-bold text-white flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-cyan-400" />
          OPD Throughput by Clinical Specialty
        </h2>

        <div className="space-y-3 text-xs">
          {[
            { dept: 'Cardiology', count: 38, percent: 85, color: 'bg-cyan-500' },
            { dept: 'Emergency & Casualty', count: 54, percent: 92, color: 'bg-rose-500' },
            { dept: 'Orthopedics', count: 34, percent: 70, color: 'bg-emerald-500' },
            { dept: 'Endocrinology', count: 29, percent: 65, color: 'bg-amber-500' },
            { dept: 'Pediatrics', count: 22, percent: 50, color: 'bg-purple-500' }
          ].map((item, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="flex items-center justify-between text-slate-300">
                <span className="font-semibold text-white">{item.dept}</span>
                <span className="font-mono">{item.count} Consultations Today</span>
              </div>
              <div className="w-full bg-navy-950 rounded-full h-2 overflow-hidden border border-navy-800">
                <div
                  className={`${item.color} h-2 rounded-full transition-all duration-300`}
                  style={{ width: `${item.percent}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
