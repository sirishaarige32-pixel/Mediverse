import React, { useState } from 'react';
import {
  Network,
  Activity,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Plus,
  Play,
  RotateCcw,
  ShieldCheck,
  Server,
  Zap,
  Globe
} from 'lucide-react';
import { LabIntegration, LabInboundEvent } from '../../types/index.js';

const MOCK_CONNECTORS: LabIntegration[] = [
  {
    id: 'int-1',
    hospitalId: 'hosp-1',
    name: 'Roche Cobas 6000 LIS Gateway',
    protocol: 'HL7_V2',
    endpointUrl: 'mllp://192.168.10.45:2575',
    authType: 'MUTUAL_TLS',
    isActive: true,
    autoPublishEnabled: false,
    lastSyncAt: '2026-11-18 08:52',
    healthStatus: 'HEALTHY'
  },
  {
    id: 'int-2',
    hospitalId: 'hosp-1',
    name: 'Beckman Coulter Remisol Advance',
    protocol: 'FHIR_R4',
    endpointUrl: 'https://lis-bridge.apollohealth.internal/fhir/r4/DiagnosticReport',
    authType: 'OAUTH2',
    isActive: true,
    autoPublishEnabled: false,
    lastSyncAt: '2026-11-18 08:30',
    healthStatus: 'HEALTHY'
  },
  {
    id: 'int-3',
    hospitalId: 'hosp-1',
    name: 'National Reference Lab Sync (SRL/Dr. Lal)',
    protocol: 'VENDOR_REST',
    endpointUrl: 'https://api.reflabs.example/v2/webhooks/results',
    authType: 'API_KEY',
    isActive: false,
    autoPublishEnabled: false,
    healthStatus: 'NOT_CONFIGURED'
  }
];

const MOCK_EVENTS: LabInboundEvent[] = [
  {
    id: 'ev-1',
    integrationId: 'int-1',
    integrationName: 'Roche Cobas 6000 LIS Gateway',
    eventType: 'HL7_ORU_R01',
    payloadSummary: 'OBX|1|NM|LOINC-57021-8^CBC|WBC=8.2, RBC=4.8, PLT=240',
    status: 'PROCESSED',
    retryCount: 0,
    receivedAt: '2026-11-18 08:52'
  },
  {
    id: 'ev-2',
    integrationId: 'int-2',
    integrationName: 'Beckman Coulter Remisol Advance',
    eventType: 'FHIR_DiagnosticReport_Bundle',
    payloadSummary: 'Resource: DiagnosticReport/DR-9921, Subject: Patient/pat-2',
    status: 'PROCESSED',
    retryCount: 0,
    receivedAt: '2026-11-18 08:30'
  },
  {
    id: 'ev-3',
    integrationId: 'int-1',
    integrationName: 'Roche Cobas 6000 LIS Gateway',
    eventType: 'HL7_ORU_R01',
    payloadSummary: 'OBX|1|NM|LOINC-4548-4^HbA1c|Parse error: missing PV1 hospital visit ID',
    status: 'FAILED',
    retryCount: 2,
    errorMessage: 'ValidationError: PV1 patient visit segment missing mandatory doctor ID',
    receivedAt: '2026-11-18 07:15'
  }
];

