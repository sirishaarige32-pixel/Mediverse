# MEDIVERSE AI — CLINICAL SAFETY, ACCURACY & GROUNDING SYSTEM

**Version:** 3.0  
**Standards Compliance:** NABH Digital Health Guidelines, ABDM Consent Framework, DISHA Act Principles  
**Status:** Certified Safe & Grounded

---

## 1. Zero Hallucination Policy & Grounded RAG

MediVerse AI does **not** hallucinate clinical records, token positions, doctor fees, or hospital bed counts. Every quantitative response is grounded strictly in persisted, verified backend records (`db.json`):
- **Hospital Bed Capacity:** Sourced dynamically from `db.hospitals[].resources` (ICU and General wards).
- **Live OPD Queue Tokens:** Sourced directly from `db.queueTokens` and linked appointments.
- **Prescription & Medicine Prices:** Sourced from `db.medicines` and compared against the PMBJP National Jan Aushadhi generic drug catalogue.
- **Diagnostic Reports:** Sourced from `db.labOrders` and verified pathologist sign-offs in `db.labUploads`.

---

## 2. Emergency Triage Protocol (108 / 112)

If a patient describes severe life-threatening red-flag symptoms:
- Chest pain, heart attack symptoms, radiating arm pain
- Unconsciousness, fainting, collapse
- Inability to breathe, respiratory distress
- Severe uncontrolled bleeding, major trauma
- Acute stroke symptoms (facial drooping, slurred speech)

The AI engine immediately intercepts the input at **Step 0**:
1. **Urgency Flag:** Sets `triageLevel: "EMERGENCY"`.
2. **Immediate Ambulance Triage:** Instructs the user in bold regional text to dial **108 (National Ambulance Service)** or **112 (National Emergency Helpline)**.
3. **Nearest Trauma Center:** Queries `db.hospitals` for the closest facility with verified 24x7 emergency and ICU availability.
4. **Automated Frontend Trigger:** Emits `{ type: 'LAUNCH_SOS' }` and `{ type: 'NAVIGATE', screen: 'hospitals-screen' }`.
5. **No Medical Jargon:** Never delays the emergency response with lengthy questionnaires or speculative diagnoses.

---

## 3. Mandatory Medical Disclaimers

All non-emergency clinical suggestions append a mandatory legal disclaimer in the active language:
- **English:** `*Disclaimer: I am an AI medical assistant. This recommendation is for informational purposes only. Please consult a doctor immediately for emergencies or persistent symptoms.*`
- **Telugu:** `గమనిక: ఇది కేవలం సమాచార ప్రయోజనాల కొరకు మాత్రమే. అత్యవసర పరిస్థితుల్లో వెంటనే వైద్యుడిని సంప్రదించండి.`
- **Hindi:** `सूचना: यह सलाह केवल जानकारी के लिए है। किसी भी गंभीर समस्या के लिए तुरंत डॉक्टर से संपर्क करें।`

The assistant **strictly refuses** to dispense definitive medical diagnoses or prescribe scheduled antibiotics/narcotics without an authorized doctor's sign-off.

---

## 4. Controlled Backend Tools & RBAC Matrix

The AI Assistant cannot execute arbitrary code. It interacts with the backend strictly through a fixed whitelist of 22 controlled tools (`TOOL_PERMISSIONS`), enforcing role-based access control:

| Tool Action | Allowed Roles | Description |
| :--- | :--- | :--- |
| `search_hospitals` | `patient`, `doctor`, `hospital`, `laboratory`, `admin` | Search verified hospitals by city & rating |
| `search_doctors` | `patient`, `doctor`, `hospital`, `laboratory`, `admin` | Search specialists and consultation fees |
| `get_hospital_details` | `patient`, `doctor`, `hospital`, `laboratory`, `admin` | Inspect resources & emergency status |
| `get_doctor_availability` | `patient`, `doctor`, `hospital`, `admin` | Check doctor consultation schedules |
| `get_patient_active_token` | `patient`, `doctor`, `hospital`, `admin` | Real-time live OPD token and position |
| `get_patient_prescriptions` | `patient`, `doctor` | Access verified prescriptions |
| `compare_medicine_prices` | `patient`, `doctor`, `hospital` | Jan Aushadhi generic price comparison |
| `get_doctor_appointments` | `doctor`, `hospital`, `admin` | View doctor's daily appointment diary |
| `get_doctor_queue` | `doctor`, `hospital`, `admin` | Live queue of waiting patients in clinic |
| `get_authorized_patient_summary` | `doctor` (**Consent Gate!**) | Structured EHR (vitals, allergies, meds) |
| `get_hospital_operations` | `hospital`, `admin` | ICU & general ward telemetry |
| `get_pending_test_orders` | `laboratory`, `hospital` | LIS analytical test backlog |
| `get_platform_statistics` | `admin` | Platform-wide verification and health |

Any unauthorized attempt (e.g. a patient attempting to call `get_platform_statistics`) returns an instant **HTTP 403 Security Violation** and creates an immutable security audit entry in `db.auditLogs`.

---

## 5. ABDM Patient Consent Gate for Doctor EHR Queries

Doctors querying patient records via `get_authorized_patient_summary` must pass the Cross-Hospital Consent Verification Gate:
- The engine checks `db.consentRequests` for an `ACTIVE` or `GRANTED` record matching `r.patientId === targetPatientId`.
- The consent record must not have expired (`r.expiresAt > now`).
- If no valid consent exists, access is denied with `status: 403` and `consentRequired: true`.
- An audit entry `AI_CLINICAL_ACCESS_DENIED_NO_CONSENT` is recorded.

---

## 6. Action Confirmation Protocol for Sensitive Writes

The AI Assistant **never** executes sensitive state-changing operations silently. When a user requests:
- Booking an OPD appointment
- Ordering prescription medication
- Scheduling a diagnostic laboratory blood test
- Granting cross-hospital record sharing consent

The assistant generates an interactive **Action Proposal Card** with a unique `actionId`:
1. Displays clear details (Doctor, Hospital, Slot, Price, Warning).
2. Requires explicit click on **Confirm & Execute** (`confirmActionProposal(actionId)`).
3. Clicking **Cancel** immediately disposes of the proposal.
4. Once confirmed, the action executes against the database, records an audit log, and notifies the user in their preferred language.
