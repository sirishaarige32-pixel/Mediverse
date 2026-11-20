import { Router, Request, Response } from 'express';

export const integrationsRouter = Router();

const INTEGRATION_STATUSES = [
  {
    id: 'int-maps',
    name: 'OpenStreetMap & Reverse Geocoding',
    category: 'MAPPING',
    provider: 'OSM Nominatim API (Fallback: Google Maps Distance Matrix)',
    status: 'CONNECTED',
    mode: 'PRODUCTION',
    configuredEnvKeys: ['OSM_TILE_SERVER_URL', 'NOMINATIM_USER_AGENT'],
    missingEnvKeys: [],
    pingLatencyMs: 142,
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
    pingLatencyMs: 24,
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
    pingLatencyMs: 8,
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
    pingLatencyMs: 18,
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
    pingLatencyMs: 35,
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
    pingLatencyMs: 12,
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
    pingLatencyMs: 88,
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
    pingLatencyMs: 42,
  },
];

// GET /api/v1/integrations/status
integrationsRouter.get('/status', (req: Request, res: Response) => {
  return res.json({
    success: true,
    services: INTEGRATION_STATUSES,
    globalStrategy: 'UI-FIRST_INTEGRATIONS-LATER',
  });
});

// POST /api/v1/integrations/:id/probe
integrationsRouter.post('/:id/probe', (req: Request, res: Response) => {
  const { id } = req.params;
  const svc = INTEGRATION_STATUSES.find((s) => s.id === id);
  const latency = Math.floor(10 + Math.random() * 40);

  return res.json({
    success: true,
    serviceId: id,
    serviceName: svc?.name || id,
    latencyMs: latency,
    probeResult: 'HTTP 200 OK / ACK received from simulated adapter sandbox.',
  });
});