export const LabConnectionsPage: React.FC = () => {
  const [connectors, setConnectors] = useState<LabIntegration[]>(MOCK_CONNECTORS);
  const [events, setEvents] = useState<LabInboundEvent[]>(MOCK_EVENTS);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationResult, setSimulationResult] = useState('');

  const handleSimulateInboundHL7 = () => {
    setIsSimulating(true);
    setTimeout(() => {
      setIsSimulating(false);
      const newEvent: LabInboundEvent = {
        id: `ev-${Date.now()}`,
        integrationId: 'int-1',
        integrationName: 'Roche Cobas 6000 LIS Gateway',
        eventType: 'HL7_ORU_R01',
        payloadSummary: 'OBX|1|NM|LOINC-57021-8^CBC|HGB=14.2 g/dL, WBC=7.8, PLT=255',
        status: 'PROCESSED',
        retryCount: 0,
        receivedAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
      };
      setEvents([newEvent, ...events]);
      setSimulationResult(
        'Inbound HL7 v2 ORU^R01 message parsed and staged successfully in laboratory buffer!'
      );
      setTimeout(() => setSimulationResult(''), 5000);
    }, 1200);
  };

  const handleRetryEvent = (eventId: string) => {
    setEvents(
      events.map((ev) => {
        if (ev.id === eventId) {
          return {
            ...ev,
            status: 'PROCESSED',
            errorMessage: undefined,
            retryCount: ev.retryCount + 1
          };
        }
        return ev;
      })
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
            <Network className="h-6 w-6 text-purple-400" />
            Laboratory Information System (LIS) Connectors
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Configure HL7 v2 MLLP adapters, FHIR R4 DiagnosticReport ingestion, and webhook listeners.
          </p>
        </div>

        <button
          onClick={handleSimulateInboundHL7}
          disabled={isSimulating}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-400 hover:to-cyan-400 text-navy-950 font-extrabold text-xs shadow-glow-purple transition active:scale-98 disabled:opacity-50"
        >
          {isSimulating ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4 fill-current" />
          )}
          <span>{isSimulating ? 'Processing Message...' : 'Simulate Inbound HL7 Message'}</span>
        </button>
      </div>

      {simulationResult && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fade-in shadow-glow-emerald">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <span>{simulationResult}</span>
        </div>
      )}

      {/* Connectors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {connectors.map((c) => (
          <div
            key={c.id}
            className="rounded-2xl bg-navy-900 border border-navy-700 p-5 space-y-4 shadow-xl flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  {c.protocol}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                    c.healthStatus === 'HEALTHY'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      c.healthStatus === 'HEALTHY' ? 'bg-emerald-400' : 'bg-slate-500'
                    }`}
                  ></span>
                  {c.healthStatus}
                </span>
              </div>

              <h3 className="text-sm font-bold text-white mt-2.5">{c.name}</h3>
              <p className="text-[11px] font-mono text-cyan-300 truncate mt-1 bg-navy-950 px-2 py-1 rounded border border-navy-800">
                {c.endpointUrl || 'Endpoint not set'}
              </p>
            </div>

            <div className="pt-3 border-t border-navy-800 text-xs space-y-2 text-slate-400">
              <div className="flex items-center justify-between">
                <span>Auth:</span>
                <span className="font-semibold text-slate-200">{c.authType}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Auto-Publish:</span>
                <span className={c.autoPublishEnabled ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                  {c.autoPublishEnabled ? 'Enabled' : 'Requires Supervisor Approval'}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span>Last Inbound:</span>
                <span className="font-mono text-slate-300">{c.lastSyncAt || 'Never'}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Inbound Event Log & Dead Letter Queue */}
      <div className="rounded-2xl bg-navy-900 border border-navy-700 overflow-hidden shadow-xl">
        <div className="p-4 sm:p-5 border-b border-navy-700 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Activity className="h-4 w-4 text-cyan-400" />
              Inbound Event Buffer & Delivery Status
            </h2>
            <p className="text-xs text-slate-400">
              Live MLLP socket / REST webhook ingest log with retry and dead-letter analysis
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-navy-800 text-slate-300 border border-navy-700">
            {events.length} Events
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-navy-950/70 text-[11px] font-extrabold uppercase tracking-wider text-slate-400 border-b border-navy-700">
              <tr>
                <th className="py-3 px-4">Event Type</th>
                <th className="py-3 px-4">Connector Source</th>
                <th className="py-3 px-4">Payload Summary</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800">
              {events.map((ev) => (
                <tr key={ev.id} className="hover:bg-navy-800/40 transition">
                  <td className="py-3.5 px-4 font-mono font-bold text-cyan-300">
                    {ev.eventType}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-white">
                    {ev.integrationName}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[11px] text-slate-300 max-w-xs truncate">
                    {ev.payloadSummary}
                    {ev.errorMessage && (
                      <div className="text-rose-400 text-[10px] font-sans mt-0.5">
                        {ev.errorMessage}
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-[11px] text-slate-400 font-mono">
                    {ev.receivedAt}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                        ev.status === 'PROCESSED'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      }`}
                    >
                      {ev.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {ev.status === 'FAILED' && (
                      <button
                        onClick={() => handleRetryEvent(ev.id)}
                        className="flex items-center gap-1 ml-auto px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-750 text-cyan-300 border border-cyan-500/30 text-[11px] font-bold transition"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Retry</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
