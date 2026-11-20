# MEDIVERSE AI — DATABASE SCHEMA & EVOLUTION REPORT

**Storage File:** `db.json`  
**Datastore Engine:** Atomic Flush File-Backed JSON Engine  
**Schema Version:** 3.1.0  
**Purged Entities:** Medicine Reminders (`reminders` - 100% removed)  
**Date:** November 18, 2026

---

## 1. Schema Overview

The MediVerse AI datastore comprises 26 synchronized collections that model multi-hospital facilities, medical staff, outpatient queues, laboratory workflows, patient electronic health records, and administrative governance.

| Collection Name | Records Count | Purpose | Foreign Key Relationships |
| :--- | :--- | :--- | :--- |
| `profile` | 1 | Logged-in primary patient demographic & insurance profile | Independent |
| `family` | 4 | Dependent family member health records | Linked to `profile.id` |
| `hospitals` | 3 | Healthcare facilities with GPS, beds, and contact details | Primary parent |
| `doctors` | 4 | Credentialed physicians with specialties and ratings | `hospitalId` -> `hospitals.id` |
| `departments` | 7 | Clinical specialties per hospital | `hospitalId` -> `hospitals.id` |
| `staffMembers` | 6 | Nurses, lab techs, pathologists, administrators | `hospitalId` -> `hospitals.id` |
| `doctorSchedules` | 7 | OPD consultation slots by doctor and weekday | `doctorId` -> `doctors.id` |
| `scheduleChangeRequests`| 3 | Shift swap and leave requests | `doctorId` -> `doctors.id` |
| `appointments` | 7 | Confirmed and upcoming patient consultations | `doctorId`, `hospitalId`, `patientId` |
| `medicines` | 16 | Comprehensive pharmacy marketplace inventory | Independent |
| `medicalRecords` | 9 | Longitudinal EHR vault (Rx, Lab, Discharge) | `patientId`, `hospitalId` |
| `bills` | 5 | Invoices with payment gateway status | `patientId`, `hospitalId` |
| `discoveries` | 5 | Healthcare innovations and research articles | Independent |
| `diseases` | 4 | Disease information guides | Independent |
| `orders` | 3 | Pharmacy delivery orders with tracking | `patientId`, `medicines.id` |
| `labOrders` | 6 | Diagnostic testing requests | `patientId`, `doctorId`, `hospitalName` |
| `labUploads` | 3 | Clinical PDF uploads staged for pathologist sign-off | `orderId` -> `labOrders.id` |
| `walkInTokens` | 6 | OPD outpatient queue tokens | `hospitalId`, `doctorId` |
| `doctorQueues` | 3 | Live doctor cabin queues (In-Cabin, Waiting) | Keyed by `doctorId` |
| `hospitalAmbulances` | 4 | Real-time GPS-tracked emergency fleet | `hospitalId` -> `hospitals.id` |
| `hospitalVerifications` | 4 | Accreditation dossiers for hospital onboarding | Linked to `hospitals.id` |
| `doctorVerifications` | 4 | Medical council credentials for doctor onboarding | Linked to `doctors.id` |
| `users` | 6 | Multi-portal authentication and RBAC roles | Independent |
| `centralIntegrations` | 10 | Real-time status for external medical gateways | Independent |
| `auditLogs` | 12 | Immutable audit trail for compliance | Records actor, IP, timestamp |
| `sosAlerts` | 2 | Emergency SOS dispatch records | `patientId`, `hospitalId` |

---

## 2. Collections Added During Repair Phase

### 2.1 `departments`
```json
{
  "id": "dept_1",
  "hospitalId": "hosp_1",
  "name": "Cardiology & Cardiothoracic Surgery",
  "headDoctor": "Dr. Sandeep Mehta",
  "floor": "Tower A, 3rd Floor",
  "totalBeds": 45,
  "active": true
}
```

### 2.2 `staffMembers`
```json
{
  "id": "stf_2",
  "hospitalId": "hosp_1",
  "name": "Priya Sundaram",
  "email": "priya.s@apollohealth.org",
  "phone": "+91 98402 11223",
  "role": "LAB_TECHNICIAN",
  "department": "Diagnostic Pathology & Laboratory",
  "active": true,
  "permissions": ["VIEW_LAB_ORDERS", "COLLECT_SPECIMEN", "UPLOAD_CLINICAL_REPORT"]
}
```

### 2.3 `labUploads`
```json
{
  "id": "upl_1731908512000",
  "orderId": "lab_4837",
  "orderNumber": "LAB-2026-1647",
  "patientId": "MV-99201",
  "patientName": "Rahul Verma",
  "testName": "Complete Blood Count (CBC)",
  "hospitalId": "hosp_1",
  "fileName": "clinical_cbc_report.pdf",
  "fileSize": "412 KB",
  "fileHash": "sha256-k92m10v8z9q2...",
  "technicianId": "stf_2",
  "technicianName": "Priya Sundaram (Technician)",
  "uploadedAt": "2026-11-18T05:35:12.000Z",
  "supervisorId": "stf_3",
  "supervisorName": "Dr. Meenakshi Sundaram (Chief Pathologist)",
  "approvalStatus": "APPROVED",
  "reviewedAt": "2026-11-18T05:36:39.000Z",
  "digitalSignature": "SIG-NABL-1731908599-CRYPT-VERIFIED",
  "notes": "Verified against analyzer controls. Digital signature attached."
}
```

### 2.4 `centralIntegrations`
Contains real-time metadata, latency benchmarks, and connectivity indicators for 10 core healthcare adapters:
1. `int_osm`: OpenStreetMap / GPS Hospital Routing
2. `int_s3`: Encrypted HIPAA Cloud Storage (Vault)
3. `int_sms`: Indian SMS & OTP Gateway (TRAI DLT)
4. `int_pay`: Instant Payment Gateway (UPI / Cards)
5. `int_ai`: Medical Triage & OCR Engine
6. `int_fhir`: FHIR R4 Diagnostic Laboratory Server
7. `int_hl7`: HL7 v2.5.1 ORU^R01 LIS Listener
8. `int_abdm`: ABDM / ABHA Ayushman Bharat Ecosystem
9. `int_pacs`: DICOM PACS Medical Imaging Server
10. `int_janaushadhi`: Jan Aushadhi PMBJP Salt Catalog

---

## 3. Medicine Reminders Removal Audit

A systematic search for all reminder-related terms (`reminder`, `reminders`, `dosage_schedule`, `pill_reminder`) was conducted across `db.json`:
- **Result:** `Has reminders key: false`
- **Result:** `Occurrences of reminder in db.json: 0`
- **Verification:** The patient dashboard grid now balances vitals, appointments, and recent health records without rendering dead reminder cards.

---

## 4. Transaction Safety and Persistence

The backend implements safe file persistence:
- Writes to `db.json` are performed synchronously upon mutating state operations.
- Periodic 7-second debounce timers flush dirty memory states.
- Server-Sent Events broadcast mutation updates to all connected browser clients.
