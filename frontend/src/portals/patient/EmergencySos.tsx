import React, { useState } from 'react';
import {
  PhoneCall,
  AlertTriangle,
  MapPin,
  ShieldAlert,
  CheckCircle2,
  Siren,
  ArrowLeft,
  Building2,
  Clock,
  Radio,
  HeartPulse
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';

export const EmergencySos: React.FC = () => {
  const [gpsLocation, setGpsLocation] = useState<{ lat: number; lng: number } | null>({
    lat: 12.8988,
    lng: 77.5996,
  });
  const [isDispatched, setIsDispatched] = useState(false);

  const nearbyTraumaHospitals = [
    {
      name: 'Apollo Speciality Hospital Trauma Unit',
      distance: '2.4 km away',
      phone: '+91 80 1066',
      icuBeds: 7,
      traumaTeam: 'On Duty (Level 1 Emergency Center)',
    },
    {
      name: 'Manipal Emergency & Critical Care',
      distance: '4.1 km away',
      phone: '+91 80 2502 3333',
      icuBeds: 3,
      traumaTeam: 'On Duty (24x7 Stroke & Cardiac Unit)',
    },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20 md:pb-8">
      <Link to="/patient" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition">
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Patient Home</span>
      </Link>

      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Siren className="h-6 w-6 text-red-500 animate-bounce" />
          <h1 className="text-2xl font-extrabold text-white">Emergency Clinical SOS & Trauma Radar</h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-400">
          Instant GPS location broadcast to nearby accredited trauma hospitals and emergency response dispatch.
        </p>
      </div>

      {isDispatched ? (
        <div className="p-6 rounded-3xl border border-emerald-500/40 bg-gradient-to-b from-navy-900 via-navy-850 to-emerald-950/20 shadow-2xl text-center space-y-5">
          <div className="h-16 w-16 mx-auto rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-bold text-white">Emergency Alert Dispatched</h2>
            <p className="text-xs text-emerald-300">
              Your GPS coordinates (12.8988° N, 77.5996° E) have been transmitted to the nearest trauma reception desk.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-navy-950/80 border border-navy-800 text-xs text-left space-y-2">
            <p className="text-white font-bold">Assigned Emergency Responder:</p>
            <p className="text-slate-300">
              Apollo Speciality Hospital Trauma Unit · <strong className="text-cyanAccent-300">2.4 km away</strong>
            </p>
            <p className="text-slate-400">
              Estimated ambulance ETA: <strong className="text-amber-300 font-mono">6 - 9 minutes</strong>
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <a href="tel:108" className="w-full">
              <button className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-extrabold text-xs shadow-lg shadow-red-500/30 transition flex items-center justify-center gap-2">
                <PhoneCall className="h-4 w-4" />
                <span>Call 108 Ambulance Directly</span>
              </button>
            </a>
            <a href="tel:112" className="w-full">
              <button className="w-full py-3.5 px-4 rounded-xl bg-navy-800 hover:bg-navy-700 text-white font-bold text-xs border border-navy-700 transition flex items-center justify-center gap-2">
                <PhoneCall className="h-4 w-4 text-cyanAccent-400" />
                <span>Call 112 National Helpline</span>
              </button>
            </a>
          </div>
        </div>
      ) : (
        <div className="p-6 rounded-3xl border border-red-500/40 bg-gradient-to-b from-red-950/30 via-navy-900 to-navy-950 space-y-6 text-center shadow-2xl">
          {/* GPS telemetry */}
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-xs text-red-200 text-left space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <Radio className="h-4 w-4 text-red-400 animate-pulse" />
              <span>Real-Time GPS Telemetry Acquired</span>
            </p>
            <p className="text-[11px] font-mono text-slate-300">
              Latitude: 12.8988° N · Longitude: 77.5996° E (Bannerghatta Road, Bengaluru)
            </p>
          </div>

          {/* Big Broadcast Button */}
          <button
            onClick={() => setIsDispatched(true)}
            className="w-full py-5 rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-rose-500 text-white font-black text-base tracking-wider uppercase shadow-2xl shadow-red-600/40 border border-red-500/50 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            <Siren className="h-6 w-6 animate-spin" style={{ animationDuration: '3s' }} />
            <span>BROADCAST EMERGENCY SOS</span>
          </button>

          <p className="text-[11px] text-slate-400">
            Pressing this broadcasts your live location and medical record emergency contact info to the 2 nearest trauma centers and triggers emergency response.
          </p>

          {/* National Helplines Quick Dials */}
          <div className="pt-2 border-t border-navy-800">
            <p className="text-xs font-bold text-slate-400 text-left mb-3">Direct Government Emergency Dials:</p>
            <div className="grid grid-cols-3 gap-2">
              <a
                href="tel:108"
                className="p-3 rounded-xl bg-navy-800 hover:bg-navy-700 border border-navy-700 text-center transition block group"
              >
                <div className="text-base font-black text-red-400">108</div>
                <div className="text-[10px] text-slate-400">Ambulance</div>
              </a>
              <a
                href="tel:112"
                className="p-3 rounded-xl bg-navy-800 hover:bg-navy-700 border border-navy-700 text-center transition block group"
              >
                <div className="text-base font-black text-cyanAccent-400">112</div>
                <div className="text-[10px] text-slate-400">National SOS</div>
              </a>
              <a
                href="tel:104"
                className="p-3 rounded-xl bg-navy-800 hover:bg-navy-700 border border-navy-700 text-center transition block group"
              >
                <div className="text-base font-black text-brand-400">104</div>
                <div className="text-[10px] text-slate-400">Health Advice</div>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* 24x7 Accredited Trauma Centers Nearby */}
      <div className="rounded-2xl border border-navy-700 bg-navy-900/90 p-5 space-y-3 shadow-lg">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Building2 className="h-4 w-4 text-cyanAccent-400" />
          <span>Nearby Level 1 Accredited Trauma Centers</span>
        </h3>

        <div className="space-y-3">
          {nearbyTraumaHospitals.map((hosp, i) => (
            <div
              key={i}
              className="p-3.5 rounded-xl bg-navy-850 border border-navy-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div className="space-y-0.5">
                <p className="font-bold text-white text-sm">{hosp.name}</p>
                <p className="text-slate-400">{hosp.distance} · {hosp.traumaTeam}</p>
                <span className="text-emerald-400 font-bold">{hosp.icuBeds} Critical ICU Beds Open</span>
              </div>

              <a
                href={`tel:${hosp.phone}`}
                className="px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 font-bold transition flex items-center justify-center gap-1.5 self-start sm:self-auto shrink-0"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                <span>Call Trauma ({hosp.phone})</span>
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
