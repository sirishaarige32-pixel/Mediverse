# MEDIVERSE AI — PORTAL ACTIVATION & STREAMLINED DIRECTORIES REPORT

**Application URL:** `http://localhost:3000`  
**Execution Environment:** Express.js + Vanilla JS Prototype  
**Date Updated:** November 18, 2026

---

## 1. High-Level Portal Directory Matrix

In accordance with product optimization directives:
1. **Bills & Payments** was completely removed from the Patient Portal (nav, dashboard, and screens).
2. The remaining 4 institutional roles were streamlined from 48 cluttered directories down to **15 focused, high-impact core directories** (a 69% reduction in sidebar clutter) while maintaining 100% of underlying clinical and administrative capabilities.

| Portal | Role Type | Directory Count | Core Navigation Directories | Backend API Status |
| :--- | :--- | :--- | :--- | :--- |
| **Patient Portal** | Patient / Dependent | 7 Modules | Home Dashboard, Hospital Finder, Pharmacy Marketplace, Medical Records, Book Lab Tests, Discovery Center, Disease Wiki *(Bills & Payments removed)* | Live (`/api/profile`, `/api/medical-records`, etc.) |
| **Doctor Portal** | Consulting Physician | **4 Directories** *(down from 12)* | 1. Overview & Profile<br>2. OPD Queue & Rx Pad<br>3. Schedule & Appointments<br>4. Patient Records & Labs | Live (`/api/doctors/:id/...`, `/api/doctor-portal/...`) |
| **Hospital Management Portal** | Hospital Admin / Medical Supdt | **4 Directories** *(down from 14)* | 1. Overview & Profile<br>2. Departments & Doctors<br>3. Walk-in Desk & Queue<br>4. Appointments & Diagnostics | Live (`/api/hospitals/:id/...`) |
| **Laboratory Management Portal** | Technician / Chief Pathologist | **3 Directories** *(down from 10)* | 1. Laboratory Dashboard<br>2. Orders & Phlebotomy<br>3. Reports & Approvals | Live (`/api/laboratory/...`) |
| **Platform Admin Portal** | Super Admin / Governance Officer | **4 Directories** *(down from 12)* | 1. Overview & Analytics<br>2. Institutional Verifications<br>3. Hospital Network & Users<br>4. Integrations & Security | Live (`/api/admin/...`) |

---

## 2. Patient Portal (Bills & Payments Removed)

The Patient Portal navigation and screens have been updated:
- **Removed**: Bills & Payments sidebar button (`#nav-payments`).
- **Removed**: Bills & Payments card on the main dashboard (`#dashboard-screen`).
- **Removed**: `#payments-screen` container.
- **Retained Core Modules (7)**:
  1. **Home Dashboard**: Quick vitals, recent consultations, lab booking shortcut, and health news.
  2. **Hospital Finder**: Real-time GPS location-based hospital availability and bed counts.
  3. **Pharmacy Marketplace**: Medicine search, Jan Aushadhi generic alternatives, discounts, and comparison platform.
  4. **Medical Records**: Longitudinal encrypted EHR document vault.
  5. **Book Lab Tests**: Diagnostic home collection and hospital test booking.
  6. **Discovery Center**: Verified clinical breakthroughs and health articles.
  7. **Disease Wiki**: Comprehensive disease information and preventive guidelines.

---

## 3. Doctor Clinical Portal (Streamlined to 4 Directories)

1. **Overview & Profile (`overview`)**:
   - Outpatient consultation metrics: Appointments Today, Waiting Queue, Completed Visits, Pending Lab Results.
   - Doctor Credentials & Profile details: MCI/NMC Registration, Super-specialty qualifications, Consultation fee, OPD shift hours.
   - Hospital Affiliations: Multi-facility admitting and consulting privileges.
   - Urgent clinical notifications and critical value alerts.
2. **OPD Queue & Rx Pad (`queue`)**:
   - Interactive OPD Cabin Controller: **Call Next**, **Complete**, **Mark Delayed**.
   - Current In-Cabin Patient details & live vitals.
   - Waiting Room Queue Table.
   - Integrated Clinical Rx Pad: Vitals capture, ICD-10 diagnosis, drug dosage/frequency picker, laboratory investigation selector (auto-dispatches to Lab Portal), lifestyle advice, and **Sign & Issue Digital Rx** action.
