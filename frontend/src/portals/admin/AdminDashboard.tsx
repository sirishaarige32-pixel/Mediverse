import React, { useState } from 'react';
import { ShieldAlert, ShieldCheck, CheckCircle2, XCircle, Building2, UserCheck, AlertTriangle } from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { Alert } from '../../components/ui/Alert.js';

export const AdminDashboard: React.FC = () => {
  const [hospitals, setHospitals] = useState([
    {
      id: 'hosp-p1',
      name: 'LifeCare General Hospital',
      license: 'REG-KA-9901',
      city: 'Mysuru, Karnataka',
      phone: '+91 821 234 5678',
      status: 'PENDING',
    },
  ]);

  const [doctors, setDoctors] = useState([
    {
      id: 'doc-p1',
      fullName: 'Dr. Vivek Sharma',
      councilReg: 'MCI-882910',
      state: 'Karnataka Medical Council',
      qualifications: 'MBBS, MS (Orthopedics)',
      status: 'PENDING',
    },
  ]);

  const [message, setMessage] = useState<string | null>(null);

  const handleVerifyHospital = (id: string) => {
    setHospitals((prev) => prev.map((h) => (h.id === id ? { ...h, status: 'VERIFIED' } : h)));
    setMessage('Hospital credentials verified. Provider is now active and visible on patient radar.');
  };

  const handleVerifyDoctor = (id: string) => {
    setDoctors((prev) => prev.map((d) => (d.id === id ? { ...d, status: 'VERIFIED' } : d)));
    setMessage('Doctor medical council credentials verified and signed with Platform Admin audit stamp.');
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">Platform Administration Console</h1>
          <Badge variant="warning">Super Admin</Badge>
        </div>
        <p className="text-xs sm:text-sm text-slate-400">
          Enforce clinical trust, hospital accreditation verification, and doctor medical council compliance.
        </p>
      </div>

      {message && (
        <Alert variant="success" title="Action Completed">
          {message}
        </Alert>
      )}

      {/* Hospital Verification Queue */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Building2 className="h-4 w-4 text-brand-400" />
              <span>Pending Hospital Verifications</span>
            </h3>
            <p className="text-xs text-slate-400">Review Clinical Establishments Act licenses before activation.</p>
          </div>
          <Badge variant="pending">1 Pending</Badge>
        </div>

        <div className="space-y-3">
          {hospitals.map((h) => (
            <div key={h.id} className="p-4 rounded-xl border border-slate-800 bg-slate-950/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-white">{h.name}</h4>
                  <Badge variant={h.status === 'VERIFIED' ? 'verified' : 'pending'}>{h.status}</Badge>
                </div>
                <p className="text-xs text-slate-400">License: <strong className="font-mono text-slate-300">{h.license}</strong> · {h.city}</p>
              </div>

              {h.status === 'PENDING' && (
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <XCircle className="h-4 w-4 mr-1 text-red-400" />
                    <span>Reject</span>
                  </Button>
                  <Button variant="primary" size="sm" onClick={() => handleVerifyHospital(h.id)}>
                    <CheckCircle2 className="h-4 w-4 mr-1" />
                    <span>Approve & Verify</span>
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Doctor Credential Verification Queue */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-brand-400" />
              <span>Doctor Medical Council Verification</span>
            </h3>
            <p className="text-xs text-slate-400">Cross-checked against State Medical Council (SMC) registry.</p>
          </div>
          <Badge variant="pending">1 Pending</Badge>
        </div>

        <div className="space-y-3">
          {doctors.map((d) => (
            <div key={d.id} className="p-4 rounded-xl border border-slate-800 bg-slate-950/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-white">{d.fullName}</h4>
                  <Badge variant={d.status === 'VERIFIED' ? 'verified' : 'pending'}>{d.status}</Badge>
                </div>
                <p className="text-xs text-slate-400">{d.qualifications} · {d.state}</p>
                <p className="text-xs font-mono text-emerald-400">Reg: {d.councilReg}</p>
              </div>

              {d.status === 'PENDING' && (
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <XCircle className="h-4 w-4 mr-1 text-red-400" />
                    <span>Reject</span>
                  </Button>
                  <Button variant="primary" size="sm" onClick={() => handleVerifyDoctor(d.id)}>
                    <CheckCircle2 className="h-4 w-4 mr-1" />
                    <span>Verify Credentials</span>
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
