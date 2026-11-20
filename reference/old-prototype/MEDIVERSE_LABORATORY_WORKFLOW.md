# MEDIVERSE AI — LABORATORY INTEGRATION & WORKFLOW ARCHITECTURE

**System:** Diagnostic Pathology & Laboratory Information System (LIS) Module  
**Version:** 2.4.0 (Dual-Mode: Manual Clinical Upload + Integration-Ready Middleware)  
**Date:** November 18, 2026

---

## 1. Diagnostic Lifecycle Architecture

The MediVerse AI Laboratory Integration Module is designed with a strict clinical chain of custody. It bridges doctor clinical orders, laboratory technicians, pathologist verification, patient medical records, and external diagnostic analyzers.

```mermaid
sequenceDiagram
    autonumber
    actor Doctor as Doctor (OPD Rx)
    actor Patient as Patient
    actor Tech as Lab Technician
    actor Path as Chief Pathologist (Supervisor)
    participant Core as MediVerse Backend API
    participant Vault as Patient Medical Vault

    Doctor->>Core: Issue Prescription with Lab Tests (POST /doctor-portal/prescription)
    Core->>Core: Auto-generate Lab Orders (Status: Sample Collection Scheduled)
    Patient->>Tech: Arrives at Phlebotomy Desk
    Tech->>Core: Collect Specimen & Barcode (POST /orders/:id/collect)
    Note over Tech,Core: Status: Testing In Progress
    Tech->>Tech: Run Analyzer / Prepare Clinical PDF
    Tech->>Core: Upload PDF Report + Metadata (POST /laboratory/upload-report)
    Note over Tech,Core: Status: Awaiting Pathologist Signature
    Path->>Core: Review Report & Calibration (GET /laboratory/pending-approval)
    alt Approved
        Path->>Core: Approve & Digitally Sign (POST /reports/:id/review)
        Core->>Vault: Publish Report to Patient EHR & Records
        Core->>Doctor: Notify Critical Values / Release Diagnostic Report
        Note over Path,Core: Status: Finalized & Released
    else Rejected
        Path->>Core: Reject with Clinical Remarks (POST /reports/:id/review)
        Note over Path,Core: Status: Specimen Recollection / Re-test
    end
```

---

## 2. Laboratory Roles & Responsibilities

The module enforces strict dual-role clinical separation:

### 2.1 Lab Technician
- **Access Scope**: Limited to Order Intake, Specimen Collection, and Report Staging.
- **Key Capabilities**:
  - View all assigned diagnostic orders.
  - Record specimen collection (Sample Type, Barcode ID, Collection Timestamp).
  - Manual upload of finalized laboratory PDF reports.
  - Record technician remarks and analyzer instrument identifiers.
- **Restrictions**: Cannot approve, finalize, or digitally sign clinical reports. Reports remain quarantined until supervisor review.

### 2.2 Lab Supervisor / Chief Pathologist
- **Access Scope**: Administrative and Clinical Verification authority.
- **Key Capabilities**:
  - Access the quarantined **Pending Approval Queue**.
  - Compare reported numerical findings against standard reference ranges and quality control (QC) calibration curves.
  - Attach cryptographic digital signature (e.g. `SIG-NABL-1731908492-CRYPT-VERIFIED`).
  - Approve report for immediate dissemination to the patient's EHR and the ordering physician's portal.
  - Reject report with mandatory clinical rectification remarks if anomalies or specimen hemolysis are detected.

---

## 3. Manual Report Upload Specifications

The manual upload workflow is fully active and serves as the operational baseline prior to external LIS machine connectivity.

### 3.1 Input Validation Rules
- **File Format**: Restricted strictly to `.pdf` (Portable Document Format). Executables, images, and office documents are rejected with HTTP 400.
- **File Size**: Maximum allowed file size is 15 MB. Files above this threshold are blocked client-side.
- **Checksum Verification**: The backend generates a SHA-256 hash of the uploaded payload for tamper detection and audit trail logging.
- **Duplicate Prevention**: If an approved report already exists for the given `orderId`, subsequent uploads are blocked with HTTP 409 Conflict to protect medical record immutability.

### 3.2 Technician Upload API Contract

```http
POST /api/laboratory/upload-report
Content-Type: application/json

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

**Response (HTTP 201 Created):**
```json
{
  "success": true,
  "upload": {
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
    "technicianName": "Priya Sundaram (Technician)",
    "approvalStatus": "PENDING_APPROVAL",
    "uploadedAt": "2026-11-18T05:35:12.000Z"
  }
}
```

---

## 4. Pathologist Review & Digital Signing Contract

```http
POST /api/laboratory/reports/upl_1731908512000/review
Content-Type: application/json

{
  "action": "APPROVE",
  "supervisorId": "stf_3",
  "supervisorName": "Dr. Meenakshi Sundaram (Chief Pathologist)",
  "notes": "Verified against analyzer controls. Digital signature attached."
}
```

**Response (HTTP 200 OK):**
```json
{
  "success": true,
  "upload": {
    "id": "upl_1731908512000",
    "approvalStatus": "APPROVED",
    "supervisorName": "Dr. Meenakshi Sundaram (Chief Pathologist)",
    "digitalSignature": "SIG-NABL-1731908599-CRYPT-VERIFIED",
    "reviewedAt": "2026-11-18T05:36:39.000Z"
  }
}
```

When approved, the backend automatically performs the following actions:
1. Updates `labOrders.status` to `"Finalized & Released"`.
2. Inserts an immutable diagnostic document record into `medicalRecords` under the category `"Diagnostic Report"`.
3. Emits a real-time Server-Sent Event (`LAB_STATUS_CHANGE`) to notify connected doctor OPD terminals.
4. Records a cryptographically timestamped entry in the platform `auditLogs`.

---

## 5. Integration-Ready External LIS Adapters

The system provides stubbed, integration-ready adapters for seamless transition to automated analyzer interfaces:

1. **FHIR R4 DiagnosticReport Adapter**:
   - Schema compliant with HL7 FHIR Release 4 standard.
   - Endpoint: `/api/laboratory/connections` & `/api/laboratory/test-connection`.
   - Supports bi-directional sync with hospital LIS networks (Cerner, Epic, Sunquest).
2. **HL7 v2.5.1 MLLP Listener**:
   - Ready for TCP socket communication handling standard `ORU^R01` observation messages.
   - Parses Segment definitions: `MSH`, `PID`, `OBR`, `OBX`.
3. **ASTM E1394 Automated Hematology Analyzer Serial Interface**:
   - Ready for RS-232 / TCP direct machine interfacing (Beckman Coulter, Sysmex, Roche Cobas).
