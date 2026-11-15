import React, { useState } from 'react';
import { Calendar, Users, Clock, CheckCircle2, AlertCircle, Play, UserCheck, ShieldCheck, FileText, ChevronRight } from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { Alert } from '../../components/ui/Alert.js';

export const DoctorDashboard: React.FC = () => {
  const [activeQueueToken, setActiveQueueToken] = useState<number>(4);
  const [inConsultation, setInConsultation] = useState(false);

  const appointments = [
    {
      id: 'apt-1',
      token: 4,
      patientName: 'Anil Reddy',
      age: 48,
      gender: 'M',
      time: '10:00 AM',
      type: 'Follow-up (Hypertension)',
      status: 'IN_CABIN',
      hasConsent: true,
    },
    {
      id: 'apt-2',
      token: 5,
      patientName: 'Sunita Devi',
      age: 62,
      gender: 'F',
      time: '10:15 AM',
      type: 'New Consultation (Chest pain)',
      status: 'WAITING',
      hasConsent: true,
    },
    {
      id: 'apt-3',
      token: 6,
      patientName: 'Kishore Kumar',
      age: 35,
      gender: 'M',
      time: '10:30 AM',
      type: 'ECG Review',
      status: 'WAITING',
      hasConsent: false,
    },
  ];

  const handleCallNext = () => {
    setActiveQueueToken((prev) => prev + 1);
    setInConsultation(true);
  };

  const handleComplete = () => {
    setInConsultation(false);
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">Doctor Clinical Workspace</h1>
            <Badge variant="verified">KMC Verified</Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Dr. Ramesh Kumar · Cardiology OPD · Apollo City Hospital & Trauma Center
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <span>Request Schedule Change</span>
          </Button>
        </div>
      </div>

      {/* Live Queue Controller */}
      <Card className="border-brand-500/40 bg-gradient-to-r from-slate-900 via-slate-900/90 to-brand-950/30 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Patient in Cabin</p>
            <div className="flex items-baseline gap-3">
              <span className="text-3xl sm:text-4xl font-mono font-extrabold text-brand-400">
                Token #{String(activeQueueToken).padStart(2, '0')}
              </span>
              <Badge variant={inConsultation ? 'active' : 'pending'}>
                {inConsultation ? 'Consultation In Progress' : 'Calling Patient...'}
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {!inConsultation ? (
              <Button variant="primary" size="md" className="w-full sm:w-auto" onClick={handleCallNext}>
                <Play className="h-4 w-4" />
                <span>Call Next Patient</span>
              </Button>
            ) : (
              <Button variant="secondary" size="md" className="w-full sm:w-auto" onClick={handleComplete}>
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <span>Complete Consultation</span>
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Today's Queue Roster */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Users className="h-4 w-4 text-brand-400" />
            <span>Today's OPD Patient Queue ({appointments.length} Total)</span>
          </h3>
          <span className="text-xs text-slate-400">Friday, 20 Nov 2026</span>
        </div>

        <div className="divide-y divide-slate-800/80">
          {appointments.map((apt) => (
            <div key={apt.id} className="py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-sm font-mono font-bold text-slate-200 shrink-0">
                  #{String(apt.token).padStart(2, '0')}
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-white">{apt.patientName}</p>
                    <span className="text-xs text-slate-400">({apt.age}y / {apt.gender})</span>
                    {apt.hasConsent ? (
                      <Badge variant="verified" size="sm">Consent Active</Badge>
                    ) : (
                      <Badge variant="neutral" size="sm">No Consent</Badge>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">{apt.type} · Slot: {apt.time}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <Button variant="outline" size="sm" disabled={!apt.hasConsent} title={!apt.hasConsent ? 'Patient has not granted consent to view records' : ''}>
                  <FileText className="h-3.5 w-3.5" />
                  <span>View Records</span>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
