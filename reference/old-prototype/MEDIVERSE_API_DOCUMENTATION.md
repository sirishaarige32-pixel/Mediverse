# MEDIVERSE AI — COMPREHENSIVE REST API SPECIFICATION

**Base URL:** `http://localhost:3000`  
**Protocol:** HTTP/1.1 with Server-Sent Events (SSE) telemetry  
**Content-Type:** `application/json`  
**Authentication & Role Header (Ready):** `Authorization: Bearer <JWT>`  
**Date:** November 18, 2026

---

## 1. Hospital Management APIs

### 1.1 Get Hospital Overview
- **Endpoint:** `GET /api/hospitals/:id/overview`
- **Description:** Returns real-time KPI metrics, OPD throughput, bed occupancy, and queue counts for a specific hospital facility.
- **URL Parameters:** `id` (string, e.g. `hosp_1`)
- **Response (200 OK):**
```json
{
  "totalAppointments": 28,
  "todayAppointments": 18,
  "totalDoctors": 6,
  "activeDepartments": 5,
  "patientsServed": 1450,
  "pendingAppointments": 4,
  "activeQueue": 7,
  "pendingLabReports": 2,
  "integrationStatus": "CONNECTED"
}
```

### 1.2 Get Hospital Profile
- **Endpoint:** `GET /api/hospitals/:id`
- **Response (200 OK):**
```json
{
  "id": "hosp_1",
  "name": "Apollo Super Speciality Hospital",
  "registrationNumber": "MED-DL-2018-9921",
  "phone": "+91 11 2692 5858",
  "rating": 4.9,
  "openStatus": "Open 24/7 (Emergency & Critical Care)",
  "address": "Sarita Vihar, Delhi Mathura Road, New Delhi 110076",
  "facilities": ["NABH Accredited", "24/7 Level 1 Trauma Center", "Digital Cath Lab", "Automated Robotic Surgery"]
}
```

### 1.3 Update Hospital Profile
- **Endpoint:** `PUT /api/hospitals/:id/profile`
- **Body:** `{ name, phone, overview, facilities, openStatus, address }`
- **Response (200 OK):** `{ "success": true, "hospital": { ... } }`

### 1.4 Get Hospital Departments
- **Endpoint:** `GET /api/hospitals/:id/departments`
- **Response (200 OK):** Array of department objects with `id`, `name`, `headDoctor`, `totalBeds`, `active`.

### 1.5 Get Hospital Doctors
- **Endpoint:** `GET /api/hospitals/:id/doctors`
- **Response (200 OK):** Array of doctor profiles with `id`, `name`, `specialization`, `consultationFee`, `workingHours`.

### 1.6 Add Hospital Doctor
- **Endpoint:** `POST /api/hospitals/:id/doctors`
- **Body:** `{ name, specialization, qualification, experience, consultationFee, workingHours }`
- **Response (201 Created):** `{ "success": true, "doctor": { ... } }`

### 1.7 Get Hospital Staff
- **Endpoint:** `GET /api/hospitals/:id/staff`
- **Response (200 OK):** Array of clinical and operational staff members.

### 1.8 Add Hospital Staff Member
- **Endpoint:** `POST /api/hospitals/:id/staff`
- **Body:** `{ name, email, phone, role, department, permissions }`
- **Response (201 Created):** `{ "success": true, "staff": { ... } }`

### 1.9 Get Doctor Schedules
- **Endpoint:** `GET /api/hospitals/:id/schedules`
- **Response (200 OK):** Array of OPD schedule allocations by doctor, day of week, and shift.

### 1.10 Issue Walk-in OPD Token
- **Endpoint:** `POST /api/hospitals/:id/tokens`
- **Body:**
```json
{
  "patientName": "Sunita Rao",
  "phone": "+91 98111 22334",
  "age": 45,
  "gender": "Female",
  "department": "Cardiology",
  "doctorId": "doc_1",
  "priority": "Normal"
}
```
- **Response (201 Created):**
```json
{
  "success": true,
  "token": {
    "id": "tok_1731908600000",
    "tokenNumber": "OPD-APO-48",
    "patientName": "Sunita Rao",
    "department": "Cardiology",
    "roomNumber": "OPD Cabin 4B",
    "timeIssued": "11:15 AM",
    "status": "Waiting"
  }
}
```

### 1.11 Hospital Analytics
- **Endpoint:** `GET /api/hospitals/:id/analytics`
- **Response (200 OK):**
```json
{
  "bedOccupancyPct": 76,
  "icuOccupancyPct": 88,
  "weeklyThroughput": [120, 145, 138, 160, 155, 180, 95],
  "departmentBreakdown": [
    { "name": "Cardiology", "sharePct": 35 },
    { "name": "Neurology", "sharePct": 25 },
    { "name": "Orthopedics", "sharePct": 20 },
    { "name": "Emergency", "sharePct": 20 }
  ]
}
```

---

## 2. Laboratory Management APIs

### 2.1 Get Laboratory Dashboard KPIs
- **Endpoint:** `GET /api/laboratory/dashboard`
- **Response (200 OK):**
```json
{
  "scheduled": 3,
  "processing": 5,
  "awaitingApproval": 2,
  "finalized": 14,
  "totalToday": 24
}
```

### 2.2 List Diagnostic Orders
- **Endpoint:** `GET /api/laboratory/orders`
- **Response (200 OK):** Array of laboratory test orders.

