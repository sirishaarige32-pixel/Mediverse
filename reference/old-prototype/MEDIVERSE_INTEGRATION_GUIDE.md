# MEDIVERSE AI — EXTERNAL SERVICE INTEGRATION MANUAL

**Document Purpose:** Complete operational blueprint for transitioning from the internal stubbed environment to live external production healthcare services across all portals.  
**Strategy:** UI-First, Integrations-Later (Zero simulated credentials, full adapter contracts)  
**Date:** November 18, 2026

---

## 1. Overview of Integration Philosophy

MediVerse AI distinguishes four explicit integration operational states across all role portals:
1. **Fully Implemented Internal Functionality**: Internal business logic, state machines, and relational data operations fully executed locally (e.g. OPD queue management, manual PDF upload, supervisor approval, cross-hospital consent enforcement).
2. **Integration-Ready Functionality**: Data contracts, payload structures, adapters, and UI telemetry indicators implemented; awaiting credentials.
3. **External Service Not Configured**: Explicit badge displayed in Admin, Hospital, and Laboratory monitoring views (`NOT CONFIGURED`).
4. **Connected and Verified**: Production credentials supplied, TLS handshake verified, production traffic live.

---

## 2. Architecture & Approved Decisions

### 2.1 Centralized Notifications Adapter
- **Channels:** In-App Notification Center, SMS (DLT-registered), Email (SMTP/SES), Mobile Push (FCM/APNs).
- **Internal Engine:** `POST /api/notifications` triggers in-memory distribution and real-time updates to connected portals.
- **Adapter Contracts:**
  - `sendSMS(to, templateId, params)` -> Dispatches via MSG91/Twilio adapter.
  - `sendEmail(to, subject, html)` -> Dispatches via Amazon SES / SendGrid adapter.
  - `sendPushNotification(deviceToken, payload)` -> Dispatches via Firebase Cloud Messaging (FCM).

### 2.2 Cross-Hospital Consent Architecture
- **ABDM Milestone 3 Compliance:** Category-specific (`LAB_REPORTS`, `PRESCRIPTIONS`, `CLINICAL_NOTES`, `DISCHARGE_SUMMARY`), time-limited grants with instant one-click revocation.
- **RBAC Enforcement:** Attending doctors from authorized hospitals can access granted categories. Platform Admins and non-authorized hospitals are strictly denied clinical data access (`403 Forbidden`).
- **Audit Logging:** Every grant, denial, access verification, and revocation is recorded with timestamp, IP, actor ID, and purpose.

### 2.3 Laboratory Dual-Booking & Multi-Tier Verification
- **Method A (Doctor-Prescribed):** Attending physician orders tests during consultation -> Order appears in hospital lab queue -> Technician collects sample and uploads analytical report -> Supervisor audits and approves/rejects -> Report moves to patient Health Vault.
- **Method B (Direct Patient Booking):** Patient browses transparent diagnostic test catalogue -> Inspects mandatory preparation guidelines and turnaround time -> Uploads doctor prescription if test is restricted (e.g., contrast imaging) -> Selects accredited diagnostic center and collection slot -> Booking moves to supervisor review pipeline.
- **Critical RBAC Rule:** Technicians are strictly prohibited from self-approving their own uploaded reports (`upload.technicianId === supervisorId` -> `403 Forbidden`).

### 2.4 Hospital Account Provisioning & Statutory Verification
- **No Public Self-Registration:** Direct public registration is disabled to prevent unaccredited entities from joining the network.
- **Provisioning Workflow:**
  1. Platform Admin provisions institutional record (`POST /api/admin/hospital-accounts`).
  2. System generates cryptographically secure invitation token (`INVITE-HOSP-...`).
  3. Hospital Administrator activates account via invitation token (`POST /api/hospital/activate`).
  4. Hospital submits statutory credentials: Clinical Establishment Act Registration, NABH Accreditation ID, State Pharmacy License, Medical Superintendent Registration (`POST /api/hospital/submit-verification`).
  5. Platform Admin compliance auditor audits submitted licenses and issues Approval or Rejection with mandatory audit remarks (`POST /api/admin/hospital-accounts/:id/review`).

### 2.5 Walk-In Queue Configurable Workflow
- **Modes:**
  - `RECEPTIONIST_ONLY`: Hospital desk receptionist generates tokens. Lobby self-service kiosks disabled.
  - `KIOSK_ENABLED`: Self-service tablets in lobby allow walk-in patients to register tokens.
  - `BOTH`: Hybrid operation.
- **Configuration API:** `PUT /api/hospital/config` dynamically toggles mode and validates incoming kiosk requests.

### 2.6 Verified Pharmacy Marketplace
- **Price Transparency:** Real-time multi-pharmacy price comparison across verified network partners and Jan Aushadhi generic alternatives.
- **Regulatory Checks:** Mandatory prescription upload and verification for Schedule H and Schedule X medications.
- **Payment Gateway Adapter:** Clean internal test checkout with integration hooks for Razorpay / UPI intent deep-linking.

---

## 3. Step-by-Step Provider Onboarding Guide

### 3.1 ABDM / ABHA (Ayushman Bharat Digital Mission)
- **Role:** National Health Authority interoperability mesh for patient ABHA ID creation, health record linking (M1, M2), and consent management (M3).
- **Registration Portal:** https://sandbox.abdm.gov.in/
- **Credentials Required:**
  - `ABDM_CLIENT_ID`
  - `ABDM_CLIENT_SECRET`
  - `ABDM_BRIDGE_URL`
