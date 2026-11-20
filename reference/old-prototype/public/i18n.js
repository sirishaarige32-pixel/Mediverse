// ============================================================================
// MEDIVERSE AI — CENTRALIZED MULTILINGUAL TRANSLATION ENGINE (i18n)
// Comprehensive namespaced localization across Patient, Doctor, Hospital, Lab & Admin
// ============================================================================

(function (window) {
  const SUPPORTED_LANGUAGES = [
    { code: 'en', name: 'English', native: 'English', dir: 'ltr', voiceLang: 'en-IN' },
    { code: 'te', name: 'Telugu', native: 'తెలుగు', dir: 'ltr', voiceLang: 'te-IN' },
    { code: 'hi', name: 'Hindi', native: 'हिन्दी', dir: 'ltr', voiceLang: 'hi-IN' },
    { code: 'ur', name: 'Urdu', native: 'اردو', dir: 'rtl', voiceLang: 'ur-IN' },
    { code: 'ta', name: 'Tamil', native: 'தமிழ்', dir: 'ltr', voiceLang: 'ta-IN' },
    { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', dir: 'ltr', voiceLang: 'kn-IN' },
    { code: 'ml', name: 'Malayalam', native: 'മലയാളം', dir: 'ltr', voiceLang: 'ml-IN' },
    { code: 'mr', name: 'Marathi', native: 'मराठी', dir: 'ltr', voiceLang: 'mr-IN' },
    { code: 'bn', name: 'Bengali', native: 'বাংলা', dir: 'ltr', voiceLang: 'bn-IN' },
    { code: 'or', name: 'Odia', native: 'ଓଡ଼ిଆ', dir: 'ltr', voiceLang: 'or-IN' }
  ];

  let currentLang = localStorage.getItem('mediverse_lang') || 'en';
  let listeners = [];
  let isApplyingTranslations = false;
  const loggedMissingKeys = new Set();

  function formatFallback(keyPath) {
    if (!keyPath || typeof keyPath !== 'string') return '';
    const lastPart = keyPath.split('.').pop() || keyPath;
    return lastPart
      .replace(/_/g, ' ')
      .replace(/\b\w/g, char => char.toUpperCase());
  }

  // Embedded verified namespaces for en, te, hi
  const locales = {
  "en": {
    "common": {
      "brand": "MediVerse AI",
      "tagline": "Your Comprehensive Digital Health Ecosystem",
      "buttons": {
        "save": "Save",
        "cancel": "Cancel",
        "confirm": "Confirm & Execute",
        "close": "Close",
        "delete": "Delete",
        "edit": "Edit",
        "submit": "Submit",
        "search": "Search",
        "filter": "Filter",
        "download": "Download",
        "view": "View Details",
        "print": "Print Slip",
        "back": "Back",
        "next": "Next",
        "refresh": "Refresh Data",
        "book_now": "Book Now",
        "call_next": "Call Next Patient",
        "complete_visit": "Complete Consultation",
        "mark_delayed": "Mark Delayed",
        "sign_prescription": "Sign & Issue Prescription",
        "dispense_token": "Dispense Walk-in Token",
        "approve": "Approve & Sign",
        "reject": "Reject Report",
        "add_to_cart": "Add to Cart",
        "checkout": "Proceed to Checkout",
        "grant_consent": "Grant Consent",
        "revoke_consent": "Revoke Access"
      },
      "status": {
        "confirmed": "Confirmed",
        "pending": "Pending",
        "waiting": "Waiting in Queue",
        "in_consultation": "In Consultation",
        "in_progress": "In Progress",
        "completed": "Completed",
        "cancelled": "Cancelled",
        "delayed": "Delayed",
        "no_show": "No Show",
        "verified": "Verified",
        "unverified": "Unverified",
        "active": "Active",
        "inactive": "Inactive",
        "normal": "Normal Range",
        "borderline": "Borderline",
        "critical": "Critical Alert",
        "urgent": "Urgent Priority",
        "paid": "Paid",
        "unpaid": "Unpaid",
        "pending_approval": "Awaiting Sign-off",
        "finalized": "Report Finalized",
        "collection_pending": "Collection Pending",
        "sample_collection_scheduled": "Sample Collection Scheduled",
        "testing_in_progress": "Testing In Progress",
        "awaiting_pathologist_signature": "Awaiting Pathologist Signature",
        "finalized_and_released": "Finalized & Released"
      },
      "portal_names": {
        "patient": "Patient Portal",
        "doctor": "Doctor Portal",
        "hospital": "Hospital Portal",
        "laboratory": "Laboratory Portal",
        "admin": "Platform Admin"
      },
      "roles": {
        "patient": "Patient",
        "doctor": "Attending Doctor",
        "hospital": "Hospital Administrator",
        "laboratory": "Lab Technician",
        "pathologist": "Chief Pathologist",
        "admin": "System Administrator"
      },
      "time": {
        "today": "Today",
        "tomorrow": "Tomorrow",
        "yesterday": "Yesterday",
        "mins": "mins",
        "hours": "hours",
        "days": "days",
        "now": "Just now"
      },
      "general": {
        "loading": "Loading information...",
        "error": "An error occurred",
        "success": "Action completed successfully",
        "warning": "Attention Required",
        "empty": "No records found",
        "not_available": "N/A",
        "required": "Required",
        "optional": "Optional",
        "total": "Total",
        "actions": "Actions",
        "status": "Status",
        "date": "Date",
        "time": "Time"
      },
      "nav": {
        "home_dashboard": "Home Dashboard",
        "appointments_opd": "Appointments & OPD",
        "hospital_finder": "Hospital Finder",
        "pharmacy_marketplace": "Pharmacy Marketplace",
        "medical_records": "Medical Records",
        "book_lab_tests": "Book Lab Tests",
        "discovery_center": "Discovery Center",
        "disease_wiki": "Disease Wiki",
        "doctor_overview": "Overview & Profile",
        "doctor_queue": "Live OPD Queue & Cabin",
        "doctor_appointments": "Today's OPD Appointments",
        "doctor_schedule": "Weekly Schedule Roster",
        "doctor_records": "Patient Records & Labs",
        "hospital_overview": "Overview & Profile",
        "hospital_ops": "OPD Clinic Operations & Queue",
        "hospital_appointments": "Hospital Appointments",
        "hospital_departments": "Departments & Doctors",
        "lab_dashboard": "Laboratory Dashboard",
        "lab_orders": "Orders & Phlebotomy",
        "lab_reports": "Reports & Approvals",
        "admin_overview": "Overview & Analytics",
        "admin_verifications": "Institutional Verifications",
        "admin_network": "Hospital Network & Users",
        "admin_integrations": "Integrations & Security",
        "voice_prompt": "Say \"Book Cardiologist\" or \"Go to Pharmacy\"",
        "talk_to_mediverse": "Talk to MediVerse",
        "emergency_sos": "EMERGENCY SOS",
        "notifications": "Notifications",
        "mark_read": "Mark read",
        "no_active_booking": "No Active Booking",
        "active": "Active",
        "pending": "Pending",
        "completed": "Completed"
      }
    },
    "patient": {
      "dashboard": {
        "welcome": "Welcome back, {name}",
        "subtitle": "Here is your live health overview and clinic schedule.",
        "active_appointment_title": "Active Appointment",
        "no_active_appointment": "You have no active appointment scheduled for today.",
        "book_new_appointment": "Book OPD Appointment",
        "recent_lab_reports": "Recent Laboratory Reports",
        "verified_hospitals_nearby": "Nearby Verified Hospitals",
        "pharmacy_savings": "Pharmacy Marketplace & Best Discounts",
        "medical_vault_summary": "Encrypted Medical Records & Consent Summary",
        "vitals_bp": "Blood Pressure",
        "vitals_sugar": "Blood Glucose",
        "vitals_hba1c": "HbA1c Trend",
        "live_queue_title": "Live OPD Queue Telemetry",
        "notifications_title": "Notifications & Clinic Alerts",
        "view_pass_details": "View Pass Details"
      },
      "appointments": {
        "title": "My Appointments & Live OPD Queue",
        "subtitle": "Manage your consultations and track your real-time clinic queue token.",
        "token_number": "Your Token Number",
        "patients_ahead": "Patients Ahead",
        "estimated_wait": "Estimated Waiting Time",
        "current_serving": "Current Serving Token",
        "doctor_label": "Consulting Specialist",
        "department_label": "Department",
        "room_label": "Consultation Room",
        "appointment_date": "Appointment Date",
        "appointment_time": "Scheduled Slot",
        "scheduled_title": "Scheduled Consultations",
        "history_title": "Completed Consultation History",
        "view_pass": "View Pass Details",
        "track_queue": "Track Live Queue",
        "cancel_btn": "Cancel Appointment",
        "empty_appointments": "No upcoming appointments found. Book with our verified specialists.",
        "prescription_available": "Prescription Signed & Available",
        "view_prescription": "View Prescription",
        "page_title": "My Appointments & Live OPD Queue",
        "page_subtitle": "Manage your appointments and track your live clinic queue.",
        "book_new_btn": "Book New Appointment",
        "home_dash_btn": "Home Dashboard",
        "queue_status_header": "Live OPD Queue & Clinic Status",
        "queue_flow_header": "Queue Flow Progress",
        "your_appointment": "Your Appointment",
        "tab_upcoming": "Upcoming",
        "tab_completed": "Completed",
        "tab_cancelled": "Cancelled",
        "no_active_booking": "No Active Booking",
        "qr_pass_code": "MV-PASS-NONE",
        "view_pass_details": "View Pass Details",
        "pass_modal_title": "Appointment Pass & Details"
      },
      "queue_stepper": {
        "step_booked": "Token Dispensed",
        "step_checked_in": "Checked In at Clinic",
        "step_waiting": "Waiting in Lounge",
        "step_called": "Called to Cabin",
        "step_in_consultation": "In Consultation",
        "step_completed": "Visit Completed"
      },
      "finder": {
        "title": "GPS Hospital & Emergency Finder",
        "subtitle": "Locate verified hospitals, check real-time ICU beds, and book OPD slots.",
        "search_placeholder": "Search hospital name, specialty or city...",
        "emergency_filter": "24/7 Emergency Only",
        "icu_filter": "Available ICU Beds",
        "distance_km": "{dist} away",
        "icu_beds_count": "ICU Beds: {avail}/{total} Available",
        "general_beds_count": "General Ward: {avail}/{total} Available",
        "book_consultation": "Book Consultation"
      },
      "pharmacy": {
        "title": "Verified Pharmacy Marketplace & Savings",
        "subtitle": "Compare branded medicines with PMBJP Jan Aushadhi generic equivalents.",
        "search_placeholder": "Search by brand name, salt composition, or symptom...",
        "best_discounts": "Best Discounts Today",
        "highest_savings": "Highest ₹ Savings",
        "generic_alternatives": "Government-Certified Jan Aushadhi Generics",
        "save_percent": "Save up to {percent}%",
        "branded_price": "Branded MRP: ₹{price}",
        "generic_price": "Generic Price: ₹{price}",
        "order_generic": "Order Generic Alternative",
        "cart_total": "Cart Total: ₹{total}"
      },
      "records": {
        "title": "Encrypted Medical Records Vault",
        "subtitle": "ABDM-compliant digital health locker for blood reports, scans and prescriptions.",
        "upload_btn": "Upload Medical File",
        "filter_all": "All Documents",
        "filter_blood": "Diagnostic Reports",
        "filter_scans": "Imaging Scans",
        "filter_rx": "Prescriptions",
        "category_label": "Category",
        "facility_label": "Healthcare Facility",
        "doctor_label": "Authorizing Doctor",
        "download_btn": "Download Document",
        "grant_cross_hospital": "Manage Cross-Hospital Access"
      },
      "lab_booking": {
        "title": "Direct Diagnostic Laboratory Booking",
        "subtitle": "Search NABL-accredited test profiles, compare rates, and book home collection.",
        "test_catalogue": "Diagnostic Test Catalogue",
        "fasting_instructions": "Preparation Protocol: {instructions}",
        "accreditation": "NABL Accredited & Certified",
        "book_test_btn": "Book Diagnostic Test",
        "turnaround_time": "Turnaround Time: {hours} Hours"
      }
    },
    "doctor": {
      "overview": {
        "title": "Physician Clinical Desk & OPD Command",
        "subtitle": "Manage your live queue, review electronic health records, and issue signed prescriptions.",
        "doctor_switcher": "Active Doctor Profile",
        "specialization_label": "Specialization",
        "room_label": "Consultation Cabin",
        "today_opd_summary": "Today's Clinic Telemetry",
        "patients_waiting_count": "Waiting in Lounge",
        "completed_count": "Consultations Completed",
        "in_cabin_title": "Current Patient in Cabin",
        "seated_time": "Seated for {mins} mins",
        "patient_name": "Patient Name",
        "patient_vitals": "Clinical Vitals: BP {bp} | Pulse {pulse} bpm | SpO2 {spo2}% | Temp {temp}°F",
        "chief_complaint": "Chief Complaint",
        "no_patient_in_cabin": "Cabin is currently empty. Click 'Call Next Patient' to advance queue.",
        "completed_today": "Consultations Completed Today",
        "patients_waiting": "Patients in Waiting Queue",
        "call_next": "Call Next Patient"
      },
      "prescription": {
        "pad_title": "Clinical Prescription Pad",
        "pad_subtitle": "Issue verifiable digital prescription with automated pharmacy and lab dispatch.",
        "diagnosis_label": "Clinical Diagnosis & Findings",
        "diagnosis_placeholder": "Enter clinical assessment, differential diagnosis or notes...",
        "medications_title": "Prescribed Medications",
        "drug_name": "Medication & Strength",
        "dosage": "Dosage (e.g. 1 Tablet)",
        "frequency": "Frequency (e.g. Twice daily after meals)",
        "duration": "Duration (e.g. 5 days)",
        "add_drug_btn": "+ Add Drug Item",
        "order_labs_title": "Order Laboratory Investigations",
        "doctor_notes": "Physician Advice & Follow-up Instructions",
        "sign_prescription_btn": "Sign & Issue Digital Prescription",
        "digital_signature_stamp": "Attending Physician Digital Certificate Attached"
      },
      "queue": {
        "table_title": "Today's OPD Queue Register",
        "token_col": "Token",
        "patient_col": "Patient",
        "age_gender_col": "Age/Gender",
        "scheduled_time_col": "Slot",
        "priority_col": "Priority",
        "status_col": "Queue Status",
        "actions_col": "Action",
        "call_btn": "Call",
        "skip_btn": "Skip",
        "complete_btn": "Complete"
      },
      "history": {
        "records_title": "Patient Health Vault & Diagnostic History",
        "consent_granted_badge": "ABDM Patient Consent Verified Active",
        "consent_missing_alert": "Patient consent required to access historical cross-hospital records."
      }
    },
    "hospital": {
      "overview": {
        "title": "Hospital Operations & Bed Resource Command",
        "subtitle": "Real-time bed allocation, walk-in token dispensation, and duty roster control.",
        "select_hospital": "Select Hospital Facility",
        "total_beds_title": "Bed & ICU Resource Tracker",
        "general_ward": "General Ward Beds",
        "icu_beds": "Critical Care ICU Beds",
        "ventilator_beds": "Ventilator Supported Beds",
        "oxygen_cylinders": "Medical Oxygen Reserves",
        "available_count": "{avail} Vacant",
        "total_capacity": "{total} Total",
        "save_and_broadcast": "Save & Broadcast Resource Updates"
      },
      "walkin": {
        "title": "OPD Walk-in Registration & Slip Dispenser",
        "subtitle": "Generate instant queue tokens for walk-in patients visiting clinic counters.",
        "patient_name": "Patient Full Name",
        "phone_number": "Contact Number",
        "age_gender": "Age & Gender",
        "department": "Clinical Department",
        "doctor": "Consulting Specialist",
        "priority": "Triage Priority Level",
        "normal": "Normal (Standard Queue)",
        "senior": "Senior Citizen (Priority)",
        "emergency": "Emergency (Immediate Triage)",
        "dispense_btn": "Dispense Walk-in Token & Print Slip",
        "token_slip_title": "Official OPD Token Pass",
        "scan_qr_instruction": "Scan QR code at clinic entrance to track live queue position."
      },
      "roster": {
        "title": "Doctor Duty Roster & OPD Cabin Allocation",
        "duty_doctor": "Physician on Duty",
        "shift_timing": "Consultation Shift",
        "cabin_no": "Assigned Cabin",
        "queue_load": "Current Queue Load"
      },
      "ambulance": {
        "title": "Emergency Ambulance Fleet Tracking",
        "vehicle_number": "Ambulance Vehicle ID",
        "driver_contact": "Emergency Driver Contact",
        "life_support": "Equipment Status",
        "dispatch_btn": "Dispatch Squad"
      },
      "settings": {
        "title": "Hospital Configuration & Queue Modes",
        "kiosk_mode_label": "Walk-in Registration Policy",
        "receptionist_only": "Receptionist Only (Strict Desk Check-in)",
        "kiosk_enabled": "Self-Registration Kiosks Allowed",
        "save_policy_btn": "Update Hospital Operating Policy"
      }
    },
    "laboratory": {
      "overview": {
        "title": "Diagnostic Laboratory & Pathology Management",
        "subtitle": "Sample tracking, analytical parameter entry, and supervisor review desk.",
        "active_orders": "Active Test Orders",
        "collection_pending": "Collection Pending",
        "awaiting_signoff": "Awaiting Pathologist Sign-off",
        "finalized_today": "Finalized & Released Reports"
      },
      "orders": {
        "title": "Diagnostic Test Orders Register",
        "order_id": "Order ID",
        "patient": "Patient",
        "test_profile": "Test Profile",
        "prescribed_by": "Referred By",
        "sample_type": "Specimen",
        "status": "LIS Status",
        "actions": "Actions",
        "checkin_sample": "Check-in Sample",
        "enter_results": "Enter Results",
        "view_report": "View Report"
      },
      "parameter_entry": {
        "title": "Analytical Findings & Reference Range Entry",
        "test_name": "Investigation: {name}",
        "parameter_col": "Biomarker Parameter",
        "value_col": "Observed Value",
        "unit_col": "Unit",
        "reference_col": "Normal Reference Range",
        "evaluation_col": "Clinical Status",
        "technician_notes": "Technician Observations",
        "anti_self_approval_note": "Technician Self-Approval Guard: All uploaded findings must be independently approved by Chief Pathologist.",
        "submit_btn": "Submit to Chief Pathologist"
      },
      "review": {
        "title": "Pathologist Review & Digital Verification",
        "subtitle": "Review technician analytical results and apply authorized digital signature.",
        "approve_btn": "Approve & Release Report",
        "reject_btn": "Reject & Request Retest",
        "supervisor_badge": "NABL Certified Pathologist Sign-off"
      }
    },
    "admin": {
      "overview": {
        "title": "Platform Administration & Governance",
        "subtitle": "System-wide hospital verification, statutory compliance, and audit log analysis.",
        "total_hospitals": "Registered Hospitals",
        "active_doctors": "Active Doctors",
        "consultations_today": "Consultations Completed Today",
        "abdm_status": "ABDM Sandbox Bridge Status",
        "security_status": "Platform Security: NOMINAL",
        "completed_today": "Completed Today",
        "patients_waiting": "Patients Waiting",
        "active_opd_sessions": "Active OPD Sessions"
      },
      "hospitals": {
        "title": "Hospital Verification & Provisioning",
        "invite_title": "Provision New Hospital Account",
        "hospital_name": "Hospital Entity Name",
        "city": "City / District",
        "email": "Superintendent Official Email",
        "phone": "Official Telephone",
        "invite_btn": "Issue Official Activation Token",
        "pending_review_title": "Pending Statutory Verifications",
        "license_no": "Clinical Establishment Reg. No.",
        "nabh_status": "NABH Accreditation Status",
        "review_docs_btn": "Review Regulatory Filings",
        "approve_btn": "Grant Verified Status",
        "reject_btn": "Reject Verification"
      },
      "audit": {
        "title": "Immutable Security & Consent Audit Trail",
        "subtitle": "Cryptographically verified trail of all cross-hospital records access and administrative actions.",
        "timestamp": "Timestamp",
        "actor": "Executing Actor",
        "action": "Security Event",
        "target": "Target Resource",
        "status": "Result",
        "hipaa_notice": "Compliant with Digital Personal Data Protection Act & ABDM Security Guidelines"
      }
    },
    "notifications": {
      "title": "Notification Center & Clinic Alerts",
      "mark_all_read": "Mark all as read",
      "unread_count": "{count} New Alerts",
      "empty": "You have no unread notifications.",
      "types": {
        "queue_token": "OPD Queue Token Dispensed",
        "appointment": "Appointment Confirmed",
        "lab_booking": "Laboratory Booking Confirmed",
        "lab_approved": "Diagnostic Report Finalized",
        "pharmacy_order": "Pharmacy Order Dispatched",
        "consent_request": "Cross-Hospital Access Request",
        "consent_granted": "Patient Granted Record Access",
        "emergency_sos": "Emergency SOS Alert Dispatched"
      }
    },
    "forms": {
      "validation": {
        "required": "This field is required.",
        "invalid_email": "Please enter a valid email address.",
        "invalid_phone": "Please enter a valid 10-digit mobile number.",
        "select_doctor": "Please select an attending doctor.",
        "select_department": "Please select a department.",
        "enter_patient_name": "Patient name cannot be empty."
      }
    },
    "errors": {
      "ERR_AUTH_FORBIDDEN": "Security Violation: You do not have permission to perform this action.",
      "ERR_CONSENT_REQUIRED": "Cross-Hospital Access Blocked: Patient has not authorized record sharing.",
      "ERR_SELF_APPROVAL_BLOCKED": "Safety Rule: Lab technicians cannot self-approve their own uploaded analytical findings.",
      "ERR_PUBLIC_REG_BLOCKED": "Direct public registration is disabled. Hospital accounts must be provisioned by Platform Administrators.",
      "ERR_KIOSK_DISABLED": "Walk-in kiosk registration is currently disabled by hospital administration.",
      "ERR_NETWORK": "Network error: Unable to reach MediVerse server. Working in offline fallback mode."
    }
  },
  "te": {
    "common": {
      "brand": "మెడివర్స్ AI",
      "tagline": "సమగ్ర డిజిటల్ ఆరోగ్య సంరక్షణ వేదిక",
      "buttons": {
        "save": "సేవ్ చేయండి",
        "cancel": "రద్దు చేయండి",
        "confirm": "ధృవీకరించి అమలు చేయండి",
        "close": "మూసివేయండి",
        "delete": "తొలగించండి",
        "edit": "సవరించండి",
        "submit": "సమర్పించండి",
        "search": "శోధించండి",
        "filter": "వడపోత",
        "download": "డౌన్‌లోడ్",
        "view": "వివరాలు చూడండి",
        "print": "రసీదు ముద్రించండి",
        "back": "వెనుకకు",
        "next": "తరువాత",
        "refresh": "తాజాకరించండి",
        "book_now": "ఇప్పుడే బుక్ చేయండి",
        "call_next": "తరువాతి రోగిని పిలవండి",
        "complete_visit": "కన్సల్టేషన్ పూర్తి చేయండి",
        "mark_delayed": "ఆలస్యమైనట్లు గుర్తించండి",
        "sign_prescription": "డిజిటల్ ప్రిస్క్రిప్షన్ సంతకం చేయండి",
        "dispense_token": "వాక్-ఇన్ టోకెన్ జారీ చేయండి",
        "approve": "ఆమోదించి సంతకం చేయండి",
        "reject": "నివేదికను తిరస్కరించండి",
        "add_to_cart": "బుట్టలో వేయండి",
        "checkout": "చెల్లింపునకు వెళ్లండి",
        "grant_consent": "అనుమతి ఇవ్వండి",
        "revoke_consent": "అనుమతి రద్దు చేయండి"
      },
      "status": {
        "confirmed": "ధృవీకరించబడింది",
        "pending": "పెండింగ్‌లో ఉంది",
        "waiting": "క్యూలో వేచి ఉన్నారు",
        "in_consultation": "కన్సల్టేషన్‌లో ఉన్నారు",
        "in_progress": "పురోగతిలో ఉంది",
        "completed": "పూర్తయింది",
        "cancelled": "రద్దు చేయబడింది",
        "delayed": "ఆలస్యమైంది",
        "no_show": "హాజరు కాలేదు",
        "verified": "ధృవీకరించబడింది",
        "unverified": "ధృవీకరించబడలేదు",
        "active": "చురుకుగా ఉంది",
        "inactive": "నిష్క్రియంగా ఉంది",
        "normal": "సాధారణ పరిధి",
        "borderline": "సరిహద్దు పరిధి",
        "critical": "తీవ్రమైన హెచ్చరిక",
        "urgent": "అత్యవసర ప్రాధాన్యత",
        "paid": "చెల్లించబడింది",
        "unpaid": "చెల్లించలేదు",
        "pending_approval": "సూపర్‌వైజర్ ఆమోదం కోసం వేచి ఉంది",
        "finalized": "నివేదిక ఖరారైంది",
        "collection_pending": "నమూనా సేకరణ వేచి ఉంది",
        "sample_collection_scheduled": "నమూనా సేకరణ షెడ్యూల్ చేయబడింది",
        "testing_in_progress": "పరీక్ష జరుగుతోంది",
        "awaiting_pathologist_signature": "పాథాలజిస్ట్ సంతకం కోసం వేచి ఉంది",
        "finalized_and_released": "తుది నివేదిక విడుదలయింది"
      },
      "portal_names": {
        "patient": "రోగి పోర్టల్",
        "doctor": "వైద్యుల పోర్టల్",
        "hospital": "ఆసుపత్రి పోర్టల్",
        "laboratory": "పరిశోధనశాల పోర్టల్",
        "admin": "ప్లాట్‌ఫారమ్ అడ్మిన్"
      },
      "roles": {
        "patient": "రోగి",
        "doctor": "హాజరయ్యే వైద్యుడు",
        "hospital": "ఆసుపత్రి నిర్వాహకులు",
        "laboratory": "ల్యాబ్ టెక్నీషియన్",
        "pathologist": "చీఫ్ పాథాలజిస్ట్",
        "admin": "సిస్టమ్ అడ్మినిస్ట్రేటర్"
      },
      "time": {
        "today": "ఈరోజు",
        "tomorrow": "రేపు",
        "yesterday": "నిన్న",
        "mins": "నిమిషాలు",
        "hours": "గంటలు",
        "days": "రోజులు",
        "now": "ఇప్పుడే"
      },
      "general": {
        "loading": "సమాచారం లోడ్ అవుతోంది...",
        "error": "ఒక లోపం సంభవించింది",
        "success": "చర్య విజయవంతంగా పూర్తయింది",
        "warning": "శ్రద్ధ అవసరం",
        "empty": "రికార్డులు ఏవీ కనుగొనబడలేదు",
        "not_available": "అందుబాటులో లేదు",
        "required": "తప్పనిసరి",
        "optional": "ఐచ్ఛికం",
        "total": "మొత్తం",
        "actions": "చర్యలు",
        "status": "స్థితి",
        "date": "తేదీ",
        "time": "సమయం"
      },
      "nav": {
        "home_dashboard": "హోమ్ డాష్బోర్డ్",
        "appointments_opd": "అపాయింట్మెంట్లు & OPD",
        "hospital_finder": "ఆసుపత్రుల శోధన",
        "pharmacy_marketplace": "ఫార్మసీ మార్కెట్ప్లేస్",
        "medical_records": "వైద్య రికార్డులు",
        "book_lab_tests": "ల్యాబ్ పరీక్షలు బుక్ చేయండి",
        "discovery_center": "ఆరోగ్య ఆవిష్కరణలు",
        "disease_wiki": "వ్యాధి సమాచార విజ్ఞానకోశం",
        "doctor_overview": "సమీక్ష & ప్రొఫైల్",
        "doctor_queue": "ప్రత్యక్ష ఓపీడీ క్యూ & క్యాబిన్",
        "doctor_appointments": "నేటి ఓపీడీ అపాయింట్‌మెంట్లు",
        "doctor_schedule": "వారపు షెడ్యూల్ రోస్టర్",
        "doctor_records": "రోగి రికార్డులు & ల్యాబ్స్",
        "hospital_overview": "సమీక్ష & ప్రొఫైల్",
        "hospital_ops": "ఓపీడీ కార్యకలాపాలు & క్యూ",
        "hospital_appointments": "ఆసుపత్రి అపాయింట్‌మెంట్లు",
        "hospital_departments": "విభాగాలు & వైద్యులు",
        "lab_dashboard": "ప్రయోగశాల డాష్‌బోర్డ్",
        "lab_orders": "ఆర్డర్లు & నమూనాల సేకరణ",
        "lab_reports": "నివేదికలు & ఆమోదాలు",
        "admin_overview": "సమీక్ష & విశ్లేషణలు",
        "admin_verifications": "సంస్థాగత ధృవీకరణలు",
        "admin_network": "ఆసుపత్రి నెట్‌వర్క్ & వినియోగదారులు",
        "admin_integrations": "ఇంటిగ్రేషన్లు & భద్రత",
        "voice_prompt": "\"కార్డియాలజిస్ట్‌ని బుక్ చేయండి\" లేదా \"ఫార్మసీకి వెళ్లండి\" అని చెప్పండి",
        "talk_to_mediverse": "మెడివర్స్‌తో మాట్లాడండి",
        "emergency_sos": "అత్యవసర SOS",
        "notifications": "నోటిఫికేషన్లు",
        "mark_read": "చదివినట్లు గుర్తించు",
        "no_active_booking": "చురుకైన బుకింగ్ లేదు",
        "active": "యాక్టివ్",
        "pending": "పెండింగ్",
        "completed": "పూర్తయింది"
      }
    },
    "patient": {
      "dashboard": {
        "welcome": "తిరిగి స్వాగతం, {name}",
        "subtitle": "మీ ప్రత్యక్ష ఆరోగ్య సమాచారం మరియు క్లినిక్ షెడ్యూల్ ఇక్కడ ఉంది.",
        "active_appointment_title": "ప్రస్తుత అపాయింట్మెంట్",
        "no_active_appointment": "ఈరోజు మీకు ఎలాంటి అపాయింట్‌మెంట్‌లు షెడ్యూల్ చేయబడలేదు.",
        "book_new_appointment": "ఓపీడీ అపాయింట్‌మెంట్ బుక్ చేయండి",
        "recent_lab_reports": "ఇటీవలి ల్యాబ్ నివేదికలు",
        "verified_hospitals_nearby": "సమీపంలోని గుర్తింపు పొందిన ఆసుపత్రులు",
        "pharmacy_savings": "ఫార్మసీ మార్కెట్ప్లేస్ & ఉత్తమ తగ్గింపులు",
        "medical_vault_summary": "ఎన్‌క్రిప్ట్ చేయబడిన వైద్య రికార్డులు & అనుమతుల సారాంశం",
        "vitals_bp": "రక్తపోటు (BP)",
        "vitals_sugar": "రక్తంలో చక్కెర",
        "vitals_hba1c": "HbA1c ధోరణి",
        "live_queue_title": "లైవ్ ఓపీడీ క్యూ టెలిమెట్రీ",
        "notifications_title": "నోటిఫికేషన్లు & క్లినిక్ హెచ్చరికలు",
        "view_pass_details": "పాస్ వివరాలు చూడండి"
      },
      "appointments": {
        "title": "నా అపాయింట్‌మెంట్‌లు & లైవ్ ఓపీడీ క్యూ",
        "subtitle": "మీ కన్సల్టేషన్‌లను నిర్వహించండి మరియు మీ లైవ్ క్లినిక్ క్యూ టోకెన్‌ను ట్రాక్ చేయండి.",
        "token_number": "మీ టోకెన్ సంఖ్య",
        "patients_ahead": "మీ కంటే ముందున్న రోగులు",
        "estimated_wait": "అంచనా వేసిన నిరీక్షణ సమయం",
        "current_serving": "ప్రస్తుతం పిలువబడుతున్న టోకెన్",
        "doctor_label": "స్పెషలిస్ట్ డాక్టర్",
        "department_label": "విభాగం",
        "room_label": "కన్సల్టేషన్ గది",
        "appointment_date": "అపాయింట్‌మెంట్ తేదీ",
        "appointment_time": "కేటాయించిన సమయం",
        "scheduled_title": "షెడ్యూల్ చేయబడిన కన్సల్టేషన్‌లు",
        "history_title": "పూర్తయిన కన్సల్టేషన్ల చరిత్ర",
        "view_pass": "పాస్ వివరాలు చూడండి",
        "track_queue": "లైవ్ క్యూ ట్రాక్ చేయండి",
        "cancel_btn": "అపాయింట్‌మెంట్ రద్దు చేయండి",
        "empty_appointments": "రాబోయే అపాయింట్‌మెంట్‌లు ఏవీ లేవు. మా నిపుణులైన వైద్యులను సంప్రదించండి.",
        "prescription_available": "ప్రిస్క్రిప్షన్ సంతకం చేయబడింది మరియు అందుబాటులో ఉంది",
        "view_prescription": "ప్రిస్క్రిప్షన్ చూడండి",
        "page_title": "నా అపాయింట్‌మెంట్లు & లైవ్ ఓపీడీ క్యూ",
        "page_subtitle": "మీ అపాయింట్‌మెంట్లను నిర్వహించండి మరియు మీ క్లినిక్ క్యూను నిజ సమయంలో ట్రాక్ చేయండి.",
        "book_new_btn": "కొత్త అపాయింట్‌మెంట్ బుక్ చేయండి",
        "home_dash_btn": "హోమ్ డాష్బోర్డ్",
        "queue_status_header": "లైవ్ ఓపీడీ క్యూ & క్లినిక్ స్థితి",
        "queue_flow_header": "క్యూ పురోగతి దశలు",
        "your_appointment": "మీ అపాయింట్‌మెంట్",
        "tab_upcoming": "రాబోయేవి",
        "tab_completed": "పూర్తయినవి",
        "tab_cancelled": "రద్దు చేయబడినవి",
        "no_active_booking": "చురుకైన బుకింగ్ లేదు",
        "qr_pass_code": "MV-PASS-NONE",
        "view_pass_details": "పాస్ వివరాలు చూడండి",
        "pass_modal_title": "అపాయింట్‌మెంట్ పాస్ & పూర్తి వివరాలు"
      },
      "queue_stepper": {
        "step_booked": "టోకెన్ జారీ చేయబడింది",
        "step_checked_in": "క్లినిక్‌లో రిపోర్ట్ చేశారు",
        "step_waiting": "లాంజ్‌లో వేచి ఉన్నారు",
        "step_called": "క్యాబిన్‌కు పిలిచారు",
        "step_in_consultation": "కన్సల్టేషన్ జరుగుతోంది",
        "step_completed": "సందర్శన పూర్తయింది"
      },
      "finder": {
        "title": "జీపీఎస్ ఆసుపత్రి & అత్యవసర శోధన",
        "subtitle": "గుర్తింపు పొందిన ఆసుపత్రులను కనుగొనండి, ఐసీయూ బెడ్లను తనిఖీ చేయండి, ఓపీడీ స్లాట్‌లను బుక్ చేయండి.",
        "search_placeholder": "ఆసుపత్రి పేరు, విభాగం లేదా నగరం శోధించండి...",
        "emergency_filter": "24/7 అత్యవసర సేవలు మాత్రమే",
        "icu_filter": "అందుబాటులో ఉన్న ఐసీయూ బెడ్లు",
        "distance_km": "{dist} దూరంలో",
        "icu_beds_count": "ఐసీయూ బెడ్లు: {avail}/{total} అందుబాటులో ఉన్నాయి",
        "general_beds_count": "జనరల్ వార్డు: {avail}/{total} ఖాళీగా ఉన్నాయి",
        "book_consultation": "కన్సల్టేషన్ బుక్ చేయండి"
      },
      "pharmacy": {
        "title": "ధృవీకరించబడిన ఫార్మసీ మార్కెట్ & పొదుపు",
        "subtitle": "బ్రాండెడ్ మందులను ప్రభుత్వ జన్ ఔషధి జెనెరిక్ ప్రత్యామ్నాయాలతో పోల్చండి.",
        "search_placeholder": "మందు పేరు లేదా ఫార్ములా ద్వారా శోధించండి...",
        "best_discounts": "ఈరోజు ఉత్తమ తగ్గింపులు",
        "highest_savings": "అత్యధిక ₹ ఆదా",
        "generic_alternatives": "ప్రభుత్వ గుర్తింపు పొందిన జన్ ఔషధి మందులు",
        "save_percent": "{percent}% వరకు ఆదా చేసుకోండి",
        "branded_price": "బ్రాండెడ్ ధర: ₹{price}",
        "generic_price": "జెనెరిక్ ధర: ₹{price}",
        "order_generic": "జెనెరిక్ ప్రత్యామ్నాయాన్ని ఆర్డర్ చేయండి",
        "cart_total": "మొత్తం బుట్ట విలువ: ₹{total}"
      },
      "records": {
        "title": "ఎన్‌క్రిప్ట్ చేయబడిన వైద్య రికార్డుల ఖజానా",
        "subtitle": "రక్త నివేదికలు, స్కాన్‌లు మరియు ప్రిస్క్రిప్షన్‌ల కోసం సురక్షిత డిజిటల్ లాకర్.",
        "upload_btn": "వైద్య పత్రాన్ని అప్‌లోడ్ చేయండి",
        "filter_all": "అన్ని పత్రాలు",
        "filter_blood": "డయాగ్నస్టిక్ నివేదికలు",
        "filter_scans": "ఇమేజింగ్ స్కాన్‌లు",
        "filter_rx": "ప్రిస్క్రిప్షన్‌లు",
        "category_label": "వర్గం",
        "facility_label": "ఆరోగ్య కేంద్రం",
        "doctor_label": "వైద్యుడు",
        "download_btn": "పత్రం డౌన్‌లోడ్ చేయండి",
        "grant_cross_hospital": "ఆసుపత్రుల మధ్య సమాచార అనుమతి"
      },
      "lab_booking": {
        "title": "డైరెక్ట్ ల్యాబ్ పరీక్షల బుకింగ్",
        "subtitle": "NABL గుర్తింపు పొందిన పరీక్షలను శోధించండి, ధరలను పోల్చండి, ఇంటి వద్ద నమూనా సేకరణ బుక్ చేయండి.",
        "test_catalogue": "రోగనిర్ధారణ పరీక్షల జాబితా",
        "fasting_instructions": "పరీక్ష తయారీ సూచనలు: {instructions}",
        "accreditation": "NABL ధృవీకృతం",
        "book_test_btn": "ల్యాబ్ పరీక్షను బుక్ చేయండి",
        "turnaround_time": "నివేదిక సమయం: {hours} గంటలు"
      }
    },
    "doctor": {
      "overview": {
        "title": "వైద్యుల క్లినికల్ డెస్క్ & ఓపీడీ కమాండ్",
        "subtitle": "మీ లైవ్ క్యూను నిర్వహించండి, రోగుల రికార్డులను పరిశీలించండి, డిజిటల్ ప్రిస్క్రిప్షన్లను జారీ చేయండి.",
        "doctor_switcher": "ప్రస్తుత వైద్యుల ప్రొఫైల్",
        "specialization_label": "ప్రత్యేకత",
        "room_label": "కన్సల్టేషన్ గది",
        "today_opd_summary": "ఈరోజు క్లినిక్ సమాచారం",
        "patients_waiting_count": "వేచి ఉన్న రోగులు",
        "completed_count": "పూర్తయిన కన్సల్టేషన్‌లు",
        "in_cabin_title": "క్యాబిన్‌లో ఉన్న ప్రస్తుత రోగి",
        "seated_time": "{mins} నిమిషాలుగా క్యాబిన్‌లో ఉన్నారు",
        "patient_name": "రోగి పేరు",
        "patient_vitals": "వైటల్స్: BP {bp} | పల్స్ {pulse} bpm | SpO2 {spo2}% | ఉష్ణోగ్రత {temp}°F",
        "chief_complaint": "ప్రధాన ఫిర్యాదు",
        "no_patient_in_cabin": "క్యాబిన్ ప్రస్తుతం ఖాళీగా ఉంది. తదుపరి రోగిని పిలవడానికి 'తరువాతి రోగిని పిలవండి' నొక్కండి.",
        "completed_today": "ఈరోజు పూర్తయిన కన్సల్టేషన్లు",
        "patients_waiting": "క్యూలో వేచి ఉన్న రోగులు",
        "call_next": "తరువాతి రోగిని పిలవండి"
      },
      "prescription": {
        "pad_title": "క్లినికల్ ప్రిస్క్రిప్షన్ ప్యాడ్",
        "pad_subtitle": "ల్యాబ్ మరియు ఫార్మసీతో అనుసంధానించబడిన డిజిటల్ ప్రిస్క్రిప్షన్‌ను జారీ చేయండి.",
        "diagnosis_label": "రోగ నిర్ధారణ & క్లినికల్ పరిశీలనలు",
        "diagnosis_placeholder": "క్లినికల్ అంచనా లేదా గమనికలను నమోదు చేయండి...",
        "medications_title": "సూచించిన మందులు",
        "drug_name": "మందు పేరు & మోతాదు",
        "dosage": "పరిమాణం (ఉదా: 1 మాత్ర)",
        "frequency": "తీసుకోవాల్సిన సమయం (ఉదా: రోజుకు 2 సార్లు)",
        "duration": "రోజులు (ఉదా: 5 రోజులు)",
        "add_drug_btn": "+ మందును చేర్చండి",
        "order_labs_title": "ల్యాబ్ పరీక్షలను సూచించండి",
        "doctor_notes": "వైద్యుల సలహాలు & సూచనలు",
        "sign_prescription_btn": "డిజిటల్ సంతకం చేసి జారీ చేయండి",
        "digital_signature_stamp": "ధృవీకరించబడిన డిజిటల్ సర్టిఫికేట్ జతచేయబడింది"
      },
      "queue": {
        "table_title": "ఈరోజు ఓపీడీ క్యూ రిజిస్టర్",
        "token_col": "టోకెన్",
        "patient_col": "రోగి పేరు",
        "age_gender_col": "వయస్సు/లింగం",
        "scheduled_time_col": "సమయం",
        "priority_col": "ప్రాధాన్యత",
        "status_col": "క్యూ స్థితి",
        "actions_col": "చర్య",
        "call_btn": "పిలవండి",
        "skip_btn": "దాటవేయండి",
        "complete_btn": "పూర్తి చేయండి"
      },
      "history": {
        "records_title": "రోగి ఆరోగ్య రికార్డులు & మునుపటి నివేదికలు",
        "consent_granted_badge": "ABDM రోగి సమ్మతి ధృవీకరించబడింది",
        "consent_missing_alert": "మునుపటి రికార్డులను చూడటానికి రోగి అనుమతి అవసరం."
      }
    },
    "hospital": {
      "overview": {
        "title": "ఆసుపత్రి కార్యకలాపాలు & బెడ్ వనరుల నిర్వహణ",
        "subtitle": "రియల్ టైమ్ బెడ్ కేటాయింపు, వాక్-ఇన్ టోకెన్ జారీ మరియు వైద్యుల విధుల పర్యవేక్షణ.",
        "select_hospital": "ఆసుపత్రిని ఎంచుకోండి",
        "total_beds_title": "బెడ్ మరియు ఐసీయూ వనరుల ట్రాకర్",
        "general_ward": "జనరల్ వార్డు బెడ్లు",
        "icu_beds": "క్రిటికల్ కేర్ ఐసీయూ బెడ్లు",
        "ventilator_beds": "వెంటిలేటర్ సదుపాయం ఉన్న బెడ్లు",
        "oxygen_cylinders": "ఆక్సిజన్ నిల్వలు",
        "available_count": "{avail} ఖాళీగా ఉన్నాయి",
        "total_capacity": "{total} మొత్తం సామర్థ్యం",
        "save_and_broadcast": "వనరుల వివరాలను సేవ్ చేసి ప్రసారం చేయండి"
      },
      "walkin": {
        "title": "ఓపీడీ వాక్-ఇన్ రిజిస్ట్రేషన్ & స్లిప్ జారీ",
        "subtitle": "కౌంటర్‌కు నేరుగా వచ్చిన రోగుల కోసం తక్షణ క్యూ టోకెన్‌ను సృష్టించండి.",
        "patient_name": "రోగి పూర్తి పేరు",
        "phone_number": "ఫోన్ నంబర్",
        "age_gender": "వయస్సు & లింగం",
        "department": "క్లినికల్ విభాగం",
        "doctor": "స్పెషలిస్ట్ డాక్టర్",
        "priority": "ప్రాధాన్యతా స్థాయి",
        "normal": "సాధారణం (సాధారణ క్యూ)",
        "senior": "వృద్ధులు (ప్రత్యేక ప్రాధాన్యత)",
        "emergency": "అత్యవసరం (తక్షణ సహాయం)",
        "dispense_btn": "వాక్-ఇన్ టోకెన్ జారీ చేసి ముద్రించండి",
        "token_slip_title": "అధికారిక ఓపీడీ టోకెన్ పాస్",
        "scan_qr_instruction": "క్యూ స్థితిని ట్రాక్ చేయడానికి ప్రవేశ ద్వారం వద్ద QR కోడ్‌ను స్కాన్ చేయండి."
      },
      "roster": {
        "title": "వైద్యుల డ్యూటీ రోస్టర్ & గది కేటాయింపు",
        "duty_doctor": "డ్యూటీలో ఉన్న వైద్యుడు",
        "shift_timing": "కన్సల్టేషన్ షిఫ్ట్",
        "cabin_no": "కేటాయించిన గది",
        "queue_load": "ప్రస్తుత క్యూ భారం"
      },
      "ambulance": {
        "title": "అత్యవసర అంబులెన్స్ వాహనాల ట్రాకింగ్",
        "vehicle_number": "అంబులెన్స్ వాహనం నంబర్",
        "driver_contact": "డ్రైవర్ ఫోన్ నంబర్",
        "life_support": "సదుపాయాలు",
        "dispatch_btn": "వాహనాన్ని పంపించండి"
      },
      "settings": {
        "title": "ఆసుపత్రి సెట్టింగ్‌లు & క్యూ నిర్వహణ విధానం",
        "kiosk_mode_label": "వాక్-ఇన్ రిజిస్ట్రేషన్ విధానం",
        "receptionist_only": "రిసెప్షనిస్ట్ మాత్రమే (కౌంటర్ చెక్-ఇన్)",
        "kiosk_enabled": "స్వయం రిజిస్ట్రేషన్ కియోస్క్‌లు అనుమతించబడతాయి",
        "save_policy_btn": "ఆసుపత్రి విధానాన్ని నవీకరించండి"
      }
    },
    "laboratory": {
      "overview": {
        "title": "డయాగ్నస్టిక్ ల్యాబ్ & పాథాలజీ నిర్వహణ",
        "subtitle": "నమూనాల ట్రాకింగ్, పరీక్ష ఫలితాల నమోదు మరియు చీఫ్ పాథాలజిస్ట్ సమీక్ష.",
        "active_orders": "క్రియాశీల పరీక్ష ఆర్డర్‌లు",
        "collection_pending": "నమూనా సేకరణ వేచి ఉంది",
        "awaiting_signoff": "పాథాలజిస్ట్ ఆమోదం కోసం వేచి ఉంది",
        "finalized_today": "ఈరోజు విడుదల చేసిన నివేదికలు"
      },
      "orders": {
        "title": "డయాగ్నస్టిక్ పరీక్షల ఆర్డర్ల రిజిస్టర్",
        "order_id": "ఆర్డర్ ID",
        "patient": "రోగి",
        "test_profile": "పరీక్ష రకం",
        "prescribed_by": "సిఫార్సు చేసిన వైద్యుడు",
        "sample_type": "నమూనా రకం",
        "status": "ల్యాబ్ స్థితి",
        "actions": "చర్యలు",
        "checkin_sample": "నమూనా స్వీకరించండి",
        "enter_results": "ఫలితాలను నమోదు చేయండి",
        "view_report": "నివేదిక చూడండి"
      },
      "parameter_entry": {
        "title": "పరీక్ష ఫలితాలు & రిఫరెన్స్ పరిధి నమోదు",
        "test_name": "పరీక్ష: {name}",
        "parameter_col": "బయోమార్కర్ పారామితి",
        "value_col": "లభించిన విలువ",
        "unit_col": "యూనిట్",
        "reference_col": "సాధారణ పరిధి",
        "evaluation_col": "క్లినికల్ స్థితి",
        "technician_notes": "టెక్నీషియన్ పరిశీలనలు",
        "anti_self_approval_note": "భద్రతా నియమం: ల్యాబ్ టెక్నీషియన్లు తాము నమోదు చేసిన నివేదికలను స్వయంగా ఆమోదించలేరు. చీఫ్ పాథాలజిస్ట్ సంతకం తప్పనిసరి.",
        "submit_btn": "చీఫ్ పాథాలజిస్ట్‌కు సమర్పించండి"
      },
      "review": {
        "title": "పాథాలజిస్ట్ సమీక్ష & డిజిటల్ సంతకం",
        "subtitle": "టెక్నీషియన్ నమోదు చేసిన ఫలితాలను సమీక్షించి డిజిటల్ సంతకం చేయండి.",
        "approve_btn": "ఆమోదించి నివేదిక విడుదల చేయండి",
        "reject_btn": "తిరస్కరించి తిరిగి పరీక్షించండి",
        "supervisor_badge": "NABL సర్టిఫైడ్ పాథాలజిస్ట్ ఆమోదం"
      }
    },
    "admin": {
      "overview": {
        "title": "ప్లాట్‌ఫారమ్ అడ్మినిస్ట్రేషన్ & గవర్నెన్స్",
        "subtitle": "ఆసుపత్రుల ధృవీకరణ, నియంత్రణ నిబంధనల పరిశీలన మరియు ఆడిట్ లాగ్ విశ్లేషణ.",
        "total_hospitals": "నమోదైన ఆసుపత్రులు",
        "active_doctors": "క్రియాశీల వైద్యులు",
        "consultations_today": "ఈరోజు పూర్తయిన కన్సల్టేషన్లు",
        "abdm_status": "ABDM శాండ్‌బాక్స్ బ్రిడ్జ్ స్థితి",
        "security_status": "ప్లాట్‌ఫారమ్ భద్రత: ఉత్తమమైనది (NOMINAL)",
        "completed_today": "ఈరోజు పూర్తయినవి",
        "patients_waiting": "వేచి ఉన్న రోగులు",
        "active_opd_sessions": "క్రియాశీల ఓపీడీ సెషన్‌లు"
      },
      "hospitals": {
        "title": "ఆసుపత్రుల ధృవీకరణ & ఖాతాల నిర్వహణ",
        "invite_title": "కొత్త ఆసుపత్రి ఖాతాను సృష్టించండి",
        "hospital_name": "ఆసుపత్రి సంస్థ పేరు",
        "city": "నగరం / జిల్లా",
        "email": "అధికారిక ఇమెయిల్",
        "phone": "అధికారిక ఫోన్ నంబర్",
        "invite_btn": "యాక్టివేషన్ టోకెన్‌ను జారీ చేయండి",
        "pending_review_title": "పరిశీలనలో ఉన్న ధృవీకరణలు",
        "license_no": "క్లినికల్ ఎస్టాబ్లిష్‌మెంట్ రిజిస్ట్రేషన్ సంఖ్య",
        "nabh_status": "NABH అక్రిడిటేషన్ స్థితి",
        "review_docs_btn": "పత్రాలను పరిశీలించండి",
        "approve_btn": "ధృవీకరించబడిన హోదా ఇవ్వండి",
        "reject_btn": "తిరస్కరించండి"
      },
      "audit": {
        "title": "మార్చలేని భద్రత & అనుమతుల ఆడిట్ లాగ్",
        "subtitle": "ఆసుపత్రుల మధ్య రికార్డుల పరిశీలన మరియు అడ్మిన్ చర్యల క్రిప్టోగ్రాఫిక్ రికార్డు.",
        "timestamp": "సమయం",
        "actor": "నిర్వహించిన వ్యక్తి",
        "action": "భద్రతా చర్య",
        "target": "లక్ష్య వనరు",
        "status": "ఫలితం",
        "hipaa_notice": "డిజిటల్ పర్సనల్ డేటా ప్రొటెక్షన్ యాక్ట్ మరియు ABDM మార్గదర్శకాలకు అనుగుణంగా ఉంది"
      }
    },
    "notifications": {
      "title": "నోటిఫికేషన్ సెంటర్ & క్లినిక్ హెచ్చరికలు",
      "mark_all_read": "అన్నీ చదివినట్లు గుర్తించండి",
      "unread_count": "{count} కొత్త హెచ్చరికలు",
      "empty": "మీకు చదవని నోటిఫికేషన్‌లు లేవు.",
      "types": {
        "queue_token": "ఓపీడీ క్యూ టోకెన్ జారీ చేయబడింది",
        "appointment": "అపాయింట్‌మెంట్ ధృవీకరించబడింది",
        "lab_booking": "ల్యాబ్ బుకింగ్ ధృవీకరించబడింది",
        "lab_approved": "డయాగ్నస్టిక్ నివేదిక సిద్ధంగా ఉంది",
        "pharmacy_order": "మందుల ఆర్డర్ పంపబడింది",
        "consent_request": "రికార్డుల భాగస్వామ్య అభ్యర్థన",
        "consent_granted": "రోగి అనుమతి మంజూరు చేశారు",
        "emergency_sos": "అత్యవసర సహాయ హెచ్చరిక పంపబడింది"
      }
    },
    "forms": {
      "validation": {
        "required": "ఈ ఫీల్డ్ తప్పనిసరి.",
        "invalid_email": "దయచేసి సరైన ఇమెయిల్ చిరునామాను నమోదు చేయండి.",
        "invalid_phone": "దయచేసి 10 అంకెల మొబైల్ నంబర్‌ను నమోదు చేయండి.",
        "select_doctor": "దయచేసి ఒక వైద్యుడిని ఎంచుకోండి.",
        "select_department": "దయచేసి ఒక విభాగాన్ని ఎంచుకోండి.",
        "enter_patient_name": "రోగి పేరు తప్పనిసరి."
      }
    },
    "errors": {
      "ERR_AUTH_FORBIDDEN": "భద్రతా ఉల్లంఘన: ఈ చర్యను అమలు చేయడానికి మీకు అనుమతి లేదు.",
      "ERR_CONSENT_REQUIRED": "రికార్డుల భాగస్వామ్యం నిరోధించబడింది: రోగి అనుమతి లభించలేదు.",
      "ERR_SELF_APPROVAL_BLOCKED": "భద్రతా నియమం: ల్యాబ్ టెక్నీషియన్లు తమ నివేదికలను తామే ఆమోదించలేరు.",
      "ERR_PUBLIC_REG_BLOCKED": "నేరుగా ప్రజా నమోదు అనుమతించబడదు. ఆసుపత్రి ఖాతాలను అడ్మిన్లు మాత్రమే ప్రారంభించగలరు.",
      "ERR_KIOSK_DISABLED": "కియోస్క్ రిజిస్ట్రేషన్ ప్రస్తుతం ఆసుపత్రి యాజమాన్యం చేత నిలిపివేయబడింది.",
      "ERR_NETWORK": "నెట్‌వర్క్ లోపం: సర్వర్‌తో సంబంధం ఏర్పడలేదు. ఆఫ్‌లైన్ మోడ్‌లో నడుస్తోంది."
    }
  },
  "hi": {
    "common": {
      "brand": "मेडीवर्स AI",
      "tagline": "आपका संपूर्ण डिजिटल स्वास्थ्य सेवा इकोसिस्टम",
      "buttons": {
        "save": "सुरक्षित करें",
        "cancel": "रद्द करें",
        "confirm": "पुष्टि करें और लागू करें",
        "close": "बंद करें",
        "delete": "हटाएं",
        "edit": "संपादित करें",
        "submit": "जमा करें",
        "search": "खोजें",
        "filter": "फ़िल्टर",
        "download": "डाउनलोड",
        "view": "विवरण देखें",
        "print": "पर्ची प्रिंट करें",
        "back": "पीछे जाएं",
        "next": "आगे बढ़ें",
        "refresh": "ताज़ा करें",
        "book_now": "अभी बुक करें",
        "call_next": "अगले मरीज को बुलाएं",
        "complete_visit": "परामर्श पूरा करें",
        "mark_delayed": "विलंबित चिह्नित करें",
        "sign_prescription": "डिजिटल पर्चे पर हस्ताक्षर करें",
        "dispense_token": "वॉक-इन टोकन जारी करें",
        "approve": "मंजूर करें और हस्ताक्षर करें",
        "reject": "रिपोर्ट अस्वीकार करें",
        "add_to_cart": "कार्ट में जोड़ें",
        "checkout": "भुगतान के लिए आगे बढ़ें",
        "grant_consent": "अनुमति दें",
        "revoke_consent": "अनुमति वापस लें"
      },
      "status": {
        "confirmed": "पुष्टि की गई",
        "pending": "लंबित",
        "waiting": "कतार में प्रतीक्षारत",
        "in_consultation": "परामर्श जारी है",
        "in_progress": "प्रक्रिया में है",
        "completed": "पूर्ण",
        "cancelled": "रद्द",
        "delayed": "विलंबित",
        "no_show": "अनुपस्थित",
        "verified": "सत्यापित",
        "unverified": "असत्यापित",
        "active": "सक्रिय",
        "inactive": "निष्क्रिय",
        "normal": "सामान्य सीमा",
        "borderline": "सीमांत मान",
        "critical": "गंभीर चेतावनी",
        "urgent": "अति आवश्यक",
        "paid": "भुगतान संपन्न",
        "unpaid": "बकाया",
        "pending_approval": "हस्ताक्षर की प्रतीक्षा में",
        "finalized": "रिपोर्ट जारी की गई",
        "collection_pending": "सैंपल संग्रह बाकी है",
        "sample_collection_scheduled": "नमूना संग्रह निर्धारित",
        "testing_in_progress": "परीक्षण जारी है",
        "awaiting_pathologist_signature": "पैथोलॉजिस्ट हस्ताक्षर प्रतीक्षारत",
        "finalized_and_released": "अंतिम रिपोर्ट जारी"
      },
      "portal_names": {
        "patient": "मरीज पोर्टल",
        "doctor": "डॉक्टर पोर्टल",
        "hospital": "अस्पताल पोर्टल",
        "laboratory": "प्रयोगशाला पोर्टल",
        "admin": "प्लेटफ़ॉर्म एडमिन"
      },
      "roles": {
        "patient": "मरीज",
        "doctor": "चिकित्सक",
        "hospital": "अस्पताल व्यवस्थापक",
        "laboratory": "लैब तकनीशियन",
        "pathologist": "मुख्य रोगविज्ञानी",
        "admin": "सिस्टम एडमिनिस्ट्रेटर"
      },
      "time": {
        "today": "आज",
        "tomorrow": "कल",
        "yesterday": "बीता हुआ कल",
        "mins": "मिनट",
        "hours": "घंटे",
        "days": "दिन",
        "now": "अभी"
      },
      "general": {
        "loading": "जानकारी लोड हो रही है...",
        "error": "एक त्रुटि हुई",
        "success": "कार्य सफलतापूर्वक पूरा हुआ",
        "warning": "ध्यान दें",
        "empty": "कोई रिकॉर्ड नहीं मिला",
        "not_available": "अनुपलब्ध",
        "required": "अनिवार्य",
        "optional": "ऐच्छिक",
        "total": "कुल",
        "actions": "कार्यवाही",
        "status": "स्थिति",
        "date": "तारीख",
        "time": "समय"
      },
      "nav": {
        "home_dashboard": "होम डैशबोर्ड",
        "appointments_opd": "अपॉइंटमेंट और ओपीडी",
        "hospital_finder": "अस्पताल खोजें",
        "pharmacy_marketplace": "फार्मेसी मार्केटप्लेस",
        "medical_records": "मेडिकल रिकॉर्ड्स",
        "book_lab_tests": "लैब टेस्ट बुक करें",
        "discovery_center": "स्वास्थ्य खोज केंद्र",
        "disease_wiki": "रोग जानकारी कोष",
        "doctor_overview": "समीक्षा और प्रोफ़ाइल",
        "doctor_queue": "लाइव ओपीडी कतार व केबिन",
        "doctor_appointments": "आज के ओपीडी अपॉइंटमेंट",
        "doctor_schedule": "साप्ताहिक शेड्यूल रोस्टर",
        "doctor_records": "मरीज़ रिकॉर्ड और लैब",
        "hospital_overview": "अवलोकन और प्रोफ़ाइल",
        "hospital_ops": "ओपीडी संचालन और कतार",
        "hospital_appointments": "अस्पताल अपॉइंटमेंट",
        "hospital_departments": "विभाग और डॉक्टर",
        "lab_dashboard": "प्रयोगशाला डैशबोर्ड",
        "lab_orders": "ऑर्डर और नमूना संग्रह",
        "lab_reports": "रिपोर्ट और अनुमोदन",
        "admin_overview": "समीक्षा और विश्लेषण",
        "admin_verifications": "संस्थागत सत्यापन",
        "admin_network": "अस्पताल नेटवर्क और उपयोगकर्ता",
        "admin_integrations": "एकीकरण और सुरक्षा",
        "voice_prompt": "\"हृदय रोग विशेषज्ञ बुक करें\" या \"फार्मेसी जाएं\" बोलें",
        "talk_to_mediverse": "मेडीवर्स से बात करें",
        "emergency_sos": "आपातकालीन एसओएस",
        "notifications": "सूचनाएं",
        "mark_read": "पढ़ा हुआ मार्क करें",
        "no_active_booking": "कोई सक्रिय बुकिंग नहीं",
        "active": "सक्रिय",
        "pending": "लंबित",
        "completed": "पूर्ण"
      }
    },
    "patient": {
      "dashboard": {
        "welcome": "वापसी पर स्वागत है, {name}",
        "subtitle": "यहाँ आपका लाइव स्वास्थ्य विवरण और क्लीनिक समय-सारणी है।",
        "active_appointment_title": "सक्रिय अपॉइंटमेंट",
        "no_active_appointment": "आज के लिए आपकी कोई अपॉइंटमेंट निर्धारित नहीं है।",
        "book_new_appointment": "ओपीडी अपॉइंटमेंट बुक करें",
        "recent_lab_reports": "हालिया लैब रिपोर्ट",
        "verified_hospitals_nearby": "पास के सत्यापित अस्पताल",
        "pharmacy_savings": "फार्मेसी मार्केटप्लेस और सर्वोत्तम छूट",
        "medical_vault_summary": "एन्क्रिप्टेड मेडिकल रिकॉर्ड्स और सहमति सारांश",
        "vitals_bp": "रक्तचाप (BP)",
        "vitals_sugar": "ब्लड शुगर",
        "vitals_hba1c": "HbA1c रुझान",
        "live_queue_title": "लाइव ओपीडी कतार टेलीमेट्री",
        "notifications_title": "सूचनाएं और क्लिनिक अलर्ट",
        "view_pass_details": "पास विवरण देखें"
      },
      "appointments": {
        "title": "मेरी अपॉइंटमेंट्स और लाइव ओपीडी कतार",
        "subtitle": "अपने परामर्श प्रबंधित करें और अपने लाइव क्लीनिक टोकन को ट्रैक करें।",
        "token_number": "आपका टोकन नंबर",
        "patients_ahead": "आगे प्रतीक्षारत मरीज",
        "estimated_wait": "अनुमानित प्रतीक्षा समय",
        "current_serving": "वर्तमान सेवारत टोकन",
        "doctor_label": "विशेषज्ञ चिकित्सक",
        "department_label": "विभाग",
        "room_label": "परामर्श कक्ष",
        "appointment_date": "परामर्श की तारीख",
        "appointment_time": "निर्धारित समय",
        "scheduled_title": "आगामी परामर्श",
        "history_title": "पूर्ण परामर्श इतिहास",
        "view_pass": "पास विवरण देखें",
        "track_queue": "लाइव कतार देखें",
        "cancel_btn": "अपॉइंटमेंट रद्द करें",
        "empty_appointments": "कोई आगामी अपॉइंटमेंट नहीं मिली। हमारे विशेषज्ञों से परामर्श लें।",
        "prescription_available": "पर्चा हस्ताक्षरित और उपलब्ध है",
        "view_prescription": "पर्चा देखें",
        "page_title": "मेरे अपॉइंटमेंट और लाइव ओपीडी कतार",
        "page_subtitle": "अपने परामर्श प्रबंधित करें और वास्तविक समय में अपनी कतार ट्रैक करें।",
        "book_new_btn": "नया अपॉइंटमेंट बुक करें",
        "home_dash_btn": "होम डैशबोर्ड",
        "queue_status_header": "लाइव ओपीडी कतार व क्लिनिक स्थिति",
        "queue_flow_header": "कतार प्रगति चरण",
        "your_appointment": "आपका अपॉइंटमेंट",
        "tab_upcoming": "आगामी",
        "tab_completed": "पूर्ण",
        "tab_cancelled": "रद्द",
        "no_active_booking": "कोई सक्रिय बुकिंग नहीं",
        "qr_pass_code": "MV-PASS-NONE",
        "view_pass_details": "पास विवरण देखें",
        "pass_modal_title": "अपॉइंटमेंट पास और विवरण"
      },
      "queue_stepper": {
        "step_booked": "टोकन जारी",
        "step_checked_in": "क्लीनिक आगमन दर्ज",
        "step_waiting": "लाउंज में प्रतीक्षारत",
        "step_called": "केबिन में बुलाया गया",
        "step_in_consultation": "परामर्श जारी",
        "step_completed": "परामर्श पूर्ण"
      },
      "finder": {
        "title": "जीपीएस अस्पताल व आपातकालीन खोज",
        "subtitle": "सत्यापित अस्पताल खोजें, लाइव आईसीयू बेड देखें और ओपीडी स्लॉट बुक करें।",
        "search_placeholder": "अस्पताल का नाम, विशेषज्ञता या शहर खोजें...",
        "emergency_filter": "24/7 आपातकालीन सेवा केवल",
        "icu_filter": "उपलब्ध आईसीयू बेड",
        "distance_km": "{dist} की दूरी पर",
        "icu_beds_count": "आईसीयू बेड: {avail}/{total} उपलब्ध",
        "general_beds_count": "जनरल वार्ड: {avail}/{total} खाली",
        "book_consultation": "परामर्श बुक करें"
      },
      "pharmacy": {
        "title": "सत्यापित दवा बाजार और भारी बचत",
        "subtitle": "ब्रांडेड दवाओं की तुलना सरकारी जन औषधि जेनेरिक दवाओं से करें।",
        "search_placeholder": "दवा के नाम या साल्ट कंपोजिशन से खोजें...",
        "best_discounts": "आज की सर्वोत्तम छूट",
        "highest_savings": "सर्वाधिक ₹ बचत",
        "generic_alternatives": "सरकारी प्रमाणित जन औषधि जेनेरिक दवाएं",
        "save_percent": "{percent}% तक की बचत",
        "branded_price": "ब्रांडेड कीमत: ₹{price}",
        "generic_price": "जेनेरिक कीमत: ₹{price}",
        "order_generic": "जेनेरिक विकल्प ऑर्डर करें",
        "cart_total": "कुल कार्ट मूल्य: ₹{total}"
      },
      "records": {
        "title": "सुरक्षित मेडिकल रिकॉर्ड्स लॉकर",
        "subtitle": "ब्लड रिपोर्ट, स्कैन और पर्चों के लिए ABDM-अनुरूप डिजिटल लॉकर।",
        "upload_btn": "मेडिकल दस्तावेज़ अपलोड करें",
        "filter_all": "सभी दस्तावेज़",
        "filter_blood": "डायग्नोस्टिक रिपोर्ट",
        "filter_scans": "इमेजिंग स्कैन",
        "filter_rx": "पर्चे",
        "category_label": "श्रेणी",
        "facility_label": "अस्पताल / लैब",
        "doctor_label": "चिकित्सक",
        "download_btn": "दस्तावेज़ डाउनलोड करें",
        "grant_cross_hospital": "अस्पतालों के बीच डेटा साझाकरण"
      },
      "lab_booking": {
        "title": "डायरेक्ट लैब टेस्ट बुकिंग",
        "subtitle": "NABL मान्यता प्राप्त जांचें खोजें, दरों की तुलना करें और होम कलेक्शन बुक करें।",
        "test_catalogue": "डायग्नोस्टिक जांच सूची",
        "fasting_instructions": "तैयारी निर्देश: {instructions}",
        "accreditation": "NABL प्रमाणित",
        "book_test_btn": "जांच बुक करें",
        "turnaround_time": "रिपोर्ट समय: {hours} घंटे"
      }
    },
    "doctor": {
      "overview": {
        "title": "डॉक्टर क्लिनिकल डेस्क व ओपीडी कमांड",
        "subtitle": "अपनी लाइव कतार प्रबंधित करें, स्वास्थ्य रिकॉर्ड देखें और पर्चे जारी करें।",
        "doctor_switcher": "सक्रिय डॉक्टर प्रोफ़ाइल",
        "specialization_label": "विशेषज्ञता",
        "room_label": "परामर्श कक्ष",
        "today_opd_summary": "आज का क्लीनिक विवरण",
        "patients_waiting_count": "लाउंज में प्रतीक्षारत",
        "completed_count": "पूर्ण परामर्श",
        "in_cabin_title": "केबिन में वर्तमान मरीज",
        "seated_time": "{mins} मिनट से उपस्थित",
        "patient_name": "मरीज का नाम",
        "patient_vitals": "वाइटल्स: BP {bp} | पल्स {pulse} bpm | SpO2 {spo2}% | तापमान {temp}°F",
        "chief_complaint": "मुख्य शिकायत",
        "no_patient_in_cabin": "केबिन वर्तमान में खाली है। कतार आगे बढ़ाने के लिए 'अगले मरीज को बुलाएं' दबाएं।",
        "completed_today": "आज पूर्ण परामर्श",
        "patients_waiting": "कतार में प्रतीक्षारत मरीज",
        "call_next": "अगले मरीज को बुलाएं"
      },
      "prescription": {
        "pad_title": "क्लिनिकल पर्चा पैड",
        "pad_subtitle": "लैब और फार्मेसी से जुड़ा सत्यापित डिजिटल पर्चा जारी करें।",
        "diagnosis_label": "रोग निदान व क्लिनिकल निष्कर्ष",
        "diagnosis_placeholder": "क्लिनिकल मूल्यांकन या नोट्स दर्ज करें...",
        "medications_title": "निर्धारित दवाएं",
        "drug_name": "दवा का नाम व शक्ति",
        "dosage": "मात्रा (उदा: 1 गोली)",
        "frequency": "लेने का समय (उदा: दिन में 2 बार भोजन के बाद)",
        "duration": "अवधि (उदा: 5 दिन)",
        "add_drug_btn": "+ दवा जोड़ें",
        "order_labs_title": "लैब जांच का आदेश दें",
        "doctor_notes": "चिकित्सक की सलाह व निर्देश",
        "sign_prescription_btn": "डिजिटल हस्ताक्षर कर पर्चा जारी करें",
        "digital_signature_stamp": "सत्यापित डिजिटल प्रमाणपत्र संलग्न"
      },
      "queue": {
        "table_title": "आज का ओपीडी कतार रजिस्टर",
        "token_col": "टोकन",
        "patient_col": "मरीज का नाम",
        "age_gender_col": "आयु/लिंग",
        "scheduled_time_col": "समय",
        "priority_col": "प्राथमिकता",
        "status_col": "कतार स्थिति",
        "actions_col": "कार्यवाही",
        "call_btn": "बुलाएं",
        "skip_btn": "छोड़ें",
        "complete_btn": "पूर्ण करें"
      },
      "history": {
        "records_title": "मरीज का स्वास्थ्य इतिहास व पिछली जांचें",
        "consent_granted_badge": "ABDM मरीज की अनुमति सत्यापित",
        "consent_missing_alert": "पुराने रिकॉर्ड्स देखने के लिए मरीज की सहमति अनिवार्य है।"
      }
    },
    "hospital": {
      "overview": {
        "title": "अस्पताल संचालन व बेड संसाधन नियंत्रण",
        "subtitle": "रीयल-टाइम बेड आवंटन, वॉक-इन टोकन वितरण और ड्यूटी रोस्टर प्रबंधन।",
        "select_hospital": "अस्पताल का चयन करें",
        "total_beds_title": "बेड और आईसीयू संसाधन ट्रैकर",
        "general_ward": "जनरल वार्ड बेड",
        "icu_beds": "क्रिटिकल केयर आईसीयू बेड",
        "ventilator_beds": "वेंटिलेटर समर्थित बेड",
        "oxygen_cylinders": "ऑक्सीजन भंडार",
        "available_count": "{avail} रिक्त",
        "total_capacity": "{total} कुल क्षमता",
        "save_and_broadcast": "संसाधन विवरण सहेजें और प्रसारित करें"
      },
      "walkin": {
        "title": "ओपीडी वॉक-इन पंजीकरण व टोकन पर्ची",
        "subtitle": "काउंटर पर सीधे आने वाले मरीजों के लिए तुरंत कतार टोकन जारी करें।",
        "patient_name": "मरीज का पूरा नाम",
        "phone_number": "मोबाइल नंबर",
        "age_gender": "आयु व लिंग",
        "department": "क्लिनिकल विभाग",
        "doctor": "परामर्शदाता चिकित्सक",
        "priority": "प्राथमिकता स्तर",
        "normal": "सामान्य (मानक कतार)",
        "senior": "वरिष्ठ नागरिक (विशेष प्राथमिकता)",
        "emergency": "आपातकालीन (तत्काल सहायता)",
        "dispense_btn": "वॉक-इन टोकन जारी करें व पर्ची प्रिंट करें",
        "token_slip_title": "आधिकारिक ओपीडी टोकन पास",
        "scan_qr_instruction": "कतार की लाइव स्थिति जानने के लिए प्रवेश द्वार पर QR कोड स्कैन करें।"
      },
      "roster": {
        "title": "डॉक्टर ड्यूटी रोस्टर व केबिन आवंटन",
        "duty_doctor": "ड्यूटी पर चिकित्सक",
        "shift_timing": "परामर्श शिफ्ट",
        "cabin_no": "आवंटित केबिन",
        "queue_load": "वर्तमान कतार लोड"
      },
      "ambulance": {
        "title": "आपातकालीन एम्बुलेंस बेड़ा ट्रैकिंग",
        "vehicle_number": "एम्बुलेंस वाहन संख्या",
        "driver_contact": "चालक संपर्क नंबर",
        "life_support": "उपकरण स्थिति",
        "dispatch_btn": "एम्बुलेंस रवाना करें"
      },
      "settings": {
        "title": "अस्पताल सेटिंग्स व कतार संचालन नीति",
        "kiosk_mode_label": "वॉक-इन पंजीकरण नीति",
        "receptionist_only": "केवल रिसेप्शनिस्ट (काउंटर चेक-इन)",
        "kiosk_enabled": "सेल्फ-रजिस्ट्रेशन कियोस्क की अनुमति",
        "save_policy_btn": "अस्पताल संचालन नीति अपडेट करें"
      }
    },
    "laboratory": {
      "overview": {
        "title": "डायग्नोस्टिक लैब व पैथोलॉजी प्रबंधन",
        "subtitle": "सैंपल ट्रैकिंग, जांच निष्कर्ष प्रविष्टि और पैथोलॉजिस्ट समीक्षा।",
        "active_orders": "सक्रिय जांच आदेश",
        "collection_pending": "सैंपल संग्रह बाकी",
        "awaiting_signoff": "पैथोलॉजिस्ट हस्ताक्षर प्रतीक्षारत",
        "finalized_today": "आज जारी की गई रिपोर्ट"
      },
      "orders": {
        "title": "डायग्नोस्टिक जांच आदेश रजिस्टर",
        "order_id": "ऑर्डर ID",
        "patient": "मरीज",
        "test_profile": "जांच का नाम",
        "prescribed_by": "रेफर करने वाले डॉक्टर",
        "sample_type": "सैंपल का प्रकार",
        "status": "लैब स्थिति",
        "actions": "कार्यवाही",
        "checkin_sample": "सैंपल स्वीकार करें",
        "enter_results": "परिणाम दर्ज करें",
        "view_report": "रिपोर्ट देखें"
      },
      "parameter_entry": {
        "title": "जांच परिणाम व मानक सीमा प्रविष्टि",
        "test_name": "जांच: {name}",
        "parameter_col": "बायोमार्कर पैरामीटर",
        "value_col": "प्राप्त मान",
        "unit_col": "इकाई",
        "reference_col": "सामान्य संदर्भ सीमा",
        "evaluation_col": "क्लिनिकल स्थिति",
        "technician_notes": "तकनीशियन की टिप्पणी",
        "anti_self_approval_note": "सुरक्षा नियम: लैब तकनीशियन स्वयं द्वारा दर्ज रिपोर्ट को स्वीकृत नहीं कर सकते। मुख्य पैथोलॉजिस्ट का हस्ताक्षर अनिवार्य है।",
        "submit_btn": "मुख्य पैथोलॉजिस्ट को प्रस्तुत करें"
      },
      "review": {
        "title": "पैथोलॉजिस्ट समीक्षा व डिजिटल सत्यापन",
        "subtitle": "तकनीशियन द्वारा दर्ज परिणामों की समीक्षा करें और डिजिटल हस्ताक्षर करें।",
        "approve_btn": "मंजूर करें व रिपोर्ट जारी करें",
        "reject_btn": "अस्वीकार करें व पुनः जांच कराएं",
        "supervisor_badge": "NABL प्रमाणित पैथोलॉजिस्ट सत्यापन"
      }
    },
    "admin": {
      "overview": {
        "title": "प्लेटफ़ॉर्म प्रशासन व शासन",
        "subtitle": "अस्पताल सत्यापन, विनियामक अनुपालन और ऑडिट लॉग विश्लेषण।",
        "total_hospitals": "पंजीकृत अस्पताल",
        "active_doctors": "सक्रिय डॉक्टर",
        "consultations_today": "आज संपन्न परामर्श",
        "abdm_status": "ABDM सैंडबॉक्स ब्रिज स्थिति",
        "security_status": "प्लेटफ़ॉर्म सुरक्षा: सामान्य (NOMINAL)",
        "completed_today": "आज पूर्ण",
        "patients_waiting": "प्रतीक्षारत मरीज",
        "active_opd_sessions": "सक्रिय ओपीडी सत्र"
      },
      "hospitals": {
        "title": "अस्पताल सत्यापन व खाता प्रबंधन",
        "invite_title": "नया अस्पताल खाता तैयार करें",
        "hospital_name": "अस्पताल संस्था का नाम",
        "city": "शहर / जिला",
        "email": "अधीक्षक आधिकारिक ईमेल",
        "phone": "आधिकारिक फोन नंबर",
        "invite_btn": "सक्रियण टोकन जारी करें",
        "pending_review_title": "समीक्षाधीन अस्पताल सत्यापन",
        "license_no": "क्लिनिकल एस्टेब्लिशमेंट पंजीकरण संख्या",
        "nabh_status": "NABH मान्यता स्थिति",
        "review_docs_btn": "दस्तावेज़ों की समीक्षा करें",
        "approve_btn": "सत्यापित स्थिति प्रदान करें",
        "reject_btn": "अस्वीकार करें"
      },
      "audit": {
        "title": "अपरिवर्तनीय सुरक्षा व सहमति ऑडिट लॉग",
        "subtitle": "अस्पतालों के बीच डेटा साझाकरण और प्रशासनिक कार्यों का सुरक्षित रिकॉर्ड।",
        "timestamp": "समय",
        "actor": "कार्यकर्ता",
        "action": "सुरक्षा घटना",
        "target": "संसाधन",
        "status": "परिणाम",
        "hipaa_notice": "डिजिटल पर्सनल डेटा प्रोटेक्शन एक्ट और ABDM दिशानिर्देशों के अनुरूप"
      }
    },
    "notifications": {
      "title": "सूचना केंद्र व क्लीनिक अलर्ट",
      "mark_all_read": "सभी को पढ़ा हुआ चिह्नित करें",
      "unread_count": "{count} नए अलर्ट",
      "empty": "आपके पास कोई अपठित सूचना नहीं है।",
      "types": {
        "queue_token": "ओपीडी कतार टोकन जारी",
        "appointment": "अपॉइंटमेंट की पुष्टि हुई",
        "lab_booking": "लैब बुकिंग की पुष्टि हुई",
        "lab_approved": "डायग्नोस्टिक रिपोर्ट तैयार है",
        "pharmacy_order": "दवा का ऑर्डर भेजा गया",
        "consent_request": "डेटा साझाकरण का अनुरोध",
        "consent_granted": "मरीज ने डेटा अनुमति प्रदान की",
        "emergency_sos": "आपातकालीन सहायता अलर्ट भेजा गया"
      }
    },
    "forms": {
      "validation": {
        "required": "यह फ़ील्ड अनिवार्य है।",
        "invalid_email": "कृपया एक मान्य ईमेल दर्ज करें।",
        "invalid_phone": "कृपया 10 अंकों का वैध मोबाइल नंबर दर्ज करें।",
        "select_doctor": "कृपया एक चिकित्सक का चयन करें।",
        "select_department": "कृपया एक विभाग का चयन करें।",
        "enter_patient_name": "मरीज का नाम अनिवार्य है।"
      }
    },
    "errors": {
      "ERR_AUTH_FORBIDDEN": "सुरक्षा उल्लंघन: आपको इस कार्य को करने की अनुमति नहीं है।",
      "ERR_CONSENT_REQUIRED": "डेटा साझाकरण अवरुद्ध: मरीज की अनुमति प्राप्त नहीं है।",
      "ERR_SELF_APPROVAL_BLOCKED": "सुरक्षा नियम: लैब तकनीशियन स्वयं की रिपोर्ट को स्वीकृत नहीं कर सकते।",
      "ERR_PUBLIC_REG_BLOCKED": "सीधा सार्वजनिक पंजीकरण बंद है। अस्पताल खाते केवल व्यवस्थापक द्वारा बनाए जा सकते हैं।",
      "ERR_KIOSK_DISABLED": "कियोस्क पंजीकरण वर्तमान में अस्पताल प्रशासन द्वारा बंद किया गया है।",
      "ERR_NETWORK": "नेटवर्क त्रुटि: सर्वर से संपर्क नहीं हो पा रहा है। ऑफलाइन मोड में कार्य जारी है।"
    }
  }
};

  async function loadLocales() {
    // Optionally load additional regional languages dynamically if available
    for (const l of ['ur', 'ta', 'kn', 'ml', 'mr', 'bn', 'or']) {
      try {
        const res = await fetch('/locales/' + l + '.json');
        if (res.ok) {
          locales[l] = await res.json();
        }
      } catch (e) {
        // Fallback to embedded
      }
    }
  }

  /**
   * Resolve translation with namespace support
   * Supports:
   *   t("patient:dashboard.welcome")
   *   t("patient.dashboard.welcome")
   *   t("common.buttons.save")
   */
  function t(keyPath, params = {}, lang = currentLang) {
    if (!keyPath || typeof keyPath !== 'string') return '';

    const activeDict = locales[lang] || locales['en'] || {};
    const fallbackDict = locales['en'] || {};

    let cleanKey = keyPath;
    let namespace = null;

    if (keyPath.includes(':')) {
      const parts = keyPath.split(':');
      namespace = parts[0];
      cleanKey = parts[1];
    }

    let val = resolveFromDict(activeDict, namespace, cleanKey);
    if (val === undefined && lang !== 'en') {
      val = resolveFromDict(fallbackDict, namespace, cleanKey);
    }

    if (val === undefined) {
      if (!loggedMissingKeys.has(keyPath)) {
        loggedMissingKeys.add(keyPath);
        console.warn('[i18n] Missing translation key: "' + keyPath + '" in language "' + lang + '".');
      }
      val = formatFallback(cleanKey);
    }

    if (typeof val === 'string' && params && typeof params === 'object') {
      for (const [k, v] of Object.entries(params)) {
        val = val.replace(new RegExp('{' + k + '}', 'g'), v);
      }
    }

    return val;
  }

  function resolveFromDict(dict, namespace, pathStr) {
    if (!dict) return undefined;
    const parts = pathStr.split('.');

    // Case 1: Explicit namespace provided
    if (namespace && dict[namespace]) {
      let cur = dict[namespace];
      for (const p of parts) {
        if (cur && cur[p] !== undefined) cur = cur[p];
        else return undefined;
      }
      return cur;
    }

    // Case 2: First part of path is namespace (e.g. "common.buttons.save")
    if (parts.length > 1 && dict[parts[0]]) {
      let cur = dict[parts[0]];
      for (let i = 1; i < parts.length; i++) {
        if (cur && cur[parts[i]] !== undefined) cur = cur[parts[i]];
        else {
          cur = undefined;
          break;
        }
      }
      if (cur !== undefined) return cur;
    }

    // Case 3: Search within common namespace
    if (dict.common) {
      let cur = dict.common;
      for (const p of parts) {
        if (cur && cur[p] !== undefined) cur = cur[p];
        else {
          cur = undefined;
          break;
        }
      }
      if (cur !== undefined) return cur;
    }

    // Case 4: Root level lookup
    let cur = dict;
    for (const p of parts) {
      if (cur && cur[p] !== undefined) cur = cur[p];
      else return undefined;
    }
    return cur;
  }

  function useTranslation(ns) {
    return {
      t: (k, p) => t(ns ? ns + ':' + k : k, p),
      i18n: window.i18n
    };
  }

  function translateStatus(statusCode) {
    if (!statusCode) return '';
    const norm = String(statusCode).toLowerCase().trim().replace(/\s+/g, '_');
    const key = 'common.status.' + norm;
    const res = t(key);
    if (res !== key) return res;
    // Map known variations
    const map = {
      'confirmed': t('common.status.confirmed'),
      'pending': t('common.status.pending'),
      'waiting': t('common.status.waiting'),
      'in_consultation': t('common.status.in_consultation'),
      'in_progress': t('common.status.in_progress'),
      'completed': t('common.status.completed'),
      'cancelled': t('common.status.cancelled'),
      'delayed': t('common.status.delayed'),
      'no_show': t('common.status.no_show'),
      'verified': t('common.status.verified'),
      'unverified': t('common.status.unverified'),
      'active': t('common.status.active'),
      'inactive': t('common.status.inactive'),
      'normal': t('common.status.normal'),
      'borderline': t('common.status.borderline'),
      'critical': t('common.status.critical'),
      'urgent': t('common.status.urgent'),
      'paid': t('common.status.paid'),
      'unpaid': t('common.status.unpaid'),
      'pending_approval': t('common.status.pending_approval'),
      'finalized': t('common.status.finalized'),
      'collection_pending': t('common.status.collection_pending')
    };
    return map[norm] || statusCode;
  }

  function translateError(errorCode) {
    if (!errorCode) return t('common.general.error');
    const key = 'errors.' + errorCode;
    const res = t(key);
    return res !== key ? res : (t('errors.ERR_NETWORK') || errorCode);
  }

  function translateNotification(type) {
    if (!type) return '';
    const norm = String(type).toLowerCase().trim();
    const key = 'notifications.types.' + norm;
    const res = t(key);
    return res !== key ? res : type;
  }

  function applyTranslations() {
    if (isApplyingTranslations) return;
    isApplyingTranslations = true;

    try {
      const langObj = SUPPORTED_LANGUAGES.find(l => l.code === currentLang) || SUPPORTED_LANGUAGES[0];

      document.documentElement.dir = langObj.dir || 'ltr';
      document.documentElement.lang = langObj.code;

      if (langObj.dir === 'rtl') {
        document.body.classList.add('rtl-layout');
      } else {
        document.body.classList.remove('rtl-layout');
      }

      // 1. Text elements with data-i18n
      document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (key) {
          const translated = t(key);
          if (translated) {
            // Preserve icon if inside element
            const icon = el.querySelector('i[data-lucide], svg.lucide');
            if (icon) {
              const clone = icon.cloneNode(true);
              el.innerHTML = '';
              el.appendChild(clone);
              el.appendChild(document.createTextNode(' ' + translated));
            } else {
              el.innerText = translated;
            }
          }
        }
      });

      // 2. HTML elements with data-i18n-html
      document.querySelectorAll('[data-i18n-html]').forEach(el => {
        const key = el.getAttribute('data-i18n-html');
        if (key) {
          el.innerHTML = t(key);
        }
      });

      // 3. Placeholders
      document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (key) {
          el.setAttribute('placeholder', t(key));
        }
      });

      // 4. Title / Tooltip
      document.querySelectorAll('[data-i18n-title]').forEach(el => {
        const key = el.getAttribute('data-i18n-title');
        if (key) {
          el.setAttribute('title', t(key));
        }
      });

      // Synchronize language dropdowns
      document.querySelectorAll('#lang-select, #ai-lang-select, .lang-select-dropdown').forEach(sel => {
        if (sel.value !== currentLang) {
          sel.value = currentLang;
        }
      });

      // Refresh icons
      if (window.lucide && window.lucide.createIcons) {
        window.lucide.createIcons();
      }

      // Trigger all change listeners
      listeners.forEach(fn => {
        try { fn(currentLang); } catch (e) { console.error('i18n listener error:', e); }
      });

      window.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang: currentLang, dir: langObj.dir } }));
    } finally {
      isApplyingTranslations = false;
    }
  }

  function setLanguage(langCode) {
    const matched = SUPPORTED_LANGUAGES.find(l => l.code === langCode);
    if (!matched) return;
    currentLang = langCode;
    localStorage.setItem('mediverse_lang', langCode);
    applyTranslations();
  }

  function onLanguageChange(fn) {
    if (typeof fn === 'function' && !listeners.includes(fn)) {
      listeners.push(fn);
    }
  }

  function getCurrentLanguage() {
    return currentLang;
  }

  function getLanguageMetadata(code = currentLang) {
    return SUPPORTED_LANGUAGES.find(l => l.code === code) || SUPPORTED_LANGUAGES[0];
  }

  async function init() {
    await loadLocales();
    applyTranslations();
  }

  window.i18n = {
    init,
    t,
    useTranslation,
    setLanguage,
    getCurrentLanguage,
    getLanguageMetadata,
    applyTranslations,
    translateStatus,
    translateError,
    translateNotification,
    onLanguageChange,
    loadLocales,
    SUPPORTED_LANGUAGES
  };

  document.addEventListener('DOMContentLoaded', async () => {
    await loadLocales();
    applyTranslations();
  });
})(window);