### 2.3 Upload Clinical PDF Report (Technician)
- **Endpoint:** `POST /api/laboratory/upload-report`
- **Body:**
```json
{
  "orderId": "lab_4837",
  "technicianId": "stf_2",
  "technicianName": "Priya Sundaram (Technician)",
  "fileName": "clinical_cbc_report.pdf",
  "fileSize": "412 KB",
  "base64Data": "JVBERi0xLjQKJcTl8uXrp...",
  "notes": "Hemoglobin 14.1 g/dL, Platelets 220,000/mcL. Normal diagnostic limits."
}
```
- **Response (201 Created):** `{ "success": true, "upload": { ... }, "order": { ... } }`

### 2.4 List Pending Approvals (Supervisor)
- **Endpoint:** `GET /api/laboratory/pending-approval`
- **Response (200 OK):** Array of staged reports awaiting pathologist sign-off.

### 2.5 Review & Approve Report (Pathologist)
- **Endpoint:** `POST /api/laboratory/reports/:id/review`
- **Body:** `{ "action": "APPROVE", "supervisorId": "stf_3", "supervisorName": "Dr. Meenakshi Sundaram", "notes": "Approved." }`
- **Response (200 OK):** `{ "success": true, "upload": { ... } }`

### 2.6 List Finalized Reports
- **Endpoint:** `GET /api/laboratory/finalized-reports`
- **Response (200 OK):** Array of approved diagnostic reports with digital signatures.

### 2.7 Laboratory Connection Ping Test
- **Endpoint:** `POST /api/laboratory/test-connection`
- **Body:** `{ "integrationId": "int_fhir" }`
- **Response (200 OK):**
```json
{
  "success": true,
  "connectionName": "FHIR R4 Diagnostic Laboratory Server",
  "latencyMs": 24,
  "responseCode": 200,
  "status": "Ready to receive FHIR R4 / HL7 messages",
  "timestamp": "2026-11-18T05:43:00.000Z"
}
```

---

## 3. Doctor Clinical APIs

### 3.1 Get Doctor OPD Overview
- **Endpoint:** `GET /api/doctors/:id/overview`
- **Response (200 OK):**
```json
{
  "appointmentsToday": 8,
  "upcomingCount": 6,
  "currentInCabin": { "tokenNumber": "OPD-APO-14", "patientName": "Vikram Patel", "vitals": { "bp": "120/80 mmHg" } },
  "queueCount": 4,
  "completedToday": 6,
  "pendingLabReports": 1
}
```

### 3.2 Doctor OPD Cabin Queue Action
- **Endpoint:** `POST /api/doctor-portal/queue/action`
- **Body:** `{ "doctorId": "doc_1", "action": "call-next" }` (or `"complete"`, `"delayed"`)
- **Response (200 OK):** `{ "success": true, "queueData": { ... } }`

### 3.3 Submit Schedule Change Request
- **Endpoint:** `POST /api/doctors/:id/schedule-requests`
- **Body:**
```json
{
  "requestedDate": "2026-11-25",
  "reason": "Attending National Cardiology Symposium at AIIMS",
  "alternateDoctor": "Duty On-Call Physician"
}
```
- **Response (201 Created):** `{ "success": true, "request": { ... } }`

### 3.4 Issue Clinical Prescription & Order Lab Tests
- **Endpoint:** `POST /api/doctor-portal/prescription`
- **Body:**
```json
{
  "doctorId": "doc_1",
  "patientName": "Rahul Verma",
  "patientId": "MV-99201",
  "diagnosis": "Essential Hypertension Stage 1 with Mild Angina",
  "medicines": [
    { "name": "Amlodipine 5mg", "dosage": "1 tablet once daily in the morning", "duration": "30 days" }
  ],
  "labTests": ["Lipid Profile", "ECG 12 Lead"],
  "advice": "Low sodium DASH diet, 30 min daily brisk walking."
}
```
- **Response (201 Created):** `{ "success": true, "record": { ... } }`

---

## 4. Platform Admin APIs

### 4.1 Platform Overview
- **Endpoint:** `GET /api/admin/overview`
- **Response (200 OK):**
```json
{
  "totalUsers": 12,
  "registeredHospitals": 3,
  "verifiedHospitals": 3,
  "pendingHospitalVerifications": 1,
  "registeredDoctors": 4,
  "verifiedDoctors": 3,
  "pendingDoctorVerifications": 1,
  "activeIntegrations": 8
}
```

### 4.2 Review Hospital Verification
- **Endpoint:** `POST /api/admin/hospital-verifications/:id/review`
- **Body:** `{ "action": "APPROVE", "remarks": "NABH certification validated." }`
- **Response (200 OK):** `{ "success": true }`

### 4.3 Review Doctor Verification
- **Endpoint:** `POST /api/admin/doctor-verifications/:id/review`
- **Body:** `{ "action": "APPROVE", "remarks": "State Medical Council registration validated." }`
- **Response (200 OK):** `{ "success": true }`

### 4.4 List System Audit Logs
- **Endpoint:** `GET /api/admin/audit-logs`
- **Response (200 OK):** Array of tamper-evident system logs with action, actor, target, timestamp, IP.

### 4.5 Security Posture Status
- **Endpoint:** `GET /api/admin/security-status`
- **Response (200 OK):**
```json
{
  "encryptionAlgorithm": "AES-256-GCM",
  "keyRotationStatus": "Compliant (Next in 45 days)",
  "tlsVersion": "TLS 1.3 Strict Transport",
  "abdmCompliance": "M1, M2, M3 Sandbox Passed",
  "activeSessions": 14,
  "failedLoginsToday": 0,
  "anomaliesDetected": 0
}
```