- **Activation Steps:**
  1. Register on the ABDM Sandbox portal and request an API Gateway Bridge ID.
  2. Implement OAuth 2.0 token exchange using `POST /v0.5/sessions`.
  3. Point the MediVerse webhook to receive `POST /v0.5/consent-requests/on-init` events.
  4. Toggle status from `SANDBOX_PASSED` to `PRODUCTION_LIVE` in Admin Portal.

### 3.2 FHIR R4 Diagnostic Laboratory Server
- **Role:** Standardized clinical document and diagnostic report transmission across external hospital LIS.
- **Specification:** HL7 FHIR Release 4 (`DiagnosticReport`, `Observation`, `ServiceRequest`).
- **Configuration Variables:**
  - `FHIR_BASE_URL=https://fhir.hospital-network.org/r4`
  - `FHIR_AUTH_TOKEN=<Bearer Token>`
- **Activation Steps:**
  1. Define hospital endpoint in Laboratory Connections (`POST /api/laboratory/test-connection`).
  2. Map MediVerse diagnostic report parameters to FHIR `Observation` resource elements:
     - `Observation.code`: LOINC codes (e.g. `718-7` for Hemoglobin).
     - `Observation.valueQuantity`: Value + Unit (`g/dL`).
     - `Observation.referenceRange`: Low/High benchmark values.

### 3.3 HL7 v2.5.1 LIS Interface
- **Role:** Direct socket connection to legacy diagnostic lab analyzers (Beckman, Sysmex, Roche Cobas).
- **Protocol:** Minimal Lower Layer Protocol (MLLP) over TCP/IP port `2575`.
- **Message Types:**
  - `ORM^O01`: Order dispatch to analyzer.
  - `ORU^R01`: Unsolicited transmission of laboratory observation results.
- **Activation Steps:**
  1. Open firewall port `2575` on the hospital local network.
  2. Configure MLLP socket listener in MediVerse backend.
  3. Test connection using the Admin ping utility.

### 3.4 Cloud Document Vault (AWS S3 / Google Cloud Storage)
- **Role:** Encrypted, HIPAA-compliant storage for patient prescriptions, diagnostic PDF reports, and DICOM imaging scans.
- **Configuration Variables:**
  - `S3_BUCKET_NAME=mediverse-vault-prod`
  - `S3_REGION=ap-south-1` (Mumbai)
  - `AWS_ACCESS_KEY_ID=<AccessKey>`
  - `AWS_SECRET_ACCESS_KEY=<SecretKey>`
  - `ENCRYPTION_KEY=AES256`
- **Activation Steps:**
  1. Create a private S3 bucket with Object Lock and Server-Side Encryption (SSE-KMS) enabled.
  2. Configure CORS rules allowing `PUT` from MediVerse origin.
  3. Replace `base64Data` in `server.js` with direct presigned S3 URL generation.

### 3.5 SMS & OTP Gateway (Twilio / Gupshup / MSG91)
- **Role:** Outpatient walk-in token dispatch, doctor OPD call-next alerts, and critical lab result notifications.
- **Configuration Variables:**
  - `SMS_PROVIDER=MSG91`
  - `MSG91_AUTH_KEY=<AuthKey>`
  - `TRAI_DLT_TE_ID=<Registered Template ID>`
- **Activation Steps:**
  1. Register header and message templates on TRAI DLT portal for Indian regulatory compliance.
  2. Populate auth keys in `.env`.
  3. Test trigger by registering a walk-in patient in Hospital Portal.

### 3.6 Instant Payment Gateway (Razorpay / Cashfree)
- **Role:** Pharmacy checkout and hospital outpatient consultation fees.
- **Configuration Variables:**
  - `RAZORPAY_KEY_ID=rzp_live_...`
  - `RAZORPAY_KEY_SECRET=...`
  - `RAZORPAY_WEBHOOK_SECRET=...`
- **Activation Steps:**
  1. Create a Razorpay account and activate Standard Checkout.
  2. Add webhook endpoint `POST /api/payments/webhook` to handle `payment.captured`.
  3. Test checkout in Pharmacy Marketplace and Hospital Bills screen.

### 3.7 Jan Aushadhi PMBJP Salt Catalog
- **Role:** Real-time pricing and generic salt equivalencies from the Pradhan Mantri Bhartiya Janaushadhi Pariyojana registry.
- **Data Source:** Open Government Data (OGD) Platform India API.
- **Activation Steps:**
  1. Obtain OGD API Key from https://data.gov.in/.
  2. Schedule daily cron synchronization for generic medicine prices.

---

## 4. Environment Variables Template (`.env.example`)

```ini
# Core Platform
PORT=3000
NODE_ENV=production
JWT_SECRET=mediverse_secure_jwt_token_2026_xyz

# National Healthcare Interoperability (ABDM)
ABDM_CLIENT_ID=
ABDM_CLIENT_SECRET=
ABDM_BRIDGE_URL=https://dev.abdm.gov.in/gateway

# Diagnostic Laboratory Middleware
FHIR_BASE_URL=https://fhir-sandbox.mediverse.ai/r4
HL7_MLLP_PORT=2575

# Cloud Vault
S3_BUCKET_NAME=mediverse-health-vault
S3_REGION=ap-south-1
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=

# Communications
SMS_API_KEY=
SMS_SENDER_ID=MEDIVR
DLT_TEMPLATE_TOKEN=110716...

# Billing & Payments
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```
