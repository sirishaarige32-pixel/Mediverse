import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  Phone,
  ShieldCheck,
  Bed,
  Filter,
  Navigation,
  ArrowRight,
  PhoneCall,
  Activity,
  Compass,
  List,
  Layers,
  Radio,
  Clock,
  Sparkles,
  Building2
} from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { Badge } from '../../components/ui/Badge.js';
import { HospitalDetailsModal } from './HospitalDetailsModal.js';
import { Hospital } from '../../types/index.js';

export const HospitalFinder: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedFilter, setSelectedFilter] = useState<'ALL' | 'ICU_ONLY' | 'GEN_ONLY' | 'TRAUMA_247' | 'CARDIOLOGY'>('ALL');
  const [viewMode, setViewMode] = useState<'LIST' | 'RADAR'>('LIST');
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);

  useEffect(() => {
    if (initialSearch) {
      setSearchQuery(initialSearch);
    }
  }, [initialSearch]);

  const hospitals: Hospital[] = [
    {
      id: 'hosp-001',
      name: 'Apollo Speciality Hospital & Heart Institute',
      registrationNumber: 'KA-MED-4421',
      phone: '+91 80 2630 4050',
      receptionPhone: '+91 80 2630 4050',
      emergencyPhone: '+91 80 1066',
      addressLine: '154/11 Bannerghatta Main Road, Opposite IIMB',
      address: '154/11 Bannerghatta Main Road, Opposite IIMB',
      city: 'Bengaluru',
      district: 'Bengaluru Urban',
      state: 'Karnataka',
      pinCode: '560076',
      verificationStatus: 'VERIFIED',
      totalBeds: 290,
      totalGeneralBeds: 240,
      availableGeneralBeds: 42,
      totalIcuBeds: 50,
      availableIcuBeds: 7,
      departments: ['Cardiology', 'Neurology', 'Orthopedics', 'Emergency & Trauma', 'Pediatrics'],
      opdTimings: '08:00 AM - 08:00 PM',
      distanceKm: 2.4,
      latitude: 12.8988,
      longitude: 77.5996,
    },
    {
      id: 'hosp-002',
      name: 'Manipal Community Care Hospital',
      registrationNumber: 'KA-MED-8812',
      phone: '+91 80 2502 4444',
      receptionPhone: '+91 80 2502 4444',
      emergencyPhone: '+91 80 2502 3333',
      addressLine: '98 HAL Old Airport Road, Kodihalli',
      address: '98 HAL Old Airport Road, Kodihalli',
      city: 'Bengaluru',
      district: 'Bengaluru Urban',
      state: 'Karnataka',
      pinCode: '560017',
      verificationStatus: 'VERIFIED',
      totalBeds: 215,
      totalGeneralBeds: 180,
      availableGeneralBeds: 28,
      totalIcuBeds: 35,
      availableIcuBeds: 3,
      departments: ['General Medicine', 'Pulmonology', 'Obstetrics & Gynecology', 'Gastroenterology'],
      opdTimings: '09:00 AM - 06:00 PM',
      distanceKm: 4.1,
      latitude: 12.9592,
      longitude: 77.6499,
    },
    {
      id: 'hosp-003',
      name: 'Narayana Multispeciality Hospital',
      registrationNumber: 'KA-MED-9031',
      phone: '+91 80 7122 2222',
      receptionPhone: '+91 80 7122 2222',
      emergencyPhone: '+91 80 7122 1111',
      addressLine: '258/A Bommasandra Industrial Area, Anekal Taluk',
      address: '258/A Bommasandra Industrial Area, Anekal Taluk',
      city: 'Bengaluru',
      district: 'Bengaluru Rural',
      state: 'Karnataka',
      pinCode: '560100',
      verificationStatus: 'VERIFIED',
      totalBeds: 410,
      totalGeneralBeds: 350,
      availableGeneralBeds: 85,
      totalIcuBeds: 60,
      availableIcuBeds: 12,
      departments: ['Cardiac Surgery', 'Nephrology & Dialysis', 'Oncology', 'Emergency & Trauma'],
      opdTimings: '08:00 AM - 09:00 PM',
      distanceKm: 6.8,
      latitude: 12.8139,
      longitude: 77.6924,
    },
    {
      id: 'hosp-004',
      name: 'Sri Venkateswara Rural General Hospital',
      registrationNumber: 'AP-MED-5501',
      phone: '+91 877 228 7777',
      receptionPhone: '+91 877 228 7777',
      emergencyPhone: '+91 877 228 0108',
      addressLine: 'Alipiri Road, Near Kapilatheertham',
      address: 'Alipiri Road, Near Kapilatheertham',
      city: 'Tirupati',
      district: 'Tirupati',
      state: 'Andhra Pradesh',
      pinCode: '517501',
      verificationStatus: 'VERIFIED',
      totalBeds: 120,
      totalGeneralBeds: 100,
      availableGeneralBeds: 35,
      totalIcuBeds: 20,
      availableIcuBeds: 5,
      departments: ['General Medicine', 'Pediatrics', 'Ophthalmology', 'Maternity Care'],
      opdTimings: '08:00 AM - 04:00 PM',
      distanceKm: 9.5,
      latitude: 13.6288,
      longitude: 79.4192,
    },
  ];

  const filteredHospitals = hospitals.filter((h) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      h.name.toLowerCase().includes(q) ||
      h.city.toLowerCase().includes(q) ||
      h.pinCode.includes(q) ||
      h.departments?.some((d) => d.toLowerCase().includes(q));

    let matchesFilter = true;
    if (selectedFilter === 'ICU_ONLY') {
      matchesFilter = (h.availableIcuBeds || 0) > 0;
    } else if (selectedFilter === 'GEN_ONLY') {
      matchesFilter = (h.availableGeneralBeds || 0) > 10;
    } else if (selectedFilter === 'TRAUMA_247') {
      matchesFilter = Boolean(h.departments?.some((d) => d.toLowerCase().includes('emergency') || d.toLowerCase().includes('trauma')));
    } else if (selectedFilter === 'CARDIOLOGY') {
      matchesFilter = Boolean(h.departments?.some((d) => d.toLowerCase().includes('cardio')));
    }

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* 1. Header with View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">Hospital Finder & Clinical Radar</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-cyanAccent-500/10 border border-cyanAccent-500/30 text-cyanAccent-400 text-xs font-semibold">
              Live Bed Telemetry
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Discover accredited hospitals, check verified bed counts, and locate nearby trauma centers.
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="inline-flex items-center bg-navy-900 border border-navy-700 p-1 rounded-xl shrink-0">
          <button
            onClick={() => setViewMode('LIST')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              viewMode === 'LIST'
                ? 'bg-gradient-to-r from-cyanAccent-500 to-brand-500 text-navy-950 shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <List className="h-4 w-4" />
            <span>List View</span>
          </button>
          <button
            onClick={() => setViewMode('RADAR')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              viewMode === 'RADAR'
                ? 'bg-gradient-to-r from-cyanAccent-500 to-brand-500 text-navy-950 shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Radio className="h-4 w-4 animate-pulse" />
            <span>Clinical Radar</span>
          </button>
        </div>
      </div>

      {/* 2. Omni-Search & Filter Toolbar */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by hospital name, city, PIN code, or specialty (e.g. Cardiology, Orthopedics)..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchParams(e.target.value ? { search: e.target.value } : {});
            }}
            className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-navy-900 border border-navy-700 text-white placeholder-slate-400 focus:outline-none focus:border-cyanAccent-400 focus:ring-2 focus:ring-cyanAccent-400/20 text-sm transition"
          />
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSearchParams({});
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white bg-navy-800 px-2 py-1 rounded"
            >
              Clear
            </button>
          )}
        </div>

        {/* Quick Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
            <Filter className="h-3.5 w-3.5" />
            <span>Filters:</span>
          </span>
          {[
            { id: 'ALL', label: 'All Hospitals' },
            { id: 'ICU_ONLY', label: 'ICU Beds Available (>0)' },
            { id: 'GEN_ONLY', label: 'General Beds Available (>10)' },
            { id: 'TRAUMA_247', label: '24x7 Emergency Trauma' },
            { id: 'CARDIOLOGY', label: 'Cardiology Centers' },
          ].map((flt) => (
            <button
              key={flt.id}
              onClick={() => setSelectedFilter(flt.id as any)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition border ${
                selectedFilter === flt.id
                  ? 'bg-cyanAccent-500/20 border-cyanAccent-400 text-cyanAccent-300'
                  : 'bg-navy-900 border-navy-700 text-slate-400 hover:text-slate-200 hover:border-navy-600'
              }`}
            >
              {flt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Conditional View: Clinical Radar Scanner OR List */}
      {viewMode === 'RADAR' ? (
        <div className="rounded-3xl border border-navy-700 bg-navy-900/90 p-6 shadow-2xl relative overflow-hidden flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-cyanAccent-400 animate-ping" />
              <span className="text-sm font-bold text-white">Live Clinical Geographic Scanner</span>
              <span className="text-xs text-slate-400">(Simulated GPS: 12.9716° N, 77.5946° E)</span>
            </div>
            <span className="text-xs text-cyanAccent-400 font-mono">Range: 10 KM Radius</span>
          </div>

          {/* Circular Radar Display */}
          <div className="relative w-80 h-80 sm:w-96 sm:h-96 my-6 flex items-center justify-center">
            {/* Concentric rings */}
            <div className="absolute inset-0 rounded-full border border-cyan-500/20 animate-pulse" />
            <div className="absolute inset-8 rounded-full border border-cyan-500/15" />
            <div className="absolute inset-20 rounded-full border border-cyan-500/10" />
            <div className="absolute inset-32 rounded-full border border-cyan-500/20" />

            {/* Crosshairs */}
            <div className="absolute inset-x-0 top-1/2 h-px bg-cyan-500/20" />
            <div className="absolute inset-y-0 left-1/2 w-px bg-cyan-500/20" />

            {/* Sweep radar arm animation */}
            <div
              className="absolute inset-0 rounded-full origin-center pointer-events-none animate-spin"
              style={{
                animationDuration: '6s',
                background: 'conic-gradient(from 0deg, rgba(6,182,212,0.2) 0deg, rgba(6,182,212,0) 60deg, transparent 360deg)',
              }}
            />

            {/* Center patient icon */}
            <div className="relative z-10 p-3 rounded-full bg-cyanAccent-500 text-navy-950 font-bold shadow-lg shadow-cyan-500/50">
              <MapPin className="h-5 w-5" />
            </div>

            {/* Hospital Nodes on Radar */}
            {filteredHospitals.map((hosp, i) => {
              // Position nodes calculated from coordinates/distances
              const angles = [45, 160, 290, 210];
              const radii = [70, 110, 150, 130];
              const angle = angles[i % angles.length] * (Math.PI / 180);
              const radius = radii[i % radii.length];
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;

              return (
                <div
                  key={hosp.id}
                  style={{ transform: `translate(${x}px, ${y}px)` }}
                  className="absolute z-20 cursor-pointer group"
                  onClick={() => setSelectedHospital(hosp)}
                >
                  <div className="relative">
                    <div className="h-4 w-4 rounded-full bg-emerald-400 border-2 border-navy-950 shadow-lg shadow-emerald-400/50 animate-bounce group-hover:scale-125 transition" />
                    <div className="absolute -top-7 -left-12 opacity-0 group-hover:opacity-100 transition-opacity bg-navy-950/95 border border-navy-700 px-2.5 py-1 rounded-lg text-[10px] text-white whitespace-nowrap z-30 pointer-events-none shadow-xl">
                      <p className="font-bold text-cyanAccent-300">{hosp.name}</p>
                      <p className="text-slate-400">{hosp.distanceKm} km · ICU: {hosp.availableIcuBeds}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-xs text-slate-400 text-center max-w-md">
            Click on any green beacon on the radar scanner to inspect the hospital, view real-time general & ICU bed counts, and book an immediate OPD appointment.
          </p>
        </div>
      ) : null}

      {/* 4. Hospital Cards List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Found {filteredHospitals.length} verified hospitals matching your filters</span>
        </div>

        {filteredHospitals.length === 0 ? (
          <div className="rounded-2xl border border-navy-700 bg-navy-900/60 p-12 text-center space-y-3">
            <Building2 className="h-12 w-12 text-slate-500 mx-auto" />
            <h3 className="text-base font-bold text-white">No hospitals found</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              We couldn't find any hospitals matching "{searchQuery}". Try searching for another city, PIN code, or resetting your filters.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedFilter('ALL');
              }}
              className="px-4 py-2 rounded-xl bg-navy-800 text-cyanAccent-400 text-xs font-semibold hover:bg-navy-700 transition"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredHospitals.map((hospital) => (
              <div
                key={hospital.id}
                className="rounded-2xl border border-navy-700 bg-navy-900/90 p-5 flex flex-col justify-between hover:border-navy-600 transition shadow-lg group"
              >
                <div className="space-y-3.5">
                  {/* Top Bar: Name & Verification */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-white text-base group-hover:text-cyanAccent-300 transition">
                          {hospital.name}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <MapPin className="h-3.5 w-3.5 text-cyanAccent-400 shrink-0" />
                        <span className="truncate">{hospital.addressLine || hospital.address}, {hospital.city}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Verified
                      </span>
                      {hospital.distanceKm && (
                        <p className="text-[11px] text-slate-400 font-medium mt-1">
                          {hospital.distanceKm} km away
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Bed Telemetry Meters */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="p-3 rounded-xl bg-navy-800/80 border border-navy-700/80 space-y-1">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <Bed className="h-3.5 w-3.5 text-emerald-400" />
                          <span>General Beds</span>
                        </span>
                        <span className="text-emerald-400 font-bold">{hospital.availableGeneralBeds}</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-navy-900 overflow-hidden">
                        <div
                          className="h-full bg-emerald-400 rounded-full"
                          style={{
                            width: `${Math.min(100, ((hospital.availableGeneralBeds || 0) / (hospital.totalGeneralBeds || 100)) * 100)}%`,
                          }}
                        />
                      </div>
                      <p className="text-[10px] text-slate-400 text-right">of {hospital.totalGeneralBeds || hospital.totalBeds} total</p>
                    </div>

                    <div className="p-3 rounded-xl bg-navy-800/80 border border-navy-700/80 space-y-1">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <Activity className="h-3.5 w-3.5 text-cyanAccent-400" />
                          <span>ICU Beds</span>
                        </span>
                        <span className="text-cyanAccent-400 font-bold">{hospital.availableIcuBeds}</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-navy-900 overflow-hidden">
                        <div
                          className="h-full bg-cyanAccent-400 rounded-full"
                          style={{
                            width: `${Math.min(100, ((hospital.availableIcuBeds || 0) / (hospital.totalIcuBeds || 20)) * 100)}%`,
                          }}
                        />
                      </div>
                      <p className="text-[10px] text-slate-400 text-right">of {hospital.totalIcuBeds || 20} critical</p>
                    </div>
                  </div>

                  {/* Specialty / Department tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {hospital.departments?.map((dept) => (
                      <span key={dept} className="px-2 py-0.5 rounded-lg bg-navy-800 text-[11px] text-slate-300 border border-navy-700/60">
                        {dept}
                      </span>
                    ))}
                  </div>

                  {/* Operational timings */}
                  {hospital.opdTimings && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 pt-0.5">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      <span>OPD Timings: {hospital.opdTimings}</span>
                    </div>
                  )}
                </div>

                {/* Bottom Action Footer */}
                <div className="pt-4 mt-4 border-t border-navy-800 flex items-center justify-between gap-3">
                  <a
                    href={`tel:${hospital.emergencyPhone || hospital.phone}`}
                    className="px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-semibold flex items-center gap-1.5 transition"
                  >
                    <PhoneCall className="h-3.5 w-3.5" />
                    <span>Emergency ({hospital.emergencyPhone || '108'})</span>
                  </a>

                  <button
                    onClick={() => setSelectedHospital(hospital)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyanAccent-500 to-brand-500 hover:opacity-90 text-navy-950 text-xs font-bold transition flex items-center gap-1 shadow-md shadow-cyan-500/20"
                  >
                    <span>View Hospital & Doctors</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Hospital Full Details Modal */}
      <HospitalDetailsModal
        hospital={selectedHospital}
        isOpen={Boolean(selectedHospital)}
        onClose={() => setSelectedHospital(null)}
      />
    </div>
  );
};
