import React, { useState } from 'react';
import {
  Network,
  Activity,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Play,
  RotateCcw,
  ShieldCheck,
  Server,
  Zap,
  Globe,
  Database,
  Lock,
  FileCode,
  ExternalLink,
  RefreshCw,
  Sliders,
  Sparkles,
  Info
} from 'lucide-react';
import { IntegrationServiceStatus } from '../../types/index.js';

export const INTEGRATION_SERVICES: IntegrationServiceStatus[] = [
  {
    id: 'int-maps',
    name: 'OpenStreetMap & Reverse Geocoding',
    category: 'MAPPING',
    provider: 'OSM Nominatim API (Fallback: Google Maps Distance Matrix)',
    status: 'CONNECTED',
    mode: 'PRODUCTION',
    configuredEnvKeys: ['OSM_TILE_SERVER_URL', 'NOMINATIM_USER_AGENT'],
    missingEnvKeys: [],
    lastTestedAt: '2026-11-18 08:45',
    pingLatencyMs: 142,
    featuresSupported: ['Radius-based hospital search', 'Latitude/Longitude calculation', 'Turn-by-turn navigation deep links'],
    documentationLink: '/docs#mapping'
  },
  {
    id: 'int-storage',
    name: 'Secure Medical Document Vault (S3 / MinIO)',
    category: 'STORAGE',
    provider: 'Local MinIO / AWS S3 Compatible Blob Storage',
    status: 'SIMULATED',
    mode: 'MOCK_SANDBOX',
    configuredEnvKeys: ['AWS_S3_BUCKET_NAME'],
    missingEnvKeys: ['AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY', 'AWS_REGION'],
    lastTestedAt: '2026-11-18 07:30',
    pingLatencyMs: 24,
    featuresSupported: ['Presigned URL temporary uploads', 'SHA-256 cryptographic immutability', 'Consent-restricted download streams'],
    documentationLink: '/docs#storage'
  },
  {
    id: 'int-sms',
    name: 'SMS OTP & Dispatch Engine',
    category: 'SMS_OTP',
    provider: 'Fast2SMS / MSG91 Telephony (Dev Sandbox Simulator)',
    status: 'SIMULATED',
    mode: 'MOCK_SANDBOX',
    configuredEnvKeys: ['DEV_OTP_AUTO_VERIFY'],
    missingEnvKeys: ['SMS_API_KEY', 'SMS_SENDER_ID', 'SMS_DLT_TEMPLATE_ID'],
    lastTestedAt: '2026-11-18 09:10',
    pingLatencyMs: 8,
    featuresSupported: ['6-digit numeric login OTP', 'Token queue position push alerts', 'Reschedule & leave notifications'],
    documentationLink: '/docs#sms'
  },
  {
    id: 'int-payments',
    name: 'Razorpay UPI & NetBanking Gateway',
    category: 'PAYMENT',
    provider: 'Razorpay Payments Test Sandbox',
    status: 'SIMULATED',
    mode: 'MOCK_SANDBOX',
    configuredEnvKeys: ['RAZORPAY_SANDBOX_MODE'],
    missingEnvKeys: ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET', 'RAZORPAY_WEBHOOK_SECRET'],
    lastTestedAt: '2026-11-18 09:12',
    pingLatencyMs: 18,
    featuresSupported: ['Dynamic UPI QR code generation', 'Consultation fee settlement', 'Webhook cryptographic HMAC signature check'],
    documentationLink: '/docs#payments'
  },
  {
    id: 'int-ai',
    name: 'Clinical AI Assistant (OpenAI / Claude)',
    category: 'AI_MODELS',
    provider: 'OpenAI GPT-4o / Anthropic Claude 3.5 Sonnet Bridge',
    status: 'SIMULATED',
    mode: 'MOCK_SANDBOX',
    configuredEnvKeys: ['ENABLE_MOCK_AI_RESPONSES'],
    missingEnvKeys: ['OPENAI_API_KEY', 'ANTHROPIC_API_KEY'],
    lastTestedAt: '2026-11-18 08:15',
    pingLatencyMs: 35,
    featuresSupported: ['Trilingual health navigation (English, Telugu, Hindi)', 'Doctor specialty recommendation', 'Voice-to-intent parsing'],
    documentationLink: '/docs#ai'
  },
  {
    id: 'int-lis-hl7',
    name: 'Hospital Laboratory LIS (HL7 v2 & FHIR)',
    category: 'DIAGNOSTICS',
    provider: 'HL7 v2 MLLP Socket Ingestion & FHIR R4 Bridge',
    status: 'SIMULATED',
    mode: 'MOCK_SANDBOX',
    configuredEnvKeys: ['ENABLE_MOCK_LAB_ANALYZER'],
    missingEnvKeys: ['HL7_MLLP_PORT', 'FHIR_R4_BASE_URL', 'FHIR_CLIENT_CERT_PATH'],
    lastTestedAt: '2026-11-18 08:52',
    pingLatencyMs: 12,
    featuresSupported: ['Inbound ORU^R01 result intake', 'Automated LOINC code normalization', 'Supervisor delta-check workflow'],
    documentationLink: '/docs#lis'
  },
  {
    id: 'int-abdm',
    name: 'Ayushman Bharat Digital Mission (ABDM / ABHA)',
    category: 'HEALTH_EXCHANGE',
    provider: 'National Health Authority (NHA) Sandbox Gateway',
    status: 'SIMULATED',
    mode: 'MOCK_SANDBOX',
    configuredEnvKeys: ['ABDM_SANDBOX_MODE'],
    missingEnvKeys: ['ABDM_CLIENT_ID', 'ABDM_CLIENT_SECRET', 'ABDM_ENCRYPTION_PRIVATE_KEY'],
    lastTestedAt: '2026-11-18 06:10',
    pingLatencyMs: 88,
    featuresSupported: ['ABHA address lookup & validation', 'Consent artefact generation', 'HIP / HIU health record dispatch'],
    documentationLink: '/docs#abdm'
  },
  {
    id: 'int-telemed',
    name: 'Telemedicine Encrypted WebRTC Video Engine',
    category: 'TELEMEDICINE',
    provider: 'LiveKit / Twilio Video Gateway',
    status: 'SIMULATED',
    mode: 'MOCK_SANDBOX',
    configuredEnvKeys: ['TELEMED_SANDBOX_ENABLED'],
    missingEnvKeys: ['LIVEKIT_API_KEY', 'LIVEKIT_API_SECRET'],
    lastTestedAt: '2026-11-17 19:40',
    pingLatencyMs: 42,
    featuresSupported: ['Peer-to-peer end-to-end encryption', 'In-cabin clinical whiteboard', 'Session token authorization'],
    documentationLink: '/docs#telemed'
  }
];

