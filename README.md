# MediVerse AI — Autonomous Clinical Ecosystem & Next-Gen EMR

> **Unified, Multilingual Healthcare Ecosystem & Cloud-Ready Clinical Highway for India**

MediVerse AI bridges the critical gap between patients, healthcare providers, diagnostic centers, and pharmacies across India. Built for low-bandwidth environments, multilingual populations, and compliance with India's **Digital Personal Data Protection (DPDP) Act 2023** and **ABDM (Ayushman Bharat Digital Mission)** frameworks, MediVerse AI delivers an end-to-end clinical workflow across six dedicated stakeholder portals.

---

## Table of Contents
- [Project Overview](#project-overview)
- [Problem Statement](#problem-statement)
- [Proposed Solution](#proposed-solution)
- [Main Features](#main-features)
- [Six Healthcare Portals](#six-healthcare-portals)
- [External API Integrations](#external-api-integrations)
  - [Google Gemini 2.5 Flash](#google-gemini-25-flash-multilingual-ai-assistant)
  - [openFDA Drug Label API](#openfda-us-drug-label-api)
  - [Resend Transactional Email](#resend-transactional-email-dispatch)
  - [Leaflet & OpenStreetMap Locator](#leaflet--openstreetmap-hospital-locator)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)
- [Running Locally](#running-locally)
- [API Endpoints Reference](#api-endpoints-reference)
- [Automated Testing Suite](#automated-testing-suite)
- [Demo Limitations & Planned Features](#demo-limitations--planned-features)
- [Future Improvements & Roadmap](#future-improvements--roadmap)
- [Security & License](#security--license)

---

## Project Overview

MediVerse AI is an autonomous, cloud-ready healthcare platform unifying patient health records, live hospital operations, doctor scheduling, pharmacy inventory, and diagnostic laboratories. Designed specifically for India's diverse linguistic and infrastructural landscape, it incorporates live AI voice and chat triaging in 10 Indian regional languages, real-time hospital bed and ICU telemetry, OpenStreetMap GIS navigation, generic medicine price comparisons (PMBJP Jan Aushadhi), and automated transactional appointment confirmations.

---

## Problem Statement

1. **Fragmented Medical History**: Patients in India visit multiple private clinics, government hospitals, and diagnostic labs without a centralized, portable EMR. Records are frequently lost, leading to repetitive diagnostic scans and dangerous drug interactions.
2. **Emergency Blindspots**: In acute medical emergencies, families blindly drive between hospitals seeking available ICU beds or ventilator support without real-time facility telemetry.
3. **Language Barriers**: More than 80% of India's population does not speak English as their primary language, restricting access to modern digital health applications.
4. **Out-of-Pocket Medicine Costs**: Patients often purchase expensive branded medicines when bioequivalent generic alternatives (Jan Aushadhi) are available at up to 85% lower cost.
5. **Lack of Concurrency Control**: Clinic walk-ins and digital bookings collide, causing doctor overbooking, erratic queue wait times, and administrative friction.

---

## Proposed Solution

MediVerse AI solves these systemic challenges through a unified platform:
- **Zero-Data-Loss Database Access Layer (DAL)**: Asynchronous abstraction layer supporting local JSON storage (`DB_DRIVER=json`) and cloud Firestore (`DB_DRIVER=firestore`) with transactional double-booking prevention.
- **Real-Time Clinical Telemetry**: Live Server-Sent Events (SSE) broadcasting ICU bed availability, oxygen capacity, and queue movements across all empaneled hospitals.
- **Trilingual Clinical AI**: Conversational assistant powered by Google Gemini 2.5 Flash with automatic PII sanitization and resilient local rule-based fallback.
- **Open-Access GIS Mapping**: Interactive hospital discovery using Leaflet and OpenStreetMap, eliminating third-party cloud billing dependencies.
- **Statutory DPDP Compliance**: Complete consent lifecycle management and immutable cryptographic audit logging for every health record access event.

---

## Main Features

- 🏥 **Live Hospital Bed & Resource Command**: Real-time tracking of ICU beds, general beds, ventilators, oxygen cylinders, and MRI/CT diagnostic slots.
- 🗺️ **Interactive Hospital Locator**: Leaflet.js and OpenStreetMap (CARTO Dark basemaps) hospital finder with on-demand GPS location, Haversine proximity sorting, and free Google Maps web navigation links.
- 🤖 **Multilingual AI Health Assistant**: Powered by Google Gemini 2.5 Flash with seamless support for English, Telugu (తెలుగు), Hindi (हिन्दी), and 7 other Indian languages.
- 💊 **Formulary & openFDA Drug Insights**: Pharmacy catalog with generic bioequivalent savings comparison and US FDA clinical drug labeling (indications, warnings, CDSCO regulatory disclaimers).
- 📧 **Transactional Appointment Emails**: Post-commit transactional email confirmation via Resend with built-in deduplication and failure isolation.
- 🎫 **Live OPD Smart Queue & Token Management**: Persistent queuing engine supporting digital kiosk check-in, real-time wait estimation, and cabin dispatching.
- 🛡️ **Consent & Audit Engine**: DPDP Act 2023 compliant access evaluation, cryptographic hash verification, and time-bound consent grant/revocation.
- 📱 **Adaptive Responsive Design**: Desktop multi-pane layout that fluidly transforms into a mobile bottom-navigation experience (375x812 viewport verified).

---

## Six Healthcare Portals

MediVerse AI provides dedicated, role-aware interfaces accessible via the top portal switcher:

### 1. Patient Portal
- **Identity & Family Profiles**: Unified permanent MediVerse ID (`MV-DEMO-001`) with ABDM-linked dependent profiles.
- **Hospital Finder**: Map search, specialty filtering, distance calculations, and bed availability indicators.
- **Appointments & Live Queue**: View scheduled visits, check in via QR code/token, and monitor patients ahead in real time.
- **Health Records Vault**: View validated clinical EMR records (Cardiology consult notes, ECG reports, Lipid profiles) and manage ABHA consent.
- **Bills & Insurance**: Itemized billing breakdown and insurance claim settlement status.

### 2. Doctor Portal
- **Consultant Dashboard**: Active doctor shift overview (`Dr. Sandeep Mehta`, Cardiology, Apollo Hospital).
- **Live OPD Queue & Cabin**: In-cabin patient calling, queue status progression (`BOOKED` → `CHECKED_IN` → `CALLED` → `IN_CONSULTATION` → `COMPLETED`).
- **Consultation Roster**: Schedule appointments, view patient visit summaries, and issue digital prescriptions.

### 3. Hospital Operations Portal
- **Facility Telemetry**: Empaneled facility command center (Apollo Super Speciality, City General, Sunrise Hospital).
- **Bed Availability Matrix**: Live bed allocation for General Wards, ICU, Ventilators, and Private Rooms.
- **Departmental Operations**: Department rosters, staff shift management, and emergency ambulance dispatch telemetry.

### 4. Pharmacy Portal
- **Formulary Catalog**: Essential medicine inventory with PMBJP Jan Aushadhi generic alternatives.
- **Prescription Dispensing**: Order fulfillment and medicine stock reservation.
- **openFDA Drug Label Lookup**: Clinical indications, contraindications, and regulatory disclaimers.

### 5. Laboratory Portal
- **Diagnostic Catalog**: Standard clinical pathology, biochemistry, and imaging test directory.
- **Order Tracking**: Patient diagnostic sample tracking (`LAB-2026-0081`, Room 2), specimen collection, and report publishing.
- **Reagent Inventory**: Reagent consumption tracking and stock alerting.

### 6. Admin & Governance Portal
- **Platform Analytics**: Total network patient volume, active hospital empanelment, and doctor credential verifications.
- **DPDP Audit Log**: Immutable security event trail recording actor, action, timestamp, patient ID, and access decisions.
- **Integration Telemetry**: Live status monitoring for AI engine, email dispatch, and database connectivity.

---

## External API Integrations

### Google Gemini 2.5 Flash (Multilingual AI Assistant)
- **Model**: `gemini-2.5-flash`
- **Zero-Dependency Implementation**: Native Node.js `fetch` with 10-second `AbortController` timeout.
- **PII Scrubbing**: Automatically redacts patient IDs, phone numbers, Aadhaar numbers, and hospital MRNs before API dispatch.
- **Local Fallback**: Transparently switches to an in-memory clinical knowledge engine if credentials are unconfigured or network requests fail.

### openFDA (US Drug Label API)
- **Endpoint**: `https://api.fda.gov/drug/label.json`
- **Pharmacopeia Mapping**: Translates Indian/British Pharmacopoeia salt names to US approved active ingredients (e.g., Paracetamol → Acetaminophen).
- **Performance Caching**: In-memory 1-hour LRU cache for sub-50ms repeat lookups.
- **Regulatory Transparency**: Clearly indicates US FDA origin and highlights CDSCO licensing differences for Indian medicines.

### Resend (Transactional Email Dispatch)
- **Endpoint**: `https://api.resend.com/emails`
- **Failure-Isolated Hook**: Dispatched strictly after the appointment is durably committed to the database; email timeouts or failures never abort a booking.
- **Deduplication Map**: Prevents duplicate confirmation emails from double-clicks or network replay.
- **Branded Clinical Template**: Responsive HTML and plain-text templates containing appointment references, QR check-in codes, 15-minute early arrival guidance, and DPDP Act notices.

### Leaflet & OpenStreetMap (Hospital Locator)
- **Tiles**: CARTO Dark Basemap Tiles (`basemaps.cartocdn.com`) using OpenStreetMap data.
- **Billing Independence**: Operates without Google Maps JavaScript API keys or Google Cloud billing accounts.
- **Distance Calculation**: Client-side Haversine geodesic distance sorting from the user's location.
- **Directions Navigation**: Opens Google Maps web directions (`https://www.google.com/maps/dir/...`) in a new tab without API charges.

---

## System Architecture

```
                       ┌──────────────────────────────────────────────┐
                       │           Client Web Application             │
                       │   (HTML5, CSS3, Vanilla JS, Lucide Icons)    │
                       └──────────────────────┬───────────────────────┘
                                              │ HTTP / JSON / SSE
                                              ▼
                       ┌──────────────────────────────────────────────┐
                       │          Express.js Backend Server           │
                       │           (reference/old-prototype)          │
                       └───┬─────────────┬──────────────┬─────────┬───┘
                           │             │              │         │
             ┌─────────────┴─┐     ┌─────┴──────┐ ┌─────┴─────┐  │
             ▼               ▼     ▼            ▼ ▼           ▼  ▼
       ┌───────────┐   ┌─────────┐ ┌────────┐ ┌────────┐ ┌──────────────┐
       │  Gemini   │   │ openFDA │ │ Resend │ │Leaflet │ │  Database    │
       │ 2.5 Flash │   │ Drug API│ │ Email  │ │  OSM   │ │ Access Layer │
       └───────────┘   └─────────┘ └────────┘ └────────┘ └───────┬──────┘
                                                                 │
                                                    ┌────────────┴────────────┐
                                                    ▼                         ▼
                                            ┌───────────────┐         ┌───────────────┐
                                            │ Local db.json │         │Cloud Firestore│
                                            │(Default Driver│         │(Pre-Activated)│
                                            └───────────────┘         └───────────────┘
```

---

## Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Backend Runtime** | Node.js (v18+) / Express.js | Core API gateway, telemetry, and business logic |
| **Database Engine** | Hybrid Database Access Layer (DAL) | Local `db.json` driver (default) & Cloud Firestore adapter |
| **Frontend UI** | HTML5, CSS3 Custom Properties, Vanilla ES6+ | Zero-build fast delivery, Lucide icons, responsive flex grid |
| **Mapping & GIS** | Leaflet.js v1.9.4 & OpenStreetMap (CARTO) | Interactive hospital locator with zero cloud billing |
| **AI Triaging** | Google Gemini 2.5 Flash | Multilingual clinical conversation and symptom guidance |
| **Drug Intelligence** | openFDA Public API | Active ingredient indications, adverse effects, and warnings |
| **Email Service** | Resend REST API | Transactional appointment confirmations and check-in codes |
| **Security & Auth** | Argon2 / PBKDF2 / Session Cookies | Passwords, OTP verification, and role-based access control |

---

## Installation & Setup

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **Git**: Installed and configured

### 1. Clone the Repository
```bash
git clone https://github.com/sirishaarige32-pixel/Mediverse.git
cd Mediverse
```

### 2. Install Dependencies
```bash
# Install working application dependencies
cd reference/old-prototype
npm install
```

---

## Environment Variables

Copy the provided `.env.example` to `.env` in `reference/old-prototype/`:

```bash
cp reference/old-prototype/.env.example reference/old-prototype/.env
```

### Configuration Parameters:
```ini
# Application Port
PORT=3000
NODE_ENV=development

# Database Storage Engine ('json' for local demo, 'firestore' for cloud)
DB_DRIVER=json

# Google Gemini API Key (Optional — Local AI fallback active if omitted)
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash

# Resend Transactional Email (Optional — Simulated dispatch active if omitted)
RESEND_API_KEY=re_your_resend_api_key_here
RESEND_FROM_EMAIL=MediVerse AI <onboarding@resend.dev>
RESEND_TEST_RECIPIENT=delivered@resend.dev

# Firebase Admin SDK (Required only if DB_DRIVER=firestore)
FIREBASE_PROJECT_ID=mediverse-64f42
FIREBASE_SERVICE_ACCOUNT_KEY_PATH=./credentials/serviceAccountKey.json
```

---

## Running Locally

To start the complete, working MediVerse AI platform:

```bash
# Option A: From root directory
npm start

# Option B: Directly from the working application directory
cd reference/old-prototype
node server.js
```

Once running, access the web platform at:
```
http://localhost:3000
```

---

## API Endpoints Reference

### Authentication & Patient
- `POST /api/auth/register` — Patient registration
- `POST /api/auth/login` — User authentication with session cookie
- `GET /api/profile` — Primary patient clinical profile
- `GET /api/family` — Linked dependent family members

### Hospitals & Doctors
- `GET /api/hospitals` — Empaneled hospital directory with coordinates
- `GET /api/doctors` — Empaneled doctor roster and consultation fees
- `GET /api/hospitals/:id/schedules` — Weekly doctor OPD schedules

### Appointments & Queue
- `GET /api/appointments` — Patient clinical appointment list
- `POST /api/appointments` — Book new appointment (with transactional Resend email)
- `PUT /api/appointments/:id/cancel` — Cancel appointment
- `GET /api/queue-tokens` — Live OPD queue token status

### Pharmacy & openFDA
- `GET /api/medicines` — Pharmacy formulary and generic savings
- `GET /api/pharmacy/inventory` — Live pharmacy medicine stock
- `GET /api/medicines/:id/fda-label` — openFDA US drug label lookup
- `GET /api/fda/drug-label?q=:query` — Generic active ingredient openFDA search

### AI Assistant & Telemetry
- `POST /api/ai/chat` — Multilingual clinical conversation (Gemini / Local fallback)
- `GET /api/ai/provider-status` — Active AI provider telemetry
- `GET /api/email/status` — Resend transactional email telemetry
- `GET /api/security/audit-logs` — DPDP statutory compliance audit trail

---

## Automated Testing Suite

MediVerse AI includes a comprehensive automated test harness verifying 118 assertions with a **100% pass rate**:

```bash
# Run the complete test suite
cd reference/old-prototype

# 1. Google Gemini AI Assistant & Fallback Suite (16 assertions)
node test_gemini_integration.js

# 2. Leaflet & OpenStreetMap Hospital Map Suite (28 assertions)
node test_hospital_map_leaflet.js

# 3. Resend Transactional Email Suite (22 assertions)
node test_resend_integration.js

# 4. openFDA Drug Label Integration Suite (19 assertions)
node test_openfda_integration.js

# 5. Doctor Scheduling & Invariant Suite (16 assertions)
node test_module3_appointments_doctors_schedules.js

# 6. Core 17-Workflow End-to-End Regression Audit (17 assertions)
node scripts/test_17_workflows.js
```

---

## Demo Limitations & Planned Features

### Current Working Functionality (Verified)
- ✅ All 6 portals accessible and operational.
- ✅ OpenStreetMap + Leaflet hospital map operational without Google billing.
- ✅ Gemini 2.5 Flash live with local rule-based fallback.
- ✅ openFDA medicine lookups with CDSCO disclaimers.
- ✅ Resend post-commit transactional email dispatch.
- ✅ Zero-data-loss DAL operating on `DB_DRIVER=json`.

### Operational Distinctions & Constraints
- **Google Cloud Maps Billing**: Google Places API (New) and Routes API currently return HTTP 403 due to Google Cloud billing account error `OR_BACR2_59`. The working Leaflet + OpenStreetMap integration is active and requires zero Google billing.
- **Database Driver**: `DB_DRIVER=json` is active for local demo reliability. Cloud Firestore indexes are built, and cloud activation is ready for Phase 3 rollout.
- **Public Hosting**: The application is tested for local execution (`http://localhost:3000`). Cloud deployment on platforms like Render or Railway can be configured using the instructions below.

---

## Future Improvements & Roadmap

1. **Cloud Deployment**: Production deployment on Render Web Services (`cd reference/old-prototype && node server.js`).
2. **Cloud Firestore Cutover**: Toggle `DB_DRIVER=firestore` once network environment is verified.
3. **ABDM Milestone 2 / 3**: Expand FHIR health information provider (HIP) and health information user (HIU) interoperability.
4. **Offline Mobile PWA**: ServiceWorker caching for zero-connectivity rural clinics.

---

## Security & License

- **Security**: Designed under the Digital Personal Data Protection (DPDP) Act 2023. Real credentials and private keys are excluded from git.
- **License**: Private Hackathon Submission — All Rights Reserved.
