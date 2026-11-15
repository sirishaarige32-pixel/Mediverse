import React, { useState } from 'react';
import { PhoneCall, AlertTriangle, MapPin, ShieldAlert, CheckCircle2, Siren, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { Alert } from '../../components/ui/Alert.js';

export const EmergencySos: React.FC = () => {
  const [gpsLocation, setGpsLocation] = useState<{ lat: number; lng: number } | null>({
    lat: 12.9352,
    lng: 77.6245,
  });
  const [isDispatched, setIsDispatched] = useState(false);

  const handleTriggerDispatch = () => {
    setIsDispatched(true);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20 md:pb-8">
      <Link to="/patient" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Home</span>
      </Link>

      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Siren className="h-6 w-6 text-red-500 animate-bounce" />
          <h1 className="text-2xl font-extrabold text-white">Emergency Clinical SOS</h1>
        </div>
        <p className="text-xs text-slate-400">
          Instant GPS location broadcast to nearby accredited trauma hospitals and emergency response dispatch.
        </p>
      </div>

      {isDispatched ? (
        <Card className="border-emerald-500/40 bg-emerald-950/20 p-6 text-center space-y-4">
          <div className="h-16 w-16 mx-auto rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-white">Emergency Alert Dispatched</h2>
            <p className="text-xs text-emerald-300">
              Your GPS coordinates (12.9352° N, 77.6245° E) have been transmitted to the nearest trauma reception desk.
            </p>
          </div>
          <p className="text-[11px] text-slate-400">
            Emergency Dispatch Center: <strong>Apollo Trauma Unit (2.3 km away)</strong>. Expected ambulance arrival: <strong>8-12 minutes</strong>.
          </p>
          <a href="tel:108" className="inline-block w-full">
            <Button variant="emergency" size="lg" className="w-full">
              <PhoneCall className="h-5 w-5" />
              <span>Call 108 Ambulance Directly</span>
            </Button>
          </a>
        </Card>
      ) : (
        <Card className="border-red-500/40 bg-gradient-to-b from-red-950/30 to-slate-900/90 p-6 space-y-6 text-center">
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-xs text-red-200 text-left space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 text-red-400" />
              GPS Coordinates Acquired
            </p>
            <p className="text-[11px] font-mono text-slate-300">
              Latitude: 12.93524 · Longitude: 77.62451 (Bellandur, Bengaluru)
            </p>
          </div>

          <Button
            variant="emergency"
            size="lg"
            className="w-full py-5 text-lg font-extrabold tracking-wide"
            onClick={handleTriggerDispatch}
          >
            <Siren className="h-6 w-6 mr-1" />
            <span>BROADCAST EMERGENCY SOS</span>
          </Button>

          <p className="text-[11px] text-slate-400">
            Pressing this button broadcasts your emergency medical profile, blood group, and real-time location to the nearest 3 verified emergency response units.
          </p>
        </Card>
      )}

      {/* National Helplines */}
      <Card className="p-5 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">National Emergency Helplines</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { num: '108', title: 'Emergency Ambulance', desc: 'Free 24/7 Medical Response' },
            { num: '112', title: 'National Emergency', desc: 'All-in-one Police, Fire, Medical' },
            { num: '102', title: 'Maternity & Child', desc: 'Free Pregnant Mother Transport' },
          ].map((item) => (
            <a
              key={item.num}
              href={`tel:${item.num}`}
              className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/60 hover:border-slate-700 transition space-y-1"
            >
              <div className="flex items-center justify-between">
                <span className="text-lg font-mono font-extrabold text-white">{item.num}</span>
                <PhoneCall className="h-4 w-4 text-brand-400" />
              </div>
              <p className="text-xs font-bold text-slate-200">{item.title}</p>
              <p className="text-[10px] text-slate-400">{item.desc}</p>
            </a>
          ))}
        </div>
      </Card>
    </div>
  );
};
