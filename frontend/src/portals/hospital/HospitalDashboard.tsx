import React, { useState } from 'react';
import { Building2, Bed, Users, Calendar, AlertTriangle, CheckCircle2, XCircle, Plus, ShieldCheck } from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { Alert } from '../../components/ui/Alert.js';

export const HospitalDashboard: React.FC = () => {
  const [dispensedToken, setDispensedToken] = useState<number | null>(null);

  const pendingLeaves = [
    {
      id: 'leave-1',
      doctorName: 'Dr. Ramesh Kumar',
      specialty: 'Cardiology',
      date: '2026-11-25',
      reason: 'Attending State Medical Conference',
      affectedAppointments: 4,
    },
  ];

  const handleDispenseToken = () => {
    setDispensedToken(Math.floor(10 + Math.random() * 20));
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Hospital Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">Hospital Operational Console</h1>
            <Badge variant="verified">Accredited</Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Apollo City Hospital & Trauma Center · Registration: KA-MED-4421
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={handleDispenseToken}>
          <Plus className="h-4 w-4" />
          <span>Dispense Walk-In Token</span>
        </Button>
      </div>

      {dispensedToken && (
        <Alert variant="success" title="Walk-In Token Dispensed">
          Successfully printed walk-in token <strong className="font-mono text-white text-base">#{dispensedToken}</strong> for General Medicine OPD.
        </Alert>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'General Beds Available', val: '18 / 200', color: 'text-emerald-400' },
          { label: 'ICU Beds Available', val: '4 / 50', color: 'text-emerald-400' },
          { label: 'Active Doctors in OPD', val: '8 Doctors', color: 'text-brand-400' },
          { label: 'Queue Waiting Today', val: '42 Patients', color: 'text-amber-400' },
        ].map((m) => (
          <Card key={m.label} className="p-4 space-y-1 text-center">
            <p className="text-[10px] text-slate-400 uppercase font-semibold">{m.label}</p>
            <p className={`text-xl font-bold font-mono ${m.color}`}>{m.val}</p>
          </Card>
        ))}
      </div>

      {/* Schedule Change Requests Approval Workflow */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white">Doctor Leave & Schedule Change Approvals</h3>
            <p className="text-xs text-slate-400">
              Approved leaves automatically safeguard booked patients by flagging appointments as NEEDS_RESCHEDULING.
            </p>
          </div>
          <Badge variant="pending">1 Pending Approval</Badge>
        </div>

        <div className="space-y-3">
          {pendingLeaves.map((l) => (
            <div key={l.id} className="p-4 rounded-xl border border-slate-800 bg-slate-950/60 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-white">{l.doctorName} ({l.specialty})</h4>
                  <p className="text-xs text-slate-400">Requested Leave Date: <strong className="text-white">{l.date}</strong></p>
                  <p className="text-xs text-slate-300 mt-1">Reason: "{l.reason}"</p>
                </div>
                <Badge variant="warning">{l.affectedAppointments} Bookings Affected</Badge>
              </div>

              <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200">
                Approving this request will automatically move {l.affectedAppointments} booked appointments into <strong>NEEDS_RESCHEDULING</strong> status and send SMS notifications to the patients.
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <Button variant="outline" size="sm">
                  <XCircle className="h-4 w-4 mr-1 text-red-400" />
                  <span>Reject</span>
                </Button>
                <Button variant="primary" size="sm">
                  <CheckCircle2 className="h-4 w-4 mr-1" />
                  <span>Approve & Safe-Reschedule</span>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
