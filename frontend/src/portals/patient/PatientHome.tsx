import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  UserCheck,
  Calendar,
  Layers,
  FileText,
  Bot,
  PhoneCall,
  ShieldCheck,
  Clock,
  MapPin,
  ArrowRight,
  Sparkles,
  Volume2,
  ChevronRight,
  Search,
  CheckCircle2,
  AlertTriangle,
  HeartPulse,
  Bed,
  Activity,
  QrCode,
  ShoppingBag,
  Percent,
  TrendingDown,
  Pill
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.js';
import { useAuth } from '../../context/AuthContext.js';
import { Card, CardContent } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { HospitalDetailsModal } from './HospitalDetailsModal.js';
import { Hospital } from '../../types/index.js';

export const PatientHome: React.FC = () => {
  const { t, speak, language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Sample verified hospitals nearby
  const verifiedHospitals: Hospital[] = [
    {
      id: 'hosp-001',
      name: 'Apollo Speciality Hospital',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560076',
      address: '154/11 Bannerghatta Main Road, Opposite IIMB',
      receptionPhone: '+91 80 2630 4050',
      emergencyPhone: '+91 80 1066',
      totalGeneralBeds: 240,
      availableGeneralBeds: 42,
      totalIcuBeds: 50,
      availableIcuBeds: 7,
      departments: ['Cardiology', 'Neurology', 'Orthopedics', 'Emergency & Trauma', 'Pediatrics'],
      verificationStatus: 'VERIFIED',
      distanceKm: 2.4,
    },
    {
      id: 'hosp-002',
      name: 'Manipal Community Care Hospital',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560017',
      address: '98 HAL Old Airport Road, Kodihalli',
      receptionPhone: '+91 80 2502 4444',
      emergencyPhone: '+91 80 2502 3333',
      totalGeneralBeds: 180,
      availableGeneralBeds: 28,
      totalIcuBeds: 35,
      availableIcuBeds: 3,
      departments: ['General Medicine', 'Pulmonology', 'Obstetrics & Gynecology', 'Gastroenterology'],
      verificationStatus: 'VERIFIED',
      distanceKm: 4.1,
    },
    {
      id: 'hosp-003',
      name: 'Narayana Multispeciality Hospital',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560100',
      address: '258/A Bommasandra Industrial Area, Anekal Taluk',
      receptionPhone: '+91 80 7122 2222',
      emergencyPhone: '+91 80 7122 1111',
      totalGeneralBeds: 350,
      availableGeneralBeds: 85,
      totalIcuBeds: 60,
      availableIcuBeds: 12,
      departments: ['Cardiac Surgery', 'Nephrology & Dialysis', 'Oncology', 'Emergency'],
      verificationStatus: 'VERIFIED',
      distanceKm: 6.8,
    },
  ];

  // Featured Pharmacy Discounts for the Home Radar
  const featuredDiscounts = [
    {
      name: 'Augmentin 625 Duo Tablet',
      brand: 'GSK Pharmaceuticals',
      mrp: 204.00,
      price: 153.00,
      discount: 25,
      savings: 51.00,
      pharmacy: 'Apollo Pharmacy',
      pack: 'Strip of 10 tablets',
    },
    {
      name: 'Telma 40 Tablet',
      brand: 'Glenmark Pharmaceuticals',
      mrp: 290.00,
      price: 203.00,
      discount: 30,
      savings: 87.00,
      pharmacy: 'MedPlus Health',
      pack: 'Strip of 30 tablets',
    },
    {
      name: 'Pan-D Capsule PR',
      brand: 'Alkem Laboratories',
      mrp: 220.00,
      price: 154.00,
      discount: 30,
      savings: 66.00,
      pharmacy: 'Netmeds Partner',
      pack: 'Strip of 15 capsules',
    },
  ];

  const handleAnnounceToken = () => {
    const speechMap = {
      en: 'Token number 12 is currently being served by Doctor Ramesh Kumar in Room 204. Your token is number 14. Estimated wait time is approximately 8 minutes.',
      te: 'డాక్టర్ రమేష్ కుమార్ గారి వద్ద టోకెన్ నంబర్ 12 రూమ్ 204 లో నడుస్తోంది. మీ టోకెన్ నంబర్ 14. మరో 8 నిమిషాల్లో మీ వంతు వస్తుంది.',
      hi: 'डॉक्टर रमेश कुमार के रूम नंबर 204 में टोकन नंबर 12 चल रहा है। आपका टोकन नंबर 14 है। प्रतीक्षा समय लगभग 8 मिनट है।'
    };
    speak(speechMap[language]);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/patient/hospitals?search=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* 1. Welcome & Omni-Search Header */}
      <div className="relative overflow-hidden rounded-3xl border border-navy-700 bg-gradient-to-br from-navy-900 via-navy-850 to-navy-950 p-6 sm:p-8 shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyanAccent-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyanAccent-500/10 border border-cyanAccent-500/30 text-cyanAccent-400 text-xs font-semibold">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified Patient Portal
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-navy-800 border border-navy-700 text-slate-300 text-xs font-medium">
                <MapPin className="h-3 w-3 text-brand-400" />
                Bengaluru, Karnataka
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
              Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyanAccent-400 to-brand-400">{user?.fullName || 'Arigela Patient'}</span>
            </h1>
            <p className="text-sm text-slate-300">
              Discover verified local hospitals, compare discounted pharmacy prices, track live tokens in your language, and control your medical records securely.
            </p>
          </div>

          {/* Emergency SOS Quick Callout */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Link to="/patient/emergency">
              <button className="flex items-center justify-center space-x-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-bold shadow-lg shadow-red-500/25 border border-red-500/40 transition-all hover:scale-105 active:scale-95 text-sm">
                <PhoneCall className="h-4 w-4 animate-pulse" />
                <span>{t('emergency_sos')} (108 / 112)</span>
              </button>
            </Link>
          </div>
        </div>

        {/* Global Search Bar */}
        <form onSubmit={handleSearchSubmit} className="mt-6 relative max-w-2xl">
          <div className="relative flex items-center">
            <Search className="absolute left-4 h-5 w-5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hospitals, doctors, medicines, or specialties..."
              className="w-full pl-12 pr-28 py-3.5 rounded-2xl bg-navy-950/80 border border-navy-700 text-white placeholder-slate-400 focus:outline-none focus:border-cyanAccent-400 focus:ring-2 focus:ring-cyanAccent-400/20 text-sm transition-all"
            />
            <button
              type="submit"
              className="absolute right-2 px-4 py-2 bg-gradient-to-r from-cyanAccent-500 to-brand-500 hover:opacity-90 text-navy-950 font-bold rounded-xl text-xs transition"
            >
              Search
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-2.5 text-xs text-slate-400">
            <span className="text-slate-400 font-medium">Quick Suggestions:</span>
            {['Cardiologist', 'Apollo Hospital', 'Medicine Discounts', 'ICU Beds Near Me', 'General OPD'].map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  setSearchQuery(tag);
                  if (tag === 'Medicine Discounts') {
                    navigate('/patient/pharmacy');
                  } else {
                    navigate(`/patient/hospitals?search=${encodeURIComponent(tag)}`);
                  }
                }}
                className="px-2.5 py-1 rounded-lg bg-navy-800/80 hover:bg-navy-700/80 border border-navy-700 text-slate-300 hover:text-cyanAccent-400 transition"
              >
                {tag}
              </button>
            ))}
          </div>
        </form>
      </div>

      {/* 2. Key Status Radar Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Metric 1: Live Active Token */}
        <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-navy-900 via-navy-850 to-amber-950/20 p-5 shadow-lg relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-semibold">
              <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping" />
              Live Queue Active
            </span>
            <button
              onClick={handleAnnounceToken}
              title="Announce status via voice"
              className="p-1.5 rounded-lg bg-navy-800 hover:bg-navy-700 text-amber-400 border border-navy-700 transition"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-baseline justify-between">
            <div>
              <p className="text-xs text-slate-400">Now Serving Token</p>
              <div className="text-3xl font-black text-amber-400 tracking-tight">#12</div>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400">Your Token</p>
              <div className="text-2xl font-black text-white">#14</div>
            </div>
          </div>

          {/* Queue Progress Bar */}
          <div className="mt-4 space-y-1.5">
            <div className="flex justify-between text-xs text-slate-400">
              <span>2 patients ahead</span>
              <span className="text-amber-300 font-semibold">~8 mins wait</span>
            </div>
            <div className="w-full h-2 rounded-full bg-navy-800 overflow-hidden border border-navy-700">
              <div className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 w-4/5 rounded-full" />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-navy-800 flex items-center justify-between text-xs">
            <span className="text-slate-400 truncate">Apollo Hospital · Dr. Ramesh (Cardiology)</span>
            <Link to="/patient/queue" className="text-cyanAccent-400 hover:underline font-semibold flex items-center gap-0.5 ml-2">
              <span>View</span>
              <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {/* Metric 2: Upcoming Confirmed Consultation */}
        <div className="rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-navy-900 via-navy-850 to-cyan-950/20 p-5 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-xs font-semibold">
              <Calendar className="h-3.5 w-3.5" />
              Confirmed Booking
            </span>
            <span className="text-xs font-mono text-cyanAccent-400 bg-navy-800 px-2 py-0.5 rounded border border-navy-700">
              REF: MV-89210
            </span>
          </div>

          <div className="space-y-1">
            <div className="text-base font-bold text-white flex items-center gap-1.5">
              <span>Dr. Ramesh Kumar</span>
              <CheckCircle2 className="h-4 w-4 text-brand-400" />
            </div>
            <p className="text-xs text-slate-300">Interventional Cardiology · Apollo Clinic</p>
            <div className="flex items-center gap-2 pt-1 text-xs text-slate-400">
              <Clock className="h-3.5 w-3.5 text-cyanAccent-400" />
              <span className="text-white font-medium">Today at 04:30 PM (Room 204)</span>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-navy-800 flex items-center justify-between text-xs">
            <span className="text-slate-400">Digital QR Pass Ready</span>
            <Link to="/patient/appointments" className="text-cyanAccent-400 hover:underline font-semibold flex items-center gap-0.5">
              <QrCode className="h-3.5 w-3.5 mr-1" />
              <span>Show Pass</span>
            </Link>
          </div>
        </div>

        {/* Metric 3: Vault & Consent Requests */}
        <div className="rounded-2xl border border-brand-500/30 bg-gradient-to-br from-navy-900 via-navy-850 to-brand-950/20 p-5 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-500/20 border border-brand-500/30 text-brand-300 text-xs font-semibold">
              <ShieldCheck className="h-3.5 w-3.5" />
              Records Vault
            </span>
            <span className="text-xs bg-red-500/20 text-red-400 border border-red-500/30 px-2 py-0.5 rounded-full font-bold">
              1 Pending Consent
            </span>
          </div>

          <div className="space-y-1">
            <div className="text-base font-bold text-white">Dr. Priya Sharma</div>
            <p className="text-xs text-slate-300">Requested view access to your 3 latest ECG & Blood Lab Reports</p>
            <p className="text-xs text-slate-400 pt-1">Single-session read-only consent required.</p>
          </div>

          <div className="mt-4 pt-3 border-t border-navy-800 flex items-center justify-between text-xs">
            <span className="text-slate-400">Encrypted AES-256</span>
            <Link to="/patient/consent" className="text-brand-400 hover:underline font-semibold flex items-center gap-0.5">
              <span>Review & Authorize</span>
              <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* 3. Quick Action Feature Grid (6 Balanced Columns) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Activity className="h-5 w-5 text-cyanAccent-400" />
            <span>Essential Healthcare Services</span>
          </h2>
          <span className="text-xs text-slate-400">One-click verified navigation</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            {
              to: '/patient/hospitals',
              icon: Building2,
              title: t('find_hospitals'),
              subtitle: 'ICU & General beds',
              glow: 'hover:border-cyan-500/50 hover:bg-cyan-500/5',
              badge: 'Live Beds',
              iconColor: 'text-cyanAccent-400'
            },
            {
              to: '/patient/doctors',
              icon: UserCheck,
              title: t('find_doctors'),
              subtitle: 'Specialists & OPD fees',
              glow: 'hover:border-brand-500/50 hover:bg-brand-500/5',
              badge: 'KMC Verified',
              iconColor: 'text-brand-400'
            },
            {
              to: '/patient/pharmacy',
              icon: ShoppingBag,
              title: 'Pharmacy Marketplace',
              subtitle: 'Compare & Save up to 70%',
              glow: 'hover:border-emerald-500/50 hover:bg-emerald-500/5',
              badge: 'Best Discounts',
              iconColor: 'text-emerald-400'
            },
            {
              to: '/patient/appointments',
              icon: Calendar,
              title: t('my_appointments'),
              subtitle: 'Book, View & Cancel',
              glow: 'hover:border-blue-500/50 hover:bg-blue-500/5',
              badge: 'Instant QR',
              iconColor: 'text-blue-400'
            },
            {
              to: '/patient/queue',
              icon: Layers,
              title: t('my_queue_tokens'),
              subtitle: 'Live token counter',
              glow: 'hover:border-amber-500/50 hover:bg-amber-500/5',
              badge: 'Live Audio',
              iconColor: 'text-amber-400'
            },
            {
              to: '/patient/records',
              icon: FileText,
              title: t('my_medical_records'),
              subtitle: 'Prescriptions & Labs',
              glow: 'hover:border-purple-500/50 hover:bg-purple-500/5',
              badge: 'Encrypted',
              iconColor: 'text-purple-400'
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <Link
                key={idx}
                to={item.to}
                className={`flex flex-col p-4 rounded-2xl border border-navy-700 bg-navy-900/90 transition-all duration-200 group ${item.glow}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-2.5 rounded-xl bg-navy-800 border border-navy-700 group-hover:scale-110 transition ${item.iconColor}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-[10px] font-semibold text-slate-400 bg-navy-800/80 px-2 py-0.5 rounded border border-navy-700">
                    {item.badge}
                  </span>
                </div>
                <div className="font-bold text-white text-sm group-hover:text-cyanAccent-300 transition">
                  {item.title}
                </div>
                <div className="text-xs text-slate-400 mt-0.5 truncate">
                  {item.subtitle}
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* 4. Best Pharmacy Discounts & Generic Alternatives Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Percent className="h-5 w-5 text-emerald-400" />
              <span>Pharmacy Discounts & Generic Savings</span>
            </h2>
            <p className="text-xs text-slate-400">
              Verified daily medicine prices compared across licensed pharmacies (Apollo, MedPlus, Jan Aushadhi)
            </p>
          </div>
          <Link
            to="/patient/pharmacy"
            className="text-xs text-cyanAccent-400 hover:text-cyanAccent-300 font-semibold flex items-center gap-1"
          >
            <span>Explore All Medicines</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {featuredDiscounts.map((med, i) => (
            <Link
              key={i}
              to="/patient/pharmacy"
              className="rounded-2xl border border-navy-700 bg-navy-900/90 p-5 flex flex-col justify-between hover:border-navy-600 transition shadow-md group"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5 truncate">
                    <h3 className="font-bold text-white text-sm group-hover:text-cyanAccent-300 transition truncate">
                      {med.name}
                    </h3>
                    <p className="text-[11px] text-slate-400 truncate">{med.brand} · {med.pack}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-extrabold shrink-0">
                    {med.discount}% OFF
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-navy-850 border border-navy-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400 truncate">{med.pharmacy}</span>
                  <span className="text-brand-400 font-bold">Save ₹{med.savings.toFixed(2)}</span>
                </div>
              </div>

              <div className="pt-3 mt-3 border-t border-navy-800 flex items-center justify-between">
                <div>
                  <span className="text-xl font-mono font-black text-white">₹{med.price.toFixed(2)}</span>
                  <span className="text-xs text-slate-400 line-through ml-2">MRP ₹{med.mrp.toFixed(2)}</span>
                </div>
                <span className="text-xs font-bold text-cyanAccent-400 flex items-center gap-0.5">
                  <span>Compare</span>
                  <ChevronRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* 5. Verified Hospitals Nearby (With Live Bed Availability) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Building2 className="h-5 w-5 text-emerald-400" />
              <span>Verified Hospitals Nearby</span>
            </h2>
            <p className="text-xs text-slate-400">Real-time bed availability verified by state health authority credentials</p>
          </div>
          <Link
            to="/patient/hospitals"
            className="text-xs text-cyanAccent-400 hover:text-cyanAccent-300 font-semibold flex items-center gap-1"
          >
            <span>View All Nearby Hospitals</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {verifiedHospitals.map((hospital) => (
            <div
              key={hospital.id}
              className="rounded-2xl border border-navy-700 bg-navy-900/90 p-5 flex flex-col justify-between hover:border-navy-600 transition-all shadow-md group"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <h3 className="font-bold text-white text-base group-hover:text-cyanAccent-300 transition">
                      {hospital.name}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <MapPin className="h-3.5 w-3.5 text-cyanAccent-400 shrink-0" />
                      <span className="truncate">{hospital.city} · {hospital.distanceKm} km away</span>
                    </div>
                  </div>
                  <span className="shrink-0 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-semibold flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3" />
                    Verified
                  </span>
                </div>

                {/* Bed Availability Indicator */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="p-2.5 rounded-xl bg-navy-800/80 border border-navy-700/80">
                    <div className="text-[11px] text-slate-400">General Beds</div>
                    <div className="text-sm font-extrabold text-emerald-400 flex items-center justify-between mt-0.5">
                      <span>{hospital.availableGeneralBeds} Available</span>
                      <span className="text-[10px] text-slate-400 font-normal">of {hospital.totalGeneralBeds}</span>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-navy-800/80 border border-navy-700/80">
                    <div className="text-[11px] text-slate-400">ICU Beds</div>
                    <div className="text-sm font-extrabold text-cyanAccent-400 flex items-center justify-between mt-0.5">
                      <span>{hospital.availableIcuBeds} Available</span>
                      <span className="text-[10px] text-slate-400 font-normal">of {hospital.totalIcuBeds}</span>
                    </div>
                  </div>
                </div>

                {/* Departments Pill List */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(hospital.departments || []).slice(0, 3).map((dept) => (
                    <span key={dept} className="px-2 py-0.5 rounded-md bg-navy-800 text-[11px] text-slate-300">
                      {dept}
                    </span>
                  ))}
                  {(hospital.departments?.length || 0) > 3 && (
                    <span className="px-1.5 py-0.5 rounded-md bg-navy-800 text-[11px] text-slate-400">
                      +{(hospital.departments?.length || 0) - 3}
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 mt-4 border-t border-navy-800 flex items-center justify-between gap-2">
                <a
                  href={`tel:${hospital.emergencyPhone}`}
                  className="px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  <span>Trauma Call</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedHospital(hospital)}
                  className="px-4 py-2 rounded-xl bg-cyanAccent-500/10 hover:bg-cyanAccent-500/20 text-cyanAccent-300 border border-cyanAccent-500/30 text-xs font-bold transition flex items-center gap-1"
                >
                  <span>View Details</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 6. Health Tip Notice */}
      <div className="rounded-2xl border border-navy-700 bg-gradient-to-r from-navy-900 via-navy-850 to-navy-900 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-2xl bg-brand-500/10 border border-brand-500/30 text-brand-400 shrink-0">
            <HeartPulse className="h-6 w-6" />
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-sm">Health Tip for Seasonal Flu & Dengue Season</span>
              <span className="text-[10px] font-semibold text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded">Verified Public Health Notice</span>
            </div>
            <p className="text-xs text-slate-300 max-w-2xl">
              Drink boiled water, use mosquito nets, and check platelet counts promptly if high fever persists beyond 48 hours. Primary Health Centers (PHCs) offer free rapid dengue antigen kits.
            </p>
          </div>
        </div>
        <button
          onClick={() => {
            const tipText = {
              en: 'Health tip: Drink boiled water, use mosquito nets, and check platelet counts promptly if high fever persists beyond 48 hours.',
              te: 'ఆరోగ్య సూచన: కాచి చల్లార్చిన నీటిని తాగండి, దోమతెరలు వాడండి. తీవ్రమైన జ్వరం 48 గంటలు దాటితే రక్త పరీక్షలు చేయించుకోండి.',
              hi: 'स्वास्थ्य सुझाव: उबला हुआ पानी पिएं, मच्छरदानी का उपयोग करें और 48 घंटे से अधिक तेज बुखार होने पर तुरंत प्लेटलेट की जांच कराएं।'
            };
            speak(tipText[language]);
          }}
          className="px-4 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-200 border border-navy-700 text-xs font-medium flex items-center gap-2 shrink-0 transition"
        >
          <Volume2 className="h-4 w-4 text-brand-400" />
          <span>Listen in {language === 'te' ? 'తెలుగు' : language === 'hi' ? 'हिंदी' : 'English'}</span>
        </button>
      </div>

      {/* Hospital Details Modal */}
      <HospitalDetailsModal
        hospital={selectedHospital}
        isOpen={Boolean(selectedHospital)}
        onClose={() => setSelectedHospital(null)}
      />
    </div>
  );
};