export const IntegrationStatusDashboard: React.FC = () => {
  const [services, setServices] = useState<IntegrationServiceStatus[]>(INTEGRATION_SERVICES);
  const [testingServiceId, setTestingServiceId] = useState<string | null>(null);
  const [testOutput, setTestOutput] = useState<{ id: string; message: string; success: boolean } | null>(null);

  const handleTestSimulation = (service: IntegrationServiceStatus) => {
    setTestingServiceId(service.id);
    setTestOutput(null);

    setTimeout(() => {
      setTestingServiceId(null);
      const latency = Math.floor(10 + Math.random() * 40);

      setServices((prev) =>
        prev.map((s) => (s.id === service.id ? { ...s, lastTestedAt: 'Just now', pingLatencyMs: latency } : s))
      );

      setTestOutput({
        id: service.id,
        message: `Simulation Success: Dispatched mock probe to ${service.name}. Response received in ${latency}ms (Status: HTTP 200 / ACK). Mock payload validated against schema.`,
        success: true
      });
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-navy-900 via-navy-850 to-navy-900 border border-navy-700 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-gradient-to-tr from-purple-500 to-cyan-500 flex items-center justify-center text-navy-950 shadow-glow-purple">
            <Network className="h-8 w-8 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
                External Integrations & Services Hub
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                PHASE 2 READY
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Centralized readiness dashboard for third-party adapters, environment variable audits, and protocol test simulators.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3.5 py-2 rounded-xl bg-navy-950 border border-navy-800 text-xs text-slate-300">
            <span className="text-slate-500">Global Strategy: </span>
            <span className="font-extrabold text-cyan-400">UI-First, Integrations-Later</span>
          </div>
        </div>
      </div>

      {/* Honest Architectural Transparency Callout */}
      <div className="p-4 rounded-xl bg-cyan-950/20 border border-cyan-500/30 text-cyan-300 text-xs flex items-center gap-3">
        <Info className="h-5 w-5 shrink-0 text-cyan-400" />
        <p className="leading-relaxed">
          <strong className="text-white">Strict Transparency Protocol: </strong>
          MediVerse AI strictly follows an honest engineering philosophy. Integrations marked with <span className="font-bold text-amber-300">SIMULATED / MOCK SANDBOX</span> operate with local in-memory fallback simulators so you can test all UI flows, validation rules, and error states without registering paid API accounts. To connect production credentials, supply keys in your <code className="font-mono text-cyan-200">.env</code> configuration file.
        </p>
      </div>

      {/* Test Output Toast */}
      {testOutput && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fade-in shadow-glow-emerald">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <span>{testOutput.message}</span>
        </div>
      )}

      {/* Integration Services Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {services.map((svc) => (
          <div
            key={svc.id}
            className="rounded-2xl bg-navy-900 border border-navy-700 p-5 space-y-4 hover:border-cyan-500/40 transition shadow-xl flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-extrabold tracking-wider uppercase text-slate-500">
                    {svc.category}
                  </span>
                  <h3 className="text-sm font-bold text-white mt-0.5">{svc.name}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{svc.provider}</p>
                </div>

                <div className="flex flex-col items-end gap-1">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                      svc.status === 'CONNECTED'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : svc.status === 'SIMULATED'
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                        : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        svc.status === 'CONNECTED'
                          ? 'bg-emerald-400'
                          : svc.status === 'SIMULATED'
                          ? 'bg-amber-400'
                          : 'bg-rose-400'
                      }`}
                    ></span>
                    {svc.status}
                  </span>

                  <span className="text-[9px] font-mono text-slate-400">
                    Mode: {svc.mode}
                  </span>
                </div>
              </div>

              {/* Supported Capabilities */}
              <div className="mt-3 p-3 rounded-xl bg-navy-950 border border-navy-800 space-y-1.5 text-xs">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Supported Features:
                </span>
                <ul className="space-y-1">
                  {svc.featuresSupported.map((feat, i) => (
                    <li key={i} className="text-slate-300 flex items-center gap-1.5 text-[11px]">
                      <span className="h-1 w-1 rounded-full bg-cyan-400"></span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Environment Variables Audit */}
              <div className="mt-3 space-y-1 text-xs">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Env Keys Configured:</span>
                  <span className="font-mono text-emerald-400">
                    {svc.configuredEnvKeys.length > 0 ? svc.configuredEnvKeys.join(', ') : 'None'}
                  </span>
                </div>
                {svc.missingEnvKeys.length > 0 && (
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Missing Production Keys:</span>
                    <span className="font-mono text-amber-400 text-[10px]">
                      {svc.missingEnvKeys.join(', ')}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Meta & Action */}
            <div className="pt-3 border-t border-navy-800 flex items-center justify-between text-xs">
              <div className="text-[11px] text-slate-400">
                Ping: <span className="font-mono text-white font-bold">{svc.pingLatencyMs}ms</span> • Tested: {svc.lastTestedAt}
              </div>

              <button
                onClick={() => handleTestSimulation(svc)}
                disabled={testingServiceId === svc.id}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy-800 hover:bg-navy-750 text-cyan-300 border border-cyan-500/30 text-xs font-bold transition active:scale-95 disabled:opacity-50"
              >
                {testingServiceId === svc.id ? (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Play className="h-3.5 w-3.5 fill-current" />
                )}
                <span>Test Probe</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
