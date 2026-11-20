# MEDIVERSE AI — COMPLETE EXTERNAL SERVICE INTEGRATION GUIDE

**Document Version:** 1.0.0  
**Target Environment:** Node.js + Express.js + PostgreSQL 16 + React (Vite)  
**Security Standard:** DPDP Act (India 2023) • ABDM M1/M2/M3 • HIPAA Security Rule  
**Architectural Strategy:** UI-First, Integrations-Later (Honest Engineering Standard)  

---

## TABLE OF CONTENTS
1. [OpenStreetMap & Nominatim Geocoding](#1-openstreetmap--nominatim-geocoding)
2. [Google Maps Distance Matrix & Places API](#2-google-maps-distance-matrix--places-api)
3. [AWS S3 / MinIO Encrypted Medical Records Vault](#3-aws-s3--minio-encrypted-medical-records-vault)
4. [SMS OTP & Queue Alert Telephony (Fast2SMS / MSG91 / Twilio)](#4-sms-otp--queue-alert-telephony-fast2sms--msg91--twilio)
5. [Razorpay UPI, QR & NetBanking Gateway](#5-razorpay-upi-qr--netbanking-gateway)
6. [Clinical AI Assistant & Voice Gateway (OpenAI / Claude)](#6-clinical-ai-assistant--voice-gateway-openai--claude)
7. [Hospital Laboratory LIS (HL7 v2 MLLP Ingestion)](#7-hospital-laboratory-lis-hl7-v2-mllp-ingestion)
8. [HL7 FHIR R4 DiagnosticReport Exchange](#8-hl7-fhir-r4-diagnosticreport-exchange)
9. [Ayushman Bharat Digital Mission (ABDM / ABHA Gateway)](#9-ayushman-bharat-digital-mission-abdm--abha-gateway)
10. [Telemedicine WebRTC Encrypted Video Engine (LiveKit / Twilio)](#10-telemedicine-webrtc-encrypted-video-engine-livekit--twilio)
11. [Transactional Email Dispatch (AWS SES / SendGrid)](#11-transactional-email-dispatch-aws-ses--sendgrid)
12. [Hospital HMIS / ERP Interoperability Bridge](#12-hospital-hmis--erp-interoperability-bridge)
13. [Hardware Security Module & Key Management (AWS KMS / Vault)](#13-hardware-security-module--key-management-aws-kms--vault)

---

## 1. OpenStreetMap & Nominatim Geocoding

### 1. Service Name & Provider
- **Service:** OpenStreetMap Tile Server & Nominatim Search API
- **Provider:** OpenStreetMap Foundation (OSMF)

### 2. Integration Category
- Geospatial Mapping, Tile Rendering & Reverse Geocoding

### 3. Purpose in MediVerse AI
- Renders the interactive Clinical Radar Scanner on the Patient Hospital Finder.
- Computes distances between the patient's GPS coordinates and affiliated hospitals.
- Provides free, open-source cartography without API keys or usage fees.

### 4. Official Documentation URLs
- Tiles: https://wiki.openstreetmap.org/wiki/Tile_servers
- Nominatim: https://nominatim.org/release-docs/latest/api/Overview/

### 5. Required Credentials / Keys
- `OSM_TILE_SERVER_URL`: Tile URL template (default: `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`).
- `NOMINATIM_USER_AGENT`: Custom identifying string required by OSMF Acceptable Use Policy.

### 6. Where to Obtain Credentials
- OpenStreetMap requires no registration or credit card for standard low-volume queries.
- For high-volume production, configure self-hosted tiles or subscribe to Mapbox/Stamen.

### 7. Configuration Steps in MediVerse AI
1. Set `OSM_TILE_SERVER_URL` in `backend/.env`.
2. Configure `NOMINATIM_USER_AGENT=MediVerseAI-Production/1.0 (contact@mediverse.ai)`.

### 8. Sandbox Testing Guide
- The frontend defaults to OpenStreetMap Leaflet tiles out-of-the-box.
- Search for "Jubilee Hills, Hyderabad" or "Mysuru" to test tile loading without network blockers.

### 9. Production Cutover Checklist
- [ ] Implement Redis caching for reverse geocoding queries (minimum TTL 7 days).
- [ ] Enforce rate limiting: maximum 1 query per second per Nominatim guidelines.
- [ ] Configure custom tile caching proxy (Nginx or Cloudflare) for offline resiliency.

### 10. API Endpoints
- Internal Endpoint: `GET /api/v1/hospitals`
- External Upstream: `https://nominatim.openstreetmap.org/search?q={query}&format=json`

### 11. Fallback Behavior in Mock Mode
- If internet is unavailable, backend uses hardcoded latitude/longitude pairs for Indian metro centers (Hyderabad, Bengaluru, Vijayawada) and computes distances via mathematical Haversine formula.

### 12. Security & Compliance Rules
- Patient GPS coordinates are processed exclusively in-memory on the client and are never persisted to disk without explicit SOS consent.

### 13. Cost / Pricing Tier Guidance
- Community OSM: $0 / Free (Subject to Fair Use: <1 req/sec).
- High volume commercial alternative: Protomaps on Cloudflare ($5/month per 10M tile requests).

### 14. Troubleshooting FAQ
- **Q: Tiles fail to load or return HTTP 429?**  
  *A:* OSMF blocks requests without a custom `User-Agent`. Ensure `NOMINATIM_USER_AGENT` is configured.

### 15. Architecture Diagram
```
[Patient Device Browser] ──(Leaflet Tile Request)──> [OpenStreetMap CDN]
         │
  (Reverse Geocode)
         ▼
[MediVerse Express Backend] ──(Cached Lat/Long)──> [PostgreSQL Spatial Query]
```

---

## 2. Google Maps Distance Matrix & Places API

### 1. Service Name & Provider
- **Service:** Google Maps Distance Matrix, Directions & Places API
- **Provider:** Google Cloud Platform (GCP)

### 2. Integration Category
- High-Accuracy Real-Time Traffic & Hospital Routing

### 3. Purpose in MediVerse AI
- Computes real-time road driving time (incorporating traffic congestion) during Emergency SOS ambulance dispatches.
- Autocompletes hospital addresses in doctor/hospital registration forms.

### 4. Official Documentation URLs
- https://developers.google.com/maps/documentation/distance-matrix/overview
- https://developers.google.com/maps/documentation/places/web-service/overview

### 5. Required Credentials / Keys
- `GOOGLE_MAPS_API_KEY`: 39-character alphanumeric API token restricted by IP/HTTP referrer.

### 6. Where to Obtain Credentials
1. Create a project at https://console.cloud.google.com/.
2. Enable "Distance Matrix API", "Directions API", and "Places API".
3. Under "APIs & Services > Credentials", create an API Key and restrict by IP address.

### 7. Configuration Steps in MediVerse AI
1. Set `GOOGLE_MAPS_API_KEY` in `backend/.env`.
2. Toggle `MAPPING_PROVIDER=GOOGLE_MAPS`.

### 8. Sandbox Testing Guide
- In development, MediVerse operates in `MAPPING_PROVIDER=OPENSTREETMAP` mode to avoid consuming Google Cloud quota. Distance calculations return simulated road route approximations.

### 9. Production Cutover Checklist
- [ ] Restrict API Key in GCP console to backend egress public IP addresses.
- [ ] Set budget alerts in GCP billing ($50, $200 thresholds).
- [ ] Ensure billing account is linked and active.

### 10. API Endpoints
- Internal Endpoint: `GET /api/v1/hospitals?traffic=true`
- External Upstream: `https://maps.googleapis.com/maps/api/distancematrix/json`

### 11. Fallback Behavior in Mock Mode
- Automatically falls back to Haversine geometric calculation based on hospital coordinate database columns.

### 12. Security & Compliance Rules
- API key must NEVER be committed to version control or bundled into the client Vite bundle.

### 13. Cost / Pricing Tier Guidance
- Google Cloud provides $200 free monthly credit (covers ~40,000 Distance Matrix queries).
- Additional queries cost $0.005 per element.

### 14. Troubleshooting FAQ
- **Q: Returns `REQUEST_DENIED`?**  
  *A:* Verify Distance Matrix API is enabled in GCP and billing is verified.

---

## 3. AWS S3 / MinIO Encrypted Medical Records Vault

### 1. Service Name & Provider
- **Service:** Amazon Simple Storage Service (S3) / MinIO Self-Hosted Object Store
- **Provider:** Amazon Web Services (AWS) or On-Premises MinIO

### 2. Integration Category
- Object Storage, File Custody & Encrypted Document Vault

### 3. Purpose in MediVerse AI
- Stores encrypted laboratory diagnostic PDFs, digital prescriptions, radiology imaging scans, and hospital discharge summaries.
- Enforces time-bound, presigned download URLs governed by patient consent tokens.

### 4. Official Documentation URLs
- AWS S3: https://docs.aws.amazon.com/s3/
- MinIO: https://min.io/docs/minio/linux/index.html

### 5. Required Credentials / Keys
- `AWS_S3_BUCKET_NAME`: Bucket identifier (e.g. `mediverse-medical-vault-prod`).
- `AWS_REGION`: Datacenter region (e.g. `ap-south-1` Mumbai).
- `AWS_ACCESS_KEY_ID`: IAM user access key.
- `AWS_SECRET_ACCESS_KEY`: IAM user secret key.

### 6. Where to Obtain Credentials
1. Log in to AWS IAM Console.
2. Create an IAM user `mediverse-s3-service`.
3. Attach policy granting `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject` restricted strictly to the MediVerse vault ARN.

### 7. Configuration Steps in MediVerse AI
1. Create private bucket: `aws s3api create-bucket --bucket mediverse-records --region ap-south-1`.
2. Block all public access: `aws s3api put-public-access-block --bucket mediverse-records --public-access-block-configuration "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true"`.
3. Set credentials in `backend/.env`.

### 8. Sandbox Testing Guide
- Set `STORAGE_PROVIDER=LOCAL` in `backend/.env`.
- Uploads write to local disk at `backend/uploads/` with simulated presigned URL redirects.

### 9. Production Cutover Checklist
- [ ] Enable Default S3 Bucket Encryption with AWS KMS (SSE-KMS).
- [ ] Enable S3 Object Versioning and Lifecycle Rules (Archive to Glacier after 7 years per Indian medical record laws).
- [ ] Configure S3 Access Logging to dedicated audit bucket.

### 10. API Endpoints
- Internal Presigned URL Generator: `POST /api/v1/laboratory/orders/:id/upload`
- Download Stream: `GET /api/v1/records/:id/download`

### 11. Fallback Behavior in Mock Mode
- Serves verified sample diagnostic report PDFs from `/mock/reports/` and returns instant preview.

### 12. Security & Compliance Rules
- Pre-signed URLs must have a maximum expiry of 300 seconds (5 minutes).
- Every access event must be logged to PostgreSQL `medical_record_audit` table.

### 13. Cost / Pricing Tier Guidance
- Standard S3 ap-south-1: $0.023 per GB-month.
- Glacier Flexible Archive: $0.0036 per GB-month.

### 14. Architecture Diagram
```
[Lab Tech / Patient] ──(1. Request Upload URL)──> [MediVerse Backend]
         ▲                                                │ (Validates Auth & Session)
         │                                                ▼
         └──────(2. Returns Presigned S3 URL)────── [AWS S3 Secure Vault]
         │                                                ▲
         └──────(3. Direct Encrypted HTTPS PUT)───────────┘
```

---

## 4. SMS OTP & Queue Alert Telephony (Fast2SMS / MSG91 / Twilio)

### 1. Service Name & Provider
- **Service:** Transactional SMS & OTP Telephony Gateway
- **Provider:** Fast2SMS / MSG91 (DLT Compliant in India) or Twilio (International)

### 2. Integration Category
- Telecommunications, Multi-Factor Authentication & Queue Push Notifications

### 3. Purpose in MediVerse AI
- Authenticates patients and doctors using phone-number-based OTP.
- Dispatches automated queue progress alerts ("Your token #14 is in 2 positions, please arrive at Cabin 204").
- Sends rescheduling notices when doctor leave is approved.

### 4. Official Documentation URLs
- MSG91: https://docs.msg91.com/
- Fast2SMS: https://docs.fast2sms.com/
- Twilio: https://www.twilio.com/docs/sms

### 5. Required Credentials / Keys
- `SMS_API_KEY`: Authorization bearer key.
- `SMS_SENDER_ID`: Approved 6-character DLT Sender Header (e.g. `MDVERS`).
- `SMS_DLT_TEMPLATE_ID`: TRAI-approved registered message template identifier.

### 6. Where to Obtain Credentials
1. Register on India DLT Portal (e.g. Vilpower / Jio DLT / Airtel DLT).
2. Register Entity and register header `MDVERS`.
3. Submit message template: `{#var#} is your MediVerse verification code. Valid for 5 minutes. Do not share.`
4. Register on MSG91 or Fast2SMS, enter DLT Entity ID and approved Template ID.

### 7. Configuration Steps in MediVerse AI
1. Set credentials in `backend/.env`.
2. Toggle `SMS_PROVIDER=MSG91`.
3. Set `DEV_OTP_AUTO_VERIFY=false` for production.

### 8. Sandbox Testing Guide
- Leave `SMS_PROVIDER=SANDBOX` and `DEV_OTP_AUTO_VERIFY=true` in `backend/.env`.
- OTP defaults to `123456` or random code printed to backend terminal stdout without sending real cellular SMS.

### 9. Production Cutover Checklist
- [ ] DLT Header and Template status shows "APPROVED".
- [ ] SMS Gateway prepaid balance topped up (> ₹1,000).
- [ ] Test real delivery on Airtel, Jio, and Vi numbers across Karnataka, Telangana, and Andhra Pradesh.

### 10. API Endpoints
- Internal Endpoint: `POST /api/v1/auth/send-otp`, `POST /api/v1/auth/verify-otp`
- Outbound Dispatch: `POST https://api.msg91.com/api/v5/otp`

### 11. Fallback Behavior in Mock Mode
- Automatically logs OTP to terminal console with format `[SMS Simulator] OTP for +919876543210 is: 482190`.

### 12. Security & Compliance Rules
- Rate limit: maximum 3 OTP requests per phone number per 15 minutes.
- Expire OTP challenges after 300 seconds.
- Lock challenge after 3 incorrect attempts.

### 13. Cost / Pricing Tier Guidance
- Transactional SMS in India: ~₹0.15 to ₹0.20 per SMS message.

---

## 5. Razorpay UPI, QR & NetBanking Gateway

### 1. Service Name & Provider
- **Service:** Razorpay Online Healthcare Payments Platform
- **Provider:** Razorpay Software Private Limited (India)

### 2. Integration Category
- Payment Processing, Dynamic UPI QR Code & Fee Settlement

### 3. Purpose in MediVerse AI
- Processes OPD consultation fee booking payments.
- Collects laboratory diagnostic test fees and pharmacy medicine orders.
- Generates GST-compliant digital invoices and receipts.

### 4. Official Documentation URLs
- https://razorpay.com/docs/api/
- https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/

### 5. Required Credentials / Keys
- `RAZORPAY_KEY_ID`: Public API key (e.g. `rzp_test_...` or `rzp_live_...`).
- `RAZORPAY_KEY_SECRET`: Private secret key.
- `RAZORPAY_WEBHOOK_SECRET`: Secret used to compute HMAC SHA-256 webhook signatures.

### 6. Where to Obtain Credentials
1. Register business account at https://dashboard.razorpay.com/.
2. Complete Healthcare Merchant KYC (Submit Hospital/Clinic PAN, GSTIN, and Bank Mandate).
3. Under "Settings > API Keys", generate Test Key Pair.

### 7. Configuration Steps in MediVerse AI
1. Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `backend/.env`.
2. Configure Webhook URL in Razorpay Dashboard: `https://api.mediverse.ai/api/v1/bills/webhook`.
3. Subscribe to events: `payment.captured`, `payment.failed`, `refund.processed`.

### 8. Sandbox Testing Guide
- Set `RAZORPAY_SANDBOX_MODE=true`.
- The frontend checkout modal executes simulated client-side authorization and transitions invoices to `PAID` with mock transaction reference `tx_rzp_mock...`.

### 9. Production Cutover Checklist
- [ ] Complete Razorpay Live KYC verification and bank mandate activation.
- [ ] Replace `rzp_test_...` with `rzp_live_...` in production `.env`.
- [ ] Verify webhook HMAC signature verification is active in `backend/src/integrations/adapters.ts`.

### 10. API Endpoints
- Internal Endpoints: `POST /api/v1/bills/:id/pay`, `POST /api/v1/bills/webhook`
- Upstream: `https://api.razorpay.com/v1/orders`

### 11. Fallback Behavior in Mock Mode
- Returns instant HTTP 200 mock response with simulated Razorpay order ID and marks bill paid.

### 12. Security & Compliance Rules
- Zero storage of customer credit/debit card numbers or CVV (RBI Tokenization guidelines).
- All webhook payloads must be verified using `crypto.createHmac('sha256', secret)`.

### 13. Cost / Pricing Tier Guidance
- Standard Razorpay Rate: 2% per successful transaction (Cards/NetBanking).
- UPI transactions: 0% MDR on RuPay UPI (per NPCI guidelines).

---

## 6. Clinical AI Assistant & Voice Gateway (OpenAI / Claude)

### 1. Service Name & Provider
- **Service:** Large Language Model Clinical Triage & Multilingual Navigation Bridge
- **Provider:** OpenAI (GPT-4o) or Anthropic (Claude 3.5 Sonnet)

### 2. Integration Category
- Generative AI, Multilingual NLP & Voice-to-Intent Clinical Routing

### 3. Purpose in MediVerse AI
- Guides patients using trilingual voice/text chat (English, Telugu, Hindi).
- Recommends relevant hospital departments based on non-diagnostic symptom descriptions.
- Translates medical explanations into plain, accessible vernacular language.

### 4. Official Documentation URLs
- OpenAI: https://platform.openai.com/docs/api-reference
- Anthropic: https://docs.anthropic.com/en/api/getting-started

### 5. Required Credentials / Keys
- `OPENAI_API_KEY`: Secret API token beginning with `sk-proj-...`
- `ANTHROPIC_API_KEY`: Secret API token beginning with `sk-ant-...`

### 6. Where to Obtain Credentials
1. Register at https://platform.openai.com/ or https://console.anthropic.com/.
2. Add credit balance ($10 minimum).
3. Generate secret API key and assign to project `mediverse-ai`.

### 7. Configuration Steps in MediVerse AI
1. Set `OPENAI_API_KEY` in `backend/.env`.
2. Set `ENABLE_MOCK_AI_RESPONSES=false` to route queries to live LLM inference.

### 8. Sandbox Testing Guide
- Leave `ENABLE_MOCK_AI_RESPONSES=true`.
- The built-in rule-based conversational engine parses user symptoms (e.g. chest pain -> Cardiology, rash -> Dermatology, high sugar -> Endocrinology) and replies fluently in English, Telugu, or Hindi without network dependency.

### 9. Production Cutover Checklist
- [ ] Strict System Prompt Guardrails deployed preventing the model from generating unsupervised prescriptions or formal diagnoses.
- [ ] Mandatory emergency disclaimer appended to every clinical assistant interaction.
- [ ] LLM rate limit alerts configured in OpenAI/Anthropic usage dashboards.

### 10. API Endpoints
- Internal Endpoint: `POST /api/v1/assistant/chat`
- Upstream: `https://api.openai.com/v1/chat/completions`

### 11. Fallback Behavior in Mock Mode
- High-fidelity in-memory deterministic clinical routing engine with emergency triage detection.

### 12. Security & Compliance Rules
- Zero Protected Health Information (PHI) sent to public model training queues (Zero Data Retention contract).
- Model output explicitly marked: "Educational Guide — Not a Medical Diagnosis".

### 13. Cost / Pricing Tier Guidance
- OpenAI GPT-4o: $2.50 / 1M input tokens, $10.00 / 1M output tokens.
- Typical MediVerse query: ~400 tokens = $0.002 per consultation.

---

## 7. Hospital Laboratory LIS (HL7 v2 MLLP Ingestion)

### 1. Service Name & Provider
- **Service:** Laboratory Information System (LIS) HL7 v2 Message Ingestion
- **Provider:** Internal MLLP TCP Server (Compatible with Roche Cobas, Beckman Coulter, Sysmex, Mindray analyzers)

### 2. Integration Category
- Medical Device Connectivity & Laboratory Automation

### 3. Purpose in MediVerse AI
- Ingests automated diagnostic test results directly from hospital bench analyzers via HL7 v2 `ORU^R01` messages.
- Maps quantitative analyzer observations to standardized LOINC codes and triggers supervisor review.

### 4. Official Documentation URLs
- HL7 v2.5.1 Standard: https://www.hl7.org/implement/standards/product_brief.cfm?product_id=185

### 5. Required Credentials / Keys
- `HL7_MLLP_PORT`: TCP listener port (default: `2575`).
- `HL7_MLLP_HOST`: Bind address (default: `0.0.0.0`).
- Mutual TLS certificates for analyzer authentication.

### 6. Where to Obtain Credentials
- Configured internally by the hospital bio-medical engineering team with static IP whitelisting for automated analyzers.

### 7. Configuration Steps in MediVerse AI
1. Run `database/migrations/0008_schema_v03_laboratory_management.sql`.
2. Configure listener parameters in `backend/.env`.

### 8. Sandbox Testing Guide
- Open `/lab/integrations` in the web application.
- Click **"Simulate Inbound HL7 Message"** to dispatch a mock `ORU^R01` message and observe real-time ingestion into the buffer.

### 9. Production Cutover Checklist
- [ ] Configure hospital firewall rule opening TCP port 2575 only from analyzer VLAN.
- [ ] Verify analyzer sends compliant `MSH`, `PID`, `OBR`, and `OBX` segments.
- [ ] Conduct end-to-end dry run comparing analyzer screen output with MediVerse database values.

### 10. API Endpoints
- Inbound Socket: `tcp://0.0.0.0:2575` (MLLP Framing: `<VT> message <FS><CR>`)
- Webhook Simulator: `POST /api/v1/laboratory/integrations/simulate-hl7`

### 11. Fallback Behavior in Mock Mode
- Manual web form entry available at `/lab/upload` allowing lab technicians to enter values manually if analyzer network is offline.

### 12. Security & Compliance Rules
- All inbound raw HL7 payloads are stored immutably in `lab_inbound_event` table for compliance audit.

---

## 8. HL7 FHIR R4 DiagnosticReport Exchange

### 1. Service Name & Provider
- **Service:** Fast Healthcare Interoperability Resources (FHIR) R4 Server
- **Provider:** HL7 International / ABDM FHIR Profile Standard

### 2. Integration Category
- Standardized Health Information Exchange & Interoperability

### 3. Purpose in MediVerse AI
- Exports finalized diagnostic reports and clinical observations in structured JSON-LD format matching international FHIR R4 specifications.

### 4. Official Documentation URLs
- HL7 FHIR R4: https://hl7.org/fhir/R4/diagnosticreport.html
- ABDM FHIR Profiles: https://nrces.in/ndhm/fhir/r4/

### 5. Required Credentials / Keys
- `FHIR_R4_BASE_URL`: Base URI for FHIR gateway.
- `FHIR_CLIENT_CERT_PATH`: Client certificate for mTLS authentication.

### 6. Where to Obtain Credentials
- Issued by hospital IT infrastructure or the National Resource Centre for EHR Standards (NRCeS).

### 7. Configuration Steps in MediVerse AI
1. Register FHIR endpoint in `/lab/integrations`.
2. Map local laboratory test catalog to LOINC and SNOMED-CT codes.

### 8. Sandbox Testing Guide
- The `/lab/reports` page generates simulated FHIR R4 DiagnosticReport bundles viewable in JSON inspector.

### 9. Production Cutover Checklist
- [ ] Validate generated bundles with official HL7 FHIR Validator.
- [ ] Verify bundle includes mandatory references: `subject` (Patient), `performer` (Hospital), `result` (Observation).

### 10. Fallback Behavior in Mock Mode
- Produces fully structured, schema-compliant FHIR R4 JSON documents directly from PostgreSQL records.

---

## 9. Ayushman Bharat Digital Mission (ABDM / ABHA Gateway)

### 1. Service Name & Provider
- **Service:** ABDM Unified Health Interface (UHI) & Health Information Provider (HIP) Gateway
- **Provider:** National Health Authority (NHA), Government of India

### 2. Integration Category
- National Health ID, Consent-Governed Health Record Exchange

### 3. Purpose in MediVerse AI
- Verifies patient ABHA numbers (Ayushman Bharat Health Account) and ABHA addresses (e.g. `patient@sbx`).
- Publishes diagnostic records and consultation summaries to the national health exchange upon patient consent.

### 4. Official Documentation URLs
- https://sandbox.abdm.gov.in/docs/
- https://sandbox.abdm.gov.in/swagger/

### 5. Required Credentials / Keys
- `ABDM_CLIENT_ID`: Sandbox / Production Client ID issued by NHA.
- `ABDM_CLIENT_SECRET`: Client Secret.
- `ABDM_ENCRYPTION_PRIVATE_KEY`: RSA 2048-bit private key for Diffie-Hellman health data encryption.

### 6. Where to Obtain Credentials
1. Register company at https://sandbox.abdm.gov.in/.
2. Select roles: Health Information Provider (HIP) and Health Information User (HIU).
3. Complete M1 (ABHA creation), M2 (HIP records linking), and M3 (HIU consent flow) sandbox milestones.

### 7. Configuration Steps in MediVerse AI
1. Set `ABDM_SANDBOX_MODE=true` in `backend/.env`.
2. Configure public callback webhooks: `/api/v1/abdm/v0.5/consent-requests/on-init`.

### 8. Sandbox Testing Guide
- Patients can toggle ABHA linking in `/patient/settings`.
- In sandbox mode, the platform automatically validates dummy ABHA IDs (e.g. `91-0000-0000-0000`) and issues mock ABDM tokens.

### 9. Production Cutover Checklist
- [ ] Pass official NHA security and functional certification for M1, M2, and M3.
- [ ] Execute VAPT (Vulnerability Assessment and Penetration Testing) with CERT-In empaneled auditor.
- [ ] Submit production gateway application to NHA.

### 10. Fallback Behavior in Mock Mode
- Operates in standalone MediVerse Vault mode with full DPDP consent compliance without contacting the national gateway.

---

## 10. Telemedicine WebRTC Encrypted Video Engine (LiveKit / Twilio)

### 1. Service Name & Provider
- **Service:** Peer-to-Peer Encrypted WebRTC Video Consultation
- **Provider:** LiveKit Cloud or Twilio Programmable Video

### 2. Integration Category
- Real-Time Audio/Video Teleconsultation

### 3. Purpose in MediVerse AI
- Enables rural and remote patients to conduct private video consultations with hospital specialists without traveling long distances.

### 4. Official Documentation URLs
- LiveKit: https://docs.livekit.io/
- WebRTC: https://webrtc.org/

### 5. Required Credentials / Keys
- `LIVEKIT_URL`: WebSocket server endpoint (e.g. `wss://mediverse.livekit.cloud`).
- `LIVEKIT_API_KEY`: Project API key.
- `LIVEKIT_API_SECRET`: Project secret.

### 6. Where to Obtain Credentials
1. Sign up at https://cloud.livekit.io/.
2. Create project "MediVerse-Telehealth".
3. Generate Project API Key and Secret.

### 7. Sandbox Testing Guide
- In development, video sessions open a local simulation canvas with audio/video stream verification.

### 8. Production Cutover Checklist
- [ ] Configure STUN/TURN servers to penetrate restrictive rural cellular firewalls (symmetric NAT).
- [ ] Enforce SRTP (Secure Real-Time Transport Protocol) with AES-128 / AES-256 encryption.

---

## 11. Transactional Email Dispatch (AWS SES / SendGrid)

### 1. Service Name & Provider
- **Service:** Transactional Email Service
- **Provider:** Amazon Simple Email Service (SES) or Twilio SendGrid

### 2. Integration Category
- Notification & PDF Document Dispatch

### 3. Purpose in MediVerse AI
- Delivers tax invoices, appointment confirmation summaries, and password reset instructions.

### 4. Required Credentials
- `SMTP_HOST`: `email-smtp.ap-south-1.amazonaws.com`
- `SMTP_PORT`: `587`
- `SMTP_USER`: SES SMTP credentials username
- `SMTP_PASS`: SES SMTP credentials password

### 5. Sandbox Testing Guide
- In development, email generation logs the full HTML email template and subject line to terminal stdout.

---

## 12. Hospital HMIS / ERP Interoperability Bridge

### 1. Service Name & Provider
- **Service:** Hospital Management Information System (HMIS) REST Adapter
- **Provider:** Compatible with Ayush HMIS, NIC e-Hospital, Epic, Cerner

### 2. Purpose in MediVerse AI
- Synchronizes hospital real-time ICU/General bed availability and doctor attendance without requiring dual data entry.

### 3. Sandbox Testing Guide
- Hospital administrators can manually adjust bed counts using the `+` and `-` controls on `/hospital`, which automatically updates public radar discoverability.

---

## 13. Hardware Security Module & Key Management (AWS KMS / Vault)

### 1. Service Name & Provider
- **Service:** Key Management Service & Envelope Encryption
- **Provider:** AWS KMS or HashiCorp Vault

### 2. Purpose in MediVerse AI
- Protects patient medical data encryption keys at rest.
- Prevents database administrators from decrypting clinical records without audited KMS authorization.

### 3. Fallback in Sandbox Mode
- Uses local AES-256-GCM envelope encryption with master key provided via `LOCAL_MASTER_KEY` environment variable.

---

## Summary Checklist for Production Deployment

```
[✓] Step 1: Run PostgreSQL Schema v0.3 Migration (0001 through 0008)
[✓] Step 2: Confirm all 23 database automated tests pass (vitest)
[✓] Step 3: Confirm all 13 backend REST API tests pass (vitest)
[✓] Step 4: Verify frontend compiles with zero TypeScript errors (vite build)
[✓] Step 5: Duplicate backend/.env.example to backend/.env and configure keys
[✓] Step 6: Review /admin/integrations to observe live green health status indicators
```
