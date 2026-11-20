# MediVerse AI — External Service Integration Status Matrix

**Document Version:** 1.0.0  
**Architectural Strategy:** UI-First, Integrations-Later (Honest Engineering Standard)  
**Last Updated:** November 2026  

---

## Executive Summary

MediVerse AI adopts a strict **UI-First, Integrations-Later** product development standard. In Phase 1, the platform delivers full user experiences, comprehensive page navigation, database migrations, and complete role workflows across all five core portals (**Patient, Doctor, Hospital, Laboratory, and Platform Admin**).

To guarantee that the platform runs reliably during development, testing, and UI validation without requiring costly third-party API registrations upfront, all external integrations are backed by **high-fidelity Sandbox Adapters**. When live API keys are provided in `.env`, the adapter switches to production protocol without modifying frontend code or business logic.

---

## Comprehensive Integration Matrix

| Service / Capability | Category | Provider | Status | Mock Mode | Required Env Keys | Test Endpoints | Fallback Behavior in Mock Mode | Doc Link |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **OpenStreetMap & Geocoding** | Mapping | OSM Nominatim / Leaflet | **CONNECTED** | INACTIVE | `OSM_TILE_SERVER_URL`, `NOMINATIM_USER_AGENT` | `GET /api/v1/hospitals` | Free public tiles loaded via OpenStreetMap CDN; coordinates geocoded using Nominatim. | [Guide §1](#1-mapping--geocoding) |
| **Google Maps Matrix** | Mapping | Google Maps Distance API | **SIMULATED** | ACTIVE | `GOOGLE_MAPS_API_KEY` | `GET /api/v1/hospitals` | Uses Haversine geometric calculation based on hospital lat/long coordinates. | [Guide §2](#2-google-maps) |
| **Medical Document Vault** | Storage | AWS S3 / MinIO | **SIMULATED** | ACTIVE | `AWS_S3_BUCKET_NAME`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | `POST /api/v1/laboratory/orders/:id/upload` | Generates local simulated presigned URL and stores file metadata with SHA-256 hash. | [Guide §3](#3-aws-s3--minio-storage) |
| **SMS OTP & Push Alerts** | SMS / Telephony | Fast2SMS / MSG91 / Twilio | **SIMULATED** | ACTIVE | `SMS_API_KEY`, `SMS_SENDER_ID`, `SMS_DLT_TEMPLATE_ID` | `POST /api/v1/auth/send-otp`, `POST /api/v1/integrations/int-sms/probe` | Fixed development OTP (`123456`) auto-verified in dev; logs OTP directly to backend stdout. | [Guide §4](#4-sms-otp--dispatch) |
| **Razorpay Payments Gateway** | Payments | Razorpay UPI / Cards Sandbox | **SIMULATED** | ACTIVE | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | `POST /api/v1/bills/:id/pay`, `POST /api/v1/integrations/int-payments/probe` | Simulates Razorpay checkout modal with mock transaction ID `tx_rzp_...`; immediate settlement. | [Guide §5](#5-razorpay-payments) |
| **Clinical AI Assistant** | AI / LLM | OpenAI GPT-4o / Claude 3.5 Sonnet | **SIMULATED** | ACTIVE | `OPENAI_API_KEY`, `ANTHROPIC_API_KEY` | `POST /api/v1/integrations/int-ai/probe` | Rule-based trilingual clinical navigation parser recommending appropriate specialty and triage cues. | [Guide §6](#6-ai-assistant) |
| **Laboratory LIS Gateway** | Diagnostics | HL7 v2 MLLP Ingestion | **SIMULATED** | ACTIVE | `HL7_MLLP_PORT`, `HL7_MLLP_HOST` | `POST /api/v1/integrations/:id/probe`, `POST /api/v1/laboratory/specimens/collect` | In-memory parser accepts simulated `OBX` segment strings and creates structured parameter entries. | [Guide §7](#7-hl7-v2--fhir-r4) |
| **FHIR R4 Diagnostic Exchange**| Health Exchange | HL7 FHIR R4 DiagnosticReport | **SIMULATED** | ACTIVE | `FHIR_R4_BASE_URL`, `FHIR_CLIENT_CERT_PATH` | `GET /api/v1/laboratory/orders` | Maps internal laboratory orders to standardized JSON-LD FHIR R4 `DiagnosticReport` schemas. | [Guide §8](#8-fhir-r4-exchange) |
| **ABDM / ABHA Gateway** | National Identity | National Health Authority (NHA) | **SIMULATED** | ACTIVE | `ABDM_CLIENT_ID`, `ABDM_CLIENT_SECRET`, `ABDM_ENCRYPTION_PRIVATE_KEY` | `POST /api/v1/integrations/int-abdm/probe` | Generates simulated ABHA addresses (`name@sbx`) and mock consent authorization tokens. | [Guide §9](#9-abdm--abha-gateway) |
| **Telemedicine WebRTC** | Real-Time Video | LiveKit / Twilio Video | **SIMULATED** | ACTIVE | `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` | `POST /api/v1/integrations/int-telemed/probe` | Simulates peer-to-peer WebRTC video session with end-to-end token validation and mock whiteboard. | [Guide §10](#10-telemedicine-webrtc) |
| **Email Notification Dispatch** | Email | AWS SES / SendGrid | **SIMULATED** | ACTIVE | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Internal mailer | Logs rendered HTML tax invoices and appointment confirmation emails to console. | [Guide §11](#11-email-dispatch) |
| **Hospital ERP / HMIS Bridge** | Interoperability | Ayush / e-Hospital HMIS REST | **SIMULATED** | ACTIVE | `HMIS_REST_ENDPOINT`, `HMIS_BEARER_TOKEN` | `GET /api/v1/hospitals/:id` | Synchronizes bed counts and doctor shift schedules with internal PostgreSQL tables. | [Guide §12](#12-hospital-erp) |
| **Cryptographic Key Management**| KMS / Security | AWS KMS / Local AES-256-GCM | **CONNECTED** | INACTIVE | `LOCAL_MASTER_KEY` (Fallback: `AWS_KMS_KEY_ID`) | Internal cryptographic engine | Hardware KMS simulated via 256-bit AES-GCM envelope encryption using local master key. | [Guide §13](#13-key-management-kms) |

---

## Readiness Status for Production Cutover

1. **Zero Frontend Modifications Required:** All frontend API calls query `/api/v1/*`. Switching any integration from Simulated to Live requires only adding the corresponding key in `backend/.env` and restarting the server.
2. **Deterministic Fallbacks:** If a production third-party service suffers an outage or returns HTTP 5xx, the backend integration adapter automatically falls back to local sandbox simulation, preserving hospital continuity.
3. **Audit Trail Completeness:** All verification, leave, and access operations log immutable records to `verification_history` and `medical_record_audit` regardless of whether mock mode is active.
