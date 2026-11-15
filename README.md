# MediVerse AI — Healthcare Access & Hospital-Connectivity Platform

> **Secure, Scalable, Multilingual AI-Powered Healthcare Highway for India**

MediVerse AI connects independent hospitals, verified doctors, and citizens (farmers, rural residents, urban patients, elderly individuals) across India. It is designed from the ground up for low-cost mobile devices, intermittent connectivity, and strict clinical privacy.

---

## Repository Structure

```
mediverse-ai/
├── database/                    # PostgreSQL Schema v0.3 & Vitest Automated Test Suite
│   ├── migrations/              # Production SQL migrations (0001 - 0007)
│   ├── src/test-db.ts           # In-memory PostgreSQL testing harness
│   └── tests/schema.test.ts     # 20 Automated Security & Invariant Tests
│
├── backend/                     # Node.js + Express + TypeScript Modular Monolith
│   ├── src/
│   │   ├── config/              # Environment configurations
│   │   ├── database/            # Pool & Transaction runner with RLS context
│   │   ├── middleware/          # Session auth, role guards, error handler
│   │   ├── modules/auth/        # Phone + Hashed OTP & Session APIs
│   │   ├── app.ts               # Express configuration
│   │   └── index.ts             # Server entrypoint
│   └── tests/                   # Auth & Session test suite
│
├── frontend/                    # React 18 + Vite + TypeScript + Tailwind CSS PWA
│   ├── src/
│   │   ├── components/ui/       # Accessible UI library (Button, Card, Badge, Modal, Alert)
│   │   ├── context/             # AuthContext & LanguageContext (English, Telugu, Hindi)
│   │   ├── portals/
│   │   │   ├── patient/         # Hospital Finder, Doctor Directory, Live Queue, Records Vault
│   │   │   ├── doctor/          # Clinical Dashboard, Live OPD Queue caller
│   │   │   ├── hospital/        # Bed Manager, Walk-in Token Dispenser, Leave Approvals
│   │   │   └── admin/           # Accreditation & Medical Council Verification Console
│   │   ├── App.tsx              # Universal 4-portal router
│   │   └── main.tsx             # Entrypoint mounting QueryClient & Providers
│   └── dist/                    # Ultra-lean production bundle (<99 kB gzipped)
│
├── docs/                        # Architecture specs & verification test reports
│   ├── ARCHITECTURE.md          # Complete system architecture and Mermaid diagrams
│   └── DATABASE_TEST_REPORT.md  # Formal verification report for all 20 schema tests
│
└── reference/old-prototype/     # Safely preserved legacy prototype files
```

---

## 4 Main Portals

1. **Patient Portal (`/patient`)**
   - **Hospital Finder**: Search verified hospitals by GPS, village, city, PIN code with live ICU/General bed counts.
   - **Doctor Directory**: Search verified doctors by specialty, consultation fee, and hospital affiliation.
   - **Appointment Booking**: Atomic slot reservation with digital ticket generation.
   - **Live OPD Queue Radar**: Real-time token tracker with estimated wait time and voice announcement.
   - **Medical Records Vault**: Patient-controlled health records with doctor consent grant/revocation.
   - **AI Health Guide**: Trilingual clinical information assistant with single-use action proposal confirmation.
   - **Emergency SOS**: 1-touch GPS location broadcast to nearby accredited trauma hospitals.

2. **Doctor Portal (`/doctor`)**
   - View daily OPD schedule and appointment roster.
   - Live queue caller: Call next patient, mark in-consultation, complete consultation.
   - Patient record consent checker.
   - Leave requests with automatic patient rescheduling safeguard.

3. **Hospital Management Portal (`/hospital`)**
   - General and ICU bed occupancy monitoring.
   - Walk-in token generator and dispenser.
   - Doctor schedule change approval workflow (flags affected bookings as `NEEDS_RESCHEDULING`).

4. **Platform Administration Console (`/admin`)**
   - Hospital clinical accreditation verification.
   - Doctor Medical Council (MCI / SMC) credential verification.
   - Cryptographic audit trail inspector.

---

## Running the Automated Test Suites

### 1. Database Schema v0.3 Test Suite (20 Tests)
```bash
cd database
npm test
```
*Guarantees verified: OTP expiration & reuse limits, session revocation, transaction isolation, leave approval safeguards, atomic concurrent booking, hospital tenant isolation, queue token uniqueness, consent lifecycle, audit trail immutability, AI confirmation separation, and notification outbox retries.*

### 2. Backend Auth & Session Test Suite
```bash
cd backend
npm test
```

### 3. Frontend Production Build
```bash
cd frontend
npm run build
```

---

## Running the Development Servers

### Start Backend Server (Port 4000)
```bash
cd backend
npm run dev
```

### Start Frontend Dev Server (Port 5173)
```bash
cd frontend
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) to explore the 4-portal platform.