3. **Schedule & Appointments (`schedule`)**:
   - Weekly OPD Consultation roster by weekday, shift hours, and cabin number.
   - Outpatient Appointments calendar with patient contact information.
   - Schedule Change / Swap Requests form (`POST /api/doctors/:id/schedule-requests`).
4. **Patient Records & Labs (`records`)**:
   - Longitudinal Electronic Health Records (EHR) viewer.
   - Laboratory Test Orders status tracker for all diagnostic investigations ordered by this physician.

---

## 4. Hospital Management Portal (Streamlined to 4 Directories)

1. **Overview & Profile (`overview`)**:
   - Real-time Hospital KPIs: Total Appointments, Active OPD Tokens, Bed Occupancy %, Pending Lab Orders.
   - Resource meters: General Beds, ICU Units, Emergency OT availability.
   - Hospital Profile details: Name, Registration Number, NABH / JCI Accreditation, Emergency contact, Address.
   - Throughput & Bed Occupancy Analytics charts.
2. **Departments & Doctors (`departments`)**:
   - Clinical Specialties Directory: Cardiology, Neurology, Orthopedics, Pediatrics, Emergency, Radiology with bed quotas and HODs.
   - Medical Staff Roster: Accredited doctors with qualifications, OPD hours, and on-boarding forms.
   - Clinical Support Staff Roster: Nurses, lab technicians, and administrative officers.
3. **Walk-in Desk & Queue (`walkin`)**:
   - Outpatient Walk-in Registration Desk: Generates sequential OPD tokens (`OPD-APO-*`) with triage priority levels (Normal, Priority, Emergency).
   - Real-time Live Waiting Room Display Board with audio/visual calling cues.
4. **Appointments & Diagnostics (`appointments`)**:
   - Scheduled Outpatient Appointments list with status filters.
   - Hospital Diagnostic Laboratory Orders and Medical Reports archive.
   - Connected Laboratory LIS Middleware interface status.

---

## 5. Laboratory Management Portal (Streamlined to 3 Directories)

1. **Laboratory Dashboard (`dashboard`)**:
   - Role Switcher Banner: Active role indicator (**Lab Technician** vs **Lab Supervisor**) with instant toggle.
   - Testing KPIs: Samples Scheduled, Testing In-Progress, Awaiting Pathologist Signature, Finalized & Released.
   - Laboratory Staff Roster: NABL pathologists and certified medical lab technicians.
   - LIS Middleware Connections & Live Test Ping tool (FHIR R4 / HL7).
2. **Orders & Phlebotomy (`orders`)**:
   - Diagnostic Test Orders backlog across all hospital departments.
   - Phlebotomy Sample Collection Station: Specimen barcoding and one-click "Collect Sample" action.
3. **Reports & Approvals (`upload`)**:
   - Manual Clinical PDF Report Upload Desk (Technician): Drag-and-drop dropzone, `.pdf` format check, 15 MB limit, SHA-256 hash, and technician notes.
   - Pending Pathologist Approval Queue (Supervisor): Dual-check verification with **Approve & Digitally Sign** (`SIG-NABL-*-CRYPT-VERIFIED`) or **Reject with Notes**.
   - Finalized Reports & Vault Archive: Cryptographically signed reports released directly into the patient's EHR vault.

---

## 6. Platform Admin Portal (Streamlined to 4 Directories)

1. **Overview & Analytics (`overview`)**:
   - Platform-wide governance metrics: Registered Hospitals, Verified Hospitals, Doctors, Integrations, Total Users.
   - Macro Healthcare Analytics and platform growth curves.
   - Platform Master Configuration rules.
2. **Institutional Verifications (`hosp-verify`)**:
   - Hospital Accreditation Verification queue: Inspect license, NABH certificate, Approve (verified badge) or Reject with remarks.
   - Doctor Medical Council Verifications queue: Inspect registration, qualification, Approve or Reject.
3. **Hospital Network & Users (`network`)**:
   - Connected Hospital Network directory with geographic distribution and bed capacities.
   - Multi-tenant User Management directory with RBAC roles and privilege toggles.
4. **Integrations & Security (`integration-mon`)**:
   - 10 Central Healthcare Integrations directory (LIS, FHIR, ABDM, SMS, Payment, AI) with Live Ping latency tests.
   - System Security Telemetry: AES-256-GCM encryption, TLS 1.3 compliance, ABDM M1/M2/M3 status.
   - Immutable Platform Audit Logs table recording actor, IP, timestamp, and action.
