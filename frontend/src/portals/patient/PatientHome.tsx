import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, UserCheck, Calendar, Layers, FileText, Bot, PhoneCall, ShieldCheck, Clock, MapPin, ArrowRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.js';
import { useAuth } from '../../context/AuthContext.js';
import { Card, CardContent } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';

export const PatientHome: React.FC = () => {
  const { t, speak } = useLanguage();
  const { user } = useAuth();

  const services = [
    {
      to: '/patient/hospitals',
      title: t('find_hospitals'),
      desc: 'GPS-guided verified hospitals, ICU & general bed counts.',
      icon: Building2,
      color: 'from-emerald-500/20 to-teal-500/10 text-emerald-400 border-emerald-500/30',
    },
    {
      to: '/patient/doctors',
      title: t('find_doctors'),
      desc: 'Affiliated doctors, OPD timings, transparent consultation fees.',
      icon: UserCheck,
      color: 'from-blue-500/20 to-indigo-500/10 text-blue-400 border-blue-500/30',
    },
    {
      to: '/patient/queue',
      title: t('my_queue_tokens'),
      desc: 'Live token counter. Avoid long waits in crowded hospital halls.',
      icon: Layers,
      color: 'from-amber-500/20 to-orange-500/10 text-amber-400 border-amber-500/30',
    },
    {
      to: '/patient/appointments',
      title: t('my_appointments'),
      desc: 'View confirmed booking tickets, reschedule or cancel.',
      icon: Calendar,
      color: 'from-purple-500/20 to-pink-500/10 text-purple-400 border-purple-500/30',
    },
    {
      to: '/patient/records',
      title: t('my_medical_records'),
      desc: 'Patient-controlled vault. Prescriptions, lab tests, doctor consent.',
      icon: FileText,
      color: 'from-sky-500/20 to-cyan-500/10 text-sky-400 border-sky-500/30',
    },
    {
      to: '/patient/assistant',
      title: t('ai_voice_assistant'),
      desc: 'Trilingual voice guidance in English, Telugu and Hindi.',
      icon: Bot,
      color: 'from-brand-500/20 to-emerald-500/10 text-brand-400 border-brand-500/30',
    },
  ];

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900/90 to-brand-950/40 p-6 sm:p-8">
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-semibold">
            <ShieldCheck className="h-4 w-4" />
            <span>Connecting Verified Independent Hospitals & Doctors</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
            Healthcare access made simple, transparent and dignified.
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Discover verified local hospitals, book OPD slots, track live tokens in your language, and control your medical records securely.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link to="/patient/emergency">
              <Button variant="emergency" size="md">
                <PhoneCall className="h-4 w-4" />
                <span>{t('emergency_sos')}</span>
              </Button>
            </Link>
            <Link to="/patient/hospitals">
              <Button variant="primary" size="md">
                <span>{t('find_hospitals')}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Live Queue Token Quick Peek */}
      <Card className="border-amber-500/30 bg-gradient-to-r from-amber-950/30 via-slate-900/60 to-slate-900/60">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="warning">Live Token In Progress</Badge>
              <span className="text-xs text-slate-400">Apollo Clinic Bengaluru · Dr. Ramesh (Cardiology)</span>
            </div>
            <div className="flex items-baseline gap-3 pt-1">
              <span className="text-xs text-slate-400">Serving Token:</span>
              <span className="text-2xl font-mono font-bold text-emerald-400">#04</span>
              <span className="text-xs text-slate-400 ml-4">Your Token:</span>
              <span className="text-2xl font-mono font-bold text-amber-400">#07</span>
            </div>
          </div>
          <Link to="/patient/queue">
            <Button variant="outline" size="sm">
              <span>View Live Radar</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </Card>

      {/* Primary Action Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {services.map((s) => {
          const Icon = s.icon;
          return (
            <Link key={s.to} to={s.to} className="group">
              <Card className="h-full border-slate-800 hover:border-slate-700 bg-slate-900/60 hover:bg-slate-900/90 transition-all duration-200">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-2xl border bg-gradient-to-br ${s.color} shrink-0 group-hover:scale-105 transition-transform`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-slate-100 group-hover:text-brand-400 transition-colors">
                      {s.title}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {s.desc}
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
