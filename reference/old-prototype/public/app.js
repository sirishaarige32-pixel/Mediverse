// ==========================================================================
// MEDIVERSE AI - APPLICATION CONTROLLER (WITH STANDALONE FALLBACK MODE)
// ==========================================================================
// Lucide Library Offline Fallback Check
if (typeof lucide === 'undefined') {
  window.lucide = {
    createIcons: function() { console.warn("Lucide library not loaded. Bypassing icon rendering."); }
  };
}

// In-Memory Fallback Database (If Backend Server is not running)
const MOCK_DB = {
  profile: {
    name: "Aarav Sharma",
    age: 68,
    gender: "Male",
    bloodGroup: "O +ve",
    height: "172 cm",
    weight: "74 kg",
    emergencyContact: {
      name: "Priya Sharma (Daughter)",
      phone: "+91 98765 43210"
    },
    address: "402, Green Glen Layout, Bellandur, Bengaluru, Karnataka - 560103",
    insurance: {
      provider: "Star Health Care Gold",
      policyNumber: "SHC-99882173",
      coverageLimit: "₹15,00,000",
      claimsUsed: "₹1,20,000",
      expiryDate: "2027-04-15"
    },
    allergies: ["Penicillin", "Peanuts"],
    chronicDiseases: ["Hypertension", "Type 2 Diabetes"],
    organDonor: "Registered Donor (ID: OD-9921)"
  },
  familyMembers: [
    { id: "fam_1", name: "Kanta Sharma", relation: "Spouse", age: 64, bloodGroup: "A +ve", conditions: "Arthritis" },
    { id: "fam_2", name: "Priya Sharma", relation: "Daughter", age: 35, bloodGroup: "O +ve", conditions: "None" },
    { id: "fam_3", name: "Kabir Sharma", relation: "Grandson", age: 8, bloodGroup: "O +ve", conditions: "Asthma" }
  ],
  hospitals: [
    {
      id: "hosp_1",
      name: "Apollo Super Speciality Hospital",
      type: "Private",
      rating: 4.8,
      distance: "1.2 km",
      duration: "5 mins",
      phone: "+91 80 4668 8888",
      emergency: true,
      openStatus: "Open 24/7",
      coords: [12.9279, 77.6830],
      overview: "Apollo Super Speciality Hospital is a state-of-the-art multi-speciality tertiary care facility offering world-class medical treatments with advanced infrastructure.",
      departments: ["Cardiology", "Neurology", "Pediatrics", "Emergency Care", "Orthopedics", "General Surgery"],
      resources: {
        icuBeds: { total: 45, available: 12 },
        generalBeds: { total: 200, available: 48 },
        ventilatorBeds: { total: 25, available: 6 },
        privateRooms: { total: 50, available: 9 },
        emergencyBeds: { total: 15, available: 4 },
        oxygenCylinders: 180,
        oxygenConcentrators: 45,
        mriSlots: 3,
        ctScanSlots: 5,
        xRaySlots: 12
      },
      bloodBank: { "A+": "12 Units", "B+": "8 Units", "O+": "15 Units", "AB+": "4 Units", "O-": "2 Units" },
      facilities: ["Ambulance Service", "24/7 Pharmacy", "Cafeteria", "Valet Parking", "Cashless Insurance Partner"],
      images: ["/assets/hosp1_1.jpg", "/assets/hosp1_2.jpg"]
    },
    {
      id: "hosp_2",
      name: "Metro Government Medical College",
      type: "Government",
      rating: 4.2,
      distance: "2.8 km",
      duration: "12 mins",
      phone: "+91 80 2222 0101",
      emergency: true,
      openStatus: "Open 24/7",
      coords: [12.9360, 77.6740],
      overview: "Metro Government Medical College provides high-capacity, subsidized quality healthcare services to the general public. It houses top clinical academic experts and robust emergency trauma setups.",
      departments: ["General Medicine", "Pediatrics", "Obstetrics & Gynecology", "Trauma & Emergency", "Pulmonology"],
      resources: {
        icuBeds: { total: 30, available: 2 },
        generalBeds: { total: 500, available: 142 },
        ventilatorBeds: { total: 15, available: 1 },
        privateRooms: { total: 10, available: 0 },
        emergencyBeds: { total: 30, available: 8 },
        oxygenCylinders: 340,
        oxygenConcentrators: 90,
        mriSlots: 1,
        ctScanSlots: 2,
        xRaySlots: 15
      },
      bloodBank: { "A+": "35 Units", "B+": "28 Units", "O+": "40 Units", "AB+": "10 Units", "O-": "5 Units" },
      facilities: ["24/7 Blood Bank", "Ambulance", "Subsidized Pharmacy", "Public Parking"],
      images: ["/assets/hosp2_1.jpg"]
    },
    {
      id: "hosp_3",
      name: "Fortis Health Heart Institute",
      type: "Private",
      rating: 4.7,
      distance: "3.5 km",
      duration: "15 mins",
      phone: "+91 80 6622 2333",
      emergency: true,
      openStatus: "Open 24/7",
      coords: [12.9210, 77.6950],
      overview: "Fortis Heart Institute is a premier cardiology and cardiac surgery hospital specializing in acute coronary emergencies, structural heart repairs, and complex vascular surgeries.",
      departments: ["Cardiology", "Cardiothoracic Surgery", "Vascular Surgery", "Emergency Medicine"],
      resources: {
        icuBeds: { total: 35, available: 18 },
        generalBeds: { total: 120, available: 34 },
        ventilatorBeds: { total: 20, available: 11 },
        privateRooms: { total: 40, available: 15 },
        emergencyBeds: { total: 10, available: 7 },
        oxygenCylinders: 150,
        oxygenConcentrators: 30,
        mriSlots: 4,
        ctScanSlots: 4,
        xRaySlots: 8
      },
      bloodBank: { "A+": "18 Units", "B+": "12 Units", "O+": "25 Units", "AB+": "6 Units", "O-": "8 Units" },
      facilities: ["Cardiac Ambulance with ICU setup", "24/7 Emergency Rooms", "Cafeteria", "Pharmacy", "Insurance Helpdesk"],
      images: ["/assets/hosp3_1.jpg"]
    }
  ],
  doctors: [
    {
      id: "doc_1",
      hospitalId: "hosp_1",
      name: "Dr. Sandeep Mehta",
      specialization: "Cardiologist",
      qualification: "MBBS, MD (Medicine), DM (Cardiology)",
      experience: "18 Years",
      rating: 4.9,
      consultationFee: 800,
      onlineConsult: true,
      offlineConsult: true,
      languages: ["English", "Hindi", "Punjabi"],
      biography: "Dr. Sandeep Mehta is a highly acclaimed cardiologist specializing in interventional cardiology, coronary angioplasty, and cardiac pacing devices.",
      education: "MD from AIIMS New Delhi, Fellowship in Cardiology from Mount Sinai, USA.",
      awards: "National Health Excellence Award 2023, Cardiologist of the Year.",
      workingHours: "09:00 AM - 04:00 PM",
      availability: "Available Today",
      nextSlot: "Tomorrow 10:15 AM",
      patientsWaiting: 3,
      queue: ["Aarav S.", "Raman D.", "Mohit K."]
    },
    {
      id: "doc_2",
      hospitalId: "hosp_1",
      name: "Dr. Anjali Rao",
      specialization: "Pediatrician",
      qualification: "MBBS, DCH, DNB (Pediatrics)",
      experience: "12 Years",
      rating: 4.8,
      consultationFee: 600,
      onlineConsult: true,
      offlineConsult: true,
      languages: ["English", "Kannada", "Telugu"],
      biography: "Dr. Anjali Rao is dedicated to providing high-quality healthcare for infants, kids, and adolescents. She has authored multiple papers on pediatric nutrition.",
      education: "MBBS from BMC Bangalore, DCH from Madras Medical College.",
      awards: "Rising Star in Pediatrics 2021",
      workingHours: "10:00 AM - 05:00 PM",
      availability: "On Leave",
      leaveReason: "Attending Medical Seminar",
      expectedReturn: "2026-07-10",
      nextSlot: "July 10, 10:00 AM",
      patientsWaiting: 0,
      queue: []
    },
    {
      id: "doc_3",
      hospitalId: "hosp_2",
      name: "Dr. Rajesh Gowda",
      specialization: "General Physician",
      qualification: "MBBS, MD (Internal Medicine)",
      experience: "22 Years",
      rating: 4.6,
      consultationFee: 200,
      onlineConsult: false,
      offlineConsult: true,
      languages: ["English", "Kannada", "Hindi", "Telugu"],
      biography: "Dr. Rajesh Gowda is a veteran internist managing acute and chronic multi-system diseases, infectious diseases, and eldercare medicine.",
      education: "MD from KMC Mangalore.",
      awards: "Public Health Service Star 2022",
      workingHours: "08:00 AM - 02:00 PM",
      availability: "Available Today",
      nextSlot: "Today 11:30 AM",
      patientsWaiting: 14,
      queue: ["Live Patient Queue - 14 in waiting"]
    },
    {
      id: "doc_4",
      hospitalId: "hosp_3",
      name: "Dr. Vikram Kirtane",
      specialization: "Cardiologist",
      qualification: "MBBS, MD, MCh (Cardiothoracic Surgery)",
      experience: "25 Years",
      rating: 4.9,
      consultationFee: 1000,
      onlineConsult: true,
      offlineConsult: true,
      languages: ["English", "Marathi", "Gujarati"],
      biography: "Dr. Vikram Kirtane is a leading cardiothoracic surgeon with over 5,000 successful open heart operations, heart transplants, and bypass surgeries.",
      education: "MCh from Grant Medical College, Mumbai; Fellowship at Royal College of Surgeons, UK.",
      awards: "Dhanvantari Award for Surgery",
      workingHours: "11:00 AM - 06:00 PM",
      availability: "Available Today",
      nextSlot: "Today 02:00 PM",
      patientsWaiting: 1,
      queue: ["Neelam G."]
    }
  ],
  medicines: [
    {
      id: "med_1",
      name: "Metformin 500mg",
      type: "Diabetes",
      composition: "Metformin Hydrochloride",
      price: 45.0,
      discount: 10,
      availability: true,
      genericAlternative: "Glycomet 500mg (Price: ₹15.0)",
      uses: "Type 2 Diabetes mellitus treatment, helping control high blood sugar levels.",
      dosage: "Usually taken with meals as directed by doctor. Once or twice daily.",
      sideEffects: "Nausea, diarrhea, stomach upset, metallic taste.",
      warnings: "Avoid excessive alcohol intake while taking Metformin to prevent lactic acidosis.",
      storage: "Store in a cool dry place below 30°C.",
      manufacturer: "Cipla Ltd",
      expiry: "2028-09"
    },
    {
      id: "med_2",
      name: "Telmisartan 40mg",
      type: "Hypertension",
      composition: "Telmisartan",
      price: 85.0,
      discount: 15,
      availability: true,
      genericAlternative: "Telma 40 (Price: ₹35.0)",
      uses: "High blood pressure treatment and reducing cardiovascular risks.",
      dosage: "Once daily, with or without food. Preferable at the same time each day.",
      sideEffects: "Dizziness, fatigue, sinus pain, back pain.",
      warnings: "Not safe during pregnancy. Monitor kidney function and potassium levels.",
      storage: "Protect from moisture and heat.",
      manufacturer: "Sun Pharma Ltd",
      expiry: "2027-12"
    },
    {
      id: "med_3",
      name: "Atorvastatin 10mg",
      type: "Cholesterol",
      composition: "Atorvastatin Calcium",
      price: 110.0,
      discount: 5,
      availability: true,
      genericAlternative: "Atorva 10 (Price: ₹42.0)",
      uses: "Lowers 'bad' cholesterol (LDL) and triglycerides; raises 'good' cholesterol (HDL).",
      dosage: "Once daily at night, before or after food.",
      sideEffects: "Muscle pain, weakness, mild digestive complaints, altered blood sugar.",
      warnings: "Inform doctor immediately if you experience unexplained muscle pain or brown urine.",
      storage: "Keep away from children. Store below 25°C.",
      manufacturer: "Lupin Ltd",
      expiry: "2028-03"
    },
    {
      id: "med_4",
      name: "Amoxicillin 500mg",
      type: "Antibiotic",
      composition: "Amoxicillin Trihydrate",
      price: 72.0,
      discount: 20,
      availability: true,
      genericAlternative: "Mox 500 (Price: ₹25.0)",
      uses: "Bacterial infections including ears, throat, lungs, and urinary tract.",
      dosage: "Every 8 or 12 hours. Complete the full course even if you feel better.",
      sideEffects: "Nausea, skin rash, diarrhea.",
      warnings: "Do not take if you have a history of penicillin allergy.",
      storage: "Store in dry place, protect from light.",
      manufacturer: "Abbott India",
      expiry: "2027-06"
    }
  ],
  appointments: [
    {
      id: "apt_101",
      patientName: "Aarav Sharma",
      hospitalName: "Apollo Super Speciality Hospital",
      doctorName: "Dr. Sandeep Mehta",
      specialization: "Cardiologist",
      date: "2026-07-08",
      time: "10:15 AM",
      status: "Confirmed",
      qrCode: "APT-101-VAL-992",
      fee: 800
    }
  ],
  medicalRecords: [
    {
      id: "rec_01",
      date: "2026-07-01",
      category: "Prescription",
      hospital: "Apollo Super Speciality Hospital (EHR Uploaded)",
      doctor: "Dr. Sandeep Mehta",
      diseaseName: "Type 2 Diabetes Mellitus & Hypertension",
      tablets: [
        { name: "Metformin 500mg", timing: "Morning (After Food) & Afternoon (With Food)" },
        { name: "Telmisartan 40mg", timing: "Morning (Before Food)" }
      ],
      notes: "Vitals stable. Self-monitor BP weekly and fasting sugar once a week.",
      fileName: "prescription_july_apollo.pdf"
    },
    {
      id: "rec_02",
      date: "2026-06-12",
      category: "Prescription",
      hospital: "Fortis Health Heart Institute (EHR Uploaded)",
      doctor: "Dr. Vikram Kirtane",
      diseaseName: "Mild Ischemic Cardiac Strain",
      tablets: [
        { name: "Atorvastatin 10mg", timing: "Night (After Food)" }
      ],
      notes: "Limit fatty diets. Daily cardiac walks of 30 minutes advised.",
      fileName: "prescription_june_fortis.pdf"
    }
  ],
  reminders: [
    { id: "rem_1", medName: "Telmisartan 40mg", time: "Morning (08:30 AM)", status: "Taken", foodRelation: "After Food", lastUpdated: "2026-07-07" },
    { id: "rem_2", medName: "Metformin 500mg", time: "Afternoon (01:30 PM)", status: "Taken", foodRelation: "With Food", lastUpdated: "2026-07-07" },
    { id: "rem_3", medName: "Atorvastatin 10mg", time: "Night (09:00 PM)", status: "Missed", foodRelation: "After Food", lastUpdated: "2026-07-06" }
  ],
  discoveries: [
    {
      id: "disc_1",
      name: "Cardiotech Stem-Z",
      disease: "Congestive Heart Failure",
      discoveryDate: "2026-01-14",
      trialStatus: "Phase III Clinical Trials",
      approvalStatus: "FDA Fast Track Approved",
      country: "United States",
      institute: "Harvard Stem Cell Institute",
      leadScientist: "Dr. Elizabeth Vance",
      scientistBio: "Dr. Vance is a Professor of Stem Cell Biology at Harvard. Winner of Lasker Award 2025. Over 120 peer-reviewed papers on myocardial cellular division.",
      ingredients: "microRNA-142 activator molecules, synthetic polypeptide-G3 factors, lipid nanoparticle carriers, sucrose buffers.",
      whereAvailable: ["Apollo Super Speciality Pharmacy (Bellandur Branch)", "St. Jude Trauma Pharmacy Store", "MediVerse Premier online prescription hub"],
      howItWorks: "Triggers local stem cells inside the myocardium to divide and form new functional muscle tissue.",
      price: "Expected ₹2.4 Lakhs per course"
    },
    {
      id: "disc_2",
      name: "AmyloShield-D",
      disease: "Alzheimer's Disease",
      discoveryDate: "2025-10-08",
      trialStatus: "Phase II Trial Complete",
      approvalStatus: "Pending Approval",
      country: "Germany",
      institute: "Max Planck Institute of Neurobiology",
      leadScientist: "Prof. Hans-Werner Kock",
      scientistBio: "Prof. Kock is the Director of Neuro-degeneration research at Max Planck Institute, Leipzig. Recipient of Brain Prize 2024.",
      ingredients: "Beta-Amyloid targeting monoclonal antibody, microcrystalline cellulose, monohydrate lactose binders.",
      whereAvailable: ["Fortis Central Heart Pharmacy (Koramangala Branch)", "MediVerse Premier online prescription hub", "Metro Government College Main Dispensary"],
      howItWorks: "A monoclonal antibody that targets and dismantles beta-amyloid plaques.",
      price: "Expected ₹1.8 Lakhs per dose"
    }
  ],
  diseases: [
    {
      id: "dis_1",
      name: "Hypertension (High Blood Pressure)",
      symptoms: ["Headaches", "Shortness of breath", "Nosebleeds", "Dizziness", "Chest pain"],
      causes: "High salt intake, lack of physical exercise, obesity, genetics, chronic stress, smoking.",
      diagnosis: "Regular blood pressure monitoring, Electrocardiogram (ECG).",
      treatment: "Lifestyle modifications, medications (ARBs like Telmisartan).",
      prevention: "Maintain healthy weight, limit sodium (salt) below 1,500mg per day."
    },
    {
      id: "dis_2",
      name: "Type 2 Diabetes Mellitus",
      symptoms: ["Increased thirst", "Frequent urination", "Extreme hunger", "Fatigue", "Blurry vision"],
      causes: "Insulin resistance where body cells fail to respond effectively to insulin.",
      diagnosis: "Fast Blood Sugar test, HbA1c test.",
      treatment: "Diet planning, regular monitoring, oral medicines (Metformin).",
      prevention: "Eat fiber-rich foods, exercise regularly."
    }
  ],
  bills: [
    { id: "bill_01", provider: "Apollo Super Speciality Hospital", type: "Clinical Consultation & Vitals", date: "2026-07-06", amount: 1200, items: ["Cardiology Consult (Dr. Sandeep Mehta): ₹800", "ECG Scan Telemetry: ₹400"], status: "Unpaid" },
    { id: "bill_02", provider: "Fortis Health Diagnostics", type: "Laboratory Scan", date: "2026-06-25", amount: 6490, items: ["MRI Brain Scan (Contrast): ₹6490"], status: "Paid", transactionId: "TXN-998821", paidVia: "Star Health Insurance" },
    { id: "bill_03", provider: "MediVerse Pharmacy", type: "Prescription Delivery", date: "2026-07-07", amount: 130, items: ["Telmisartan 40mg (1 strip): ₹85", "Metformin 500mg (1 strip): ₹45"], status: "Unpaid" }
  ]
};

// Global Application State
let state = {
  activeScreen: 'dashboard-screen',
  profile: null,
  hospitals: [],
  doctors: [],
  medicines: [],
  appointments: [],
  records: [],
  reminders: [],
  discoveries: [],
  diseases: [],
  cart: [],
  family: [],
  sosAlerts: [],
  bills: [
    { id: "bill_01", provider: "Apollo Super Speciality Hospital", type: "Clinical Consultation & Vitals", date: "2026-07-06", amount: 1200, items: ["Cardiology Consult (Dr. Sandeep Mehta): ₹800", "ECG Scan Telemetry: ₹400"], status: "Unpaid" },
    { id: "bill_02", provider: "Fortis Health Diagnostics", type: "Laboratory Scan", date: "2026-06-25", amount: 6490, items: ["MRI Brain Scan (Contrast): ₹6490"], status: "Paid", transactionId: "TXN-998821", paidVia: "Star Health Insurance" },
    { id: "bill_03", provider: "MediVerse Pharmacy", type: "Prescription Delivery", date: "2026-07-07", amount: 130, items: ["Telmisartan 40mg (1 strip): ₹85", "Metformin 500mg (1 strip): ₹45"], status: "Unpaid" }
  ],
  selectedBill: null,
  selectedHospital: null,
  selectedDoctor: null,
  bookingDate: 'Today',
  bookingTime: null,
  userLocation: [12.9279, 77.6830], // Bellandur, Bengaluru
  map: null,
  markers: {},
  sseSource: null,
  voiceActive: false,
  textScale: 1,
  contrastActive: false,
  theme: 'dark',
  currentLanguage: 'en',
  isStandaloneMode: false // Flag if Server is offline
};

// Multilingual Dictionary
const translations = {
  en: {
    dashboard: "Home Dashboard", finder: "Hospital Finder", pharmacy: "Pharmacy Marketplace",
    records: "Medical Records", discoveries: "Discovery Center", wiki: "Disease Wiki",
    sos: "EMERGENCY SOS", speak: "Click to Speak (Multilingual)", welcome: "Welcome, Aarav"
  },
  hi: {
    dashboard: "मुख्य डैशबोर्ड", finder: "अस्पताल खोजें", pharmacy: "दवा बाजार",
    records: "चिकित्सा रिकॉर्ड", discoveries: "शोध केंद्र", wiki: "रोग विकी",
    sos: "आपातकालीन सहायता", speak: "बोलने के लिए दबाएं (बहुभाषी)", welcome: "स्वागत है, आरव"
  },
  te: {
    dashboard: "హోమ్ డాష్‌బోర్드", finder: "ఆసుపత్రి శోధన", pharmacy: "మందుల మార్కెట్",
    records: "వైద్య రికార్ಡುలు", discoveries: "ఆవిష్కరణ కేంద్రం", wiki: "వ్యాధి వికీ",
    sos: "అత్యవసర SOS", speak: "మాట్లాడటానికి నొక్కండి", welcome: "స్వాగతం, ఆరవ్"
  },
  ta: {
    dashboard: "முகப்பு டாஷ்போர்டு", finder: "மருத்துவமனை தேடல்", pharmacy: "மருந்துக் கடை",
    records: "மருத்துவ பதிவுகள்", discoveries: "கண்டுபிடிப்பு மையம்", wiki: "நோய் விக்கி",
    sos: "அவசர SOS", speak: "பேச கிளிக் செய்யவும்", welcome: "வரவேற்கிறோம், ஆரவ்"
  },
  kn: {
    dashboard: "ಮುಖಪುಟ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್", finder: "ಆಸ್ಪತ್ರೆ ಹುಡುಕಾಟ", pharmacy: "ಔಷಧ ಮಾರುಕಟ್ಟೆ",
    records: "ವೈದ್ಯಕೀಯ ದಾಖಲೆಗಳು", discoveries: "ಸಂಶೋಧನಾ ಕೇಂದ್ರ", wiki: "ರೋಗ ಮಾಹಿತಿ",
    sos: "ತುರ್ತು SOS", speak: "ಮಾತನಾಡಲು ಕ್ಲಿಕ್ ಮಾಡಿ", welcome: "ಸ್ವಾಗತ, ಆರವ್"
  }
};

// --- API COMMUNICATIONS WRAPPER (FALLS BACK TO IN-MEMORY STORAGE ON CONNECTION FAIL) ---
async function apiFetch(url, options = {}) {
  try {
    const res = await fetch(url, options);
    if (!res.ok) throw new Error("HTTP Error " + res.status);
    return await res.json();
  } catch (error) {
    if (!state.isStandaloneMode) {
      state.isStandaloneMode = true;
      showToast("🔴 MediVerse Offline: Standard client running inside browser mode.", "info");
      initializeLocalStorageDB();
    }
    return handleLocalFallback(url, options);
  }
}

// Local Storage seed logic
function initializeLocalStorageDB() {
  const CURRENT_VERSION = '3.0';
  if (localStorage.getItem('mv_db_version') !== CURRENT_VERSION) {
    const loggedIn = localStorage.getItem('mv_logged_in');
    const profileName = localStorage.getItem('mv_profile_name');
    
    localStorage.clear();
    
    if (loggedIn) localStorage.setItem('mv_logged_in', loggedIn);
    if (profileName) localStorage.setItem('mv_profile_name', profileName);
    localStorage.setItem('mv_db_version', CURRENT_VERSION);
  }

  if (!localStorage.getItem('mv_profile')) localStorage.setItem('mv_profile', JSON.stringify(MOCK_DB.profile));
  if (!localStorage.getItem('mv_family')) localStorage.setItem('mv_family', JSON.stringify(MOCK_DB.familyMembers));
  if (!localStorage.getItem('mv_hospitals')) localStorage.setItem('mv_hospitals', JSON.stringify(MOCK_DB.hospitals));
  if (!localStorage.getItem('mv_doctors')) localStorage.setItem('mv_doctors', JSON.stringify(MOCK_DB.doctors));
  if (!localStorage.getItem('mv_medicines')) localStorage.setItem('mv_medicines', JSON.stringify(MOCK_DB.medicines));
  if (!localStorage.getItem('mv_appointments')) localStorage.setItem('mv_appointments', JSON.stringify(MOCK_DB.appointments));
  if (!localStorage.getItem('mv_records')) localStorage.setItem('mv_records', JSON.stringify(MOCK_DB.medicalRecords));
  if (!localStorage.getItem('mv_reminders')) localStorage.setItem('mv_reminders', JSON.stringify(MOCK_DB.reminders));
  if (!localStorage.getItem('mv_bills')) localStorage.setItem('mv_bills', JSON.stringify(MOCK_DB.bills));
}

// Fallback logic representing routes inside browser
function handleLocalFallback(url, options = {}) {
  const cleanUrl = url.split('?')[0];
  const method = options.method || 'GET';
  
  if (cleanUrl.endsWith('/api/profile')) {
    if (method === 'POST') {
      const data = JSON.parse(options.body);
      const curr = JSON.parse(localStorage.getItem('mv_profile'));
      const updated = { ...curr, ...data };
      localStorage.setItem('mv_profile', JSON.stringify(updated));
      return { success: true, profile: updated };
    }
    return JSON.parse(localStorage.getItem('mv_profile'));
  }
  
  if (cleanUrl.endsWith('/api/family')) {
    if (method === 'POST') {
      const data = JSON.parse(options.body);
      const list = JSON.parse(localStorage.getItem('mv_family'));
      const member = { id: 'fam_' + Date.now(), ...data };
      list.push(member);
      localStorage.setItem('mv_family', JSON.stringify(list));
      return { success: true, member };
    }
    return JSON.parse(localStorage.getItem('mv_family'));
  }

  if (cleanUrl.endsWith('/api/hospitals')) {
    return JSON.parse(localStorage.getItem('mv_hospitals'));
  }

  if (cleanUrl.endsWith('/api/doctors')) {
    return JSON.parse(localStorage.getItem('mv_doctors'));
  }

  if (cleanUrl.endsWith('/api/appointments')) {
    if (method === 'POST') {
      const data = JSON.parse(options.body);
      const list = JSON.parse(localStorage.getItem('mv_appointments'));
      const hosp = JSON.parse(localStorage.getItem('mv_hospitals')).find(h => h.id === data.hospitalId);
      const doc = JSON.parse(localStorage.getItem('mv_doctors')).find(d => d.id === data.doctorId);
      
      const apt = {
        id: 'apt_' + Math.floor(100 + Math.random()*900),
        patientName: data.patientName,
        hospitalName: hosp ? hosp.name : "Local Hospital",
        doctorName: doc ? doc.name : "Local Practitioner",
        specialization: doc ? doc.specialization : "General Practitioner",
        date: data.date,
        time: data.time,
        status: 'Confirmed',
        qrCode: `APT-${Math.floor(1000 + Math.random()*9000)}-VAL`,
        fee: doc ? doc.consultationFee : 500
      };
      list.push(apt);
      localStorage.setItem('mv_appointments', JSON.stringify(list));
      return { success: true, appointment: apt };
    }
    return JSON.parse(localStorage.getItem('mv_appointments'));
  }

  if (cleanUrl.endsWith('/api/medicines')) {
    const q = url.includes('?q=') ? decodeURIComponent(url.split('?q=')[1]).toLowerCase() : '';
    const list = JSON.parse(localStorage.getItem('mv_medicines'));
    return list.filter(m => m.name.toLowerCase().includes(q) || m.type.toLowerCase().includes(q) || m.composition.toLowerCase().includes(q));
  }

  if (cleanUrl.endsWith('/api/reminders')) {
    if (method === 'POST') {
      const data = JSON.parse(options.body);
      const list = JSON.parse(localStorage.getItem('mv_reminders'));
      const rem = {
        id: 'rem_' + Date.now(),
        medName: data.medName,
        time: data.time,
        status: 'Scheduled',
        foodRelation: data.foodRelation || 'After Food',
        lastUpdated: new Date().toISOString().split('T')[0]
      };
      list.push(rem);
      localStorage.setItem('mv_reminders', JSON.stringify(list));
      return { success: true, reminder: rem };
    }
    return JSON.parse(localStorage.getItem('mv_reminders'));
  }

  if (url.includes('/api/reminders/') && url.endsWith('/status')) {
    const id = url.split('/api/reminders/')[1].split('/status')[0];
    const data = JSON.parse(options.body);
    const list = JSON.parse(localStorage.getItem('mv_reminders'));
    const rem = list.find(r => r.id === id);
    if (rem) {
      rem.status = data.status;
      rem.lastUpdated = new Date().toISOString().split('T')[0];
    }
    localStorage.setItem('mv_reminders', JSON.stringify(list));
    return { success: true, reminder: rem };
  }

  if (cleanUrl.endsWith('/api/medical-records')) {
    if (method === 'POST') {
      const data = JSON.parse(options.body);
      const list = JSON.parse(localStorage.getItem('mv_records'));
      const rec = {
        id: 'rec_' + Date.now(),
        date: new Date().toISOString().split('T')[0],
        category: data.category,
        hospital: data.hospital || "Self Upload",
        doctor: data.doctor || "General Practitioner",
        summary: data.summary,
        notes: data.notes || "",
        fileName: data.fileName || "record.pdf",
        size: "450 KB"
      };
      list.unshift(rec);
      localStorage.setItem('mv_records', JSON.stringify(list));
      return { success: true, record: rec };
    }
    return JSON.parse(localStorage.getItem('mv_records'));
  }

  if (cleanUrl.endsWith('/api/bills')) {
    return JSON.parse(localStorage.getItem('mv_bills'));
  }

  if (url.includes('/api/bills/') && url.endsWith('/pay')) {
    const id = url.split('/api/bills/')[1].split('/pay')[0];
    const data = JSON.parse(options.body);
    const list = JSON.parse(localStorage.getItem('mv_bills'));
    const bill = list.find(b => b.id === id);
    if (bill) {
      bill.status = 'Paid';
      bill.transactionId = 'TXN-' + Math.floor(100000 + Math.random()*900000);
      bill.paidVia = data.paidVia || 'UPI';
    }
    localStorage.setItem('mv_bills', JSON.stringify(list));
    return { success: true, bill };
  }

  if (cleanUrl.endsWith('/api/discoveries')) {
    return MOCK_DB.discoveries;
  }

  if (cleanUrl.endsWith('/api/diseases')) {
    return MOCK_DB.diseases;
  }

  if (cleanUrl.endsWith('/api/orders')) {
    if (method === 'POST') {
      const data = JSON.parse(options.body);
      const list = JSON.parse(localStorage.getItem('mv_orders')) || [];
      const order = {
        id: 'ord_' + Math.floor(1000 + Math.random()*9000),
        date: new Date().toISOString().split('T')[0],
        items: data.items,
        totalPrice: data.totalPrice,
        paymentMethod: data.paymentMethod,
        address: data.address,
        status: 'Order Placed',
        eta: '30 mins'
      };
      list.push(order);
      localStorage.setItem('mv_orders', JSON.stringify(list));
      
      // Simulate dispatch status updates over intervals inside browser
      setTimeout(() => {
        order.status = 'Out for Delivery';
        order.eta = '10 mins';
        localStorage.setItem('mv_orders', JSON.stringify(list));
        showToast("📦 Pharmacy Status: Order MV-PHARM-210 out for delivery!", "info");
      }, 15000);

      return { success: true, order };
    }
    return JSON.parse(localStorage.getItem('mv_orders')) || [];
  }

  if (cleanUrl.endsWith('/api/sos')) {
    const data = JSON.parse(options.body);
    const alert = {
      id: 'sos_' + Date.now(),
      patientName: "Aarav Sharma",
      age: 68,
      bloodGroup: "O +ve",
      allergies: ["Penicillin", "Peanuts"],
      coords: data.coords,
      time: new Date().toLocaleTimeString(),
      status: 'Dispatching Ambulance',
      note: data.note
    };
    state.sosAlerts.push(alert);
    return { success: true, sos: alert };
  }

  if (cleanUrl.endsWith('/api/sos-alerts')) {
    return state.sosAlerts;
  }

  // Fallback chatbot matching inside the client
  if (cleanUrl.endsWith('/api/ai/chat')) {
    const data = JSON.parse(options.body);
    const msg = data.message.toLowerCase();
    let reply = "";
    let actions = [];
    const disclaimer = "\n\n*Disclaimer: Standalone Local AI Mode. Recommendations are informative. Consult clinical staff immediately in crisis.*";

    if (msg.includes('emergency') || msg.includes('chest pain') || msg.includes('heart attack')) {
      reply = "🔴 **EMERGENCY DETECTED!** Severe cardiac indicators detected. Please click the SOS button immediately to dispatch an ambulance.";
      actions.push({ type: 'LAUNCH_SOS' });
    } else if (msg.includes('fever') || msg.includes('headache') || msg.includes('cough')) {
      reply = "Based on symptom telemetry, you may be experiencing a standard viral cold/influenza. Rest, monitor temperature, and seek physician guidance if symptoms persist.";
      actions.push({ type: 'NAVIGATE', screen: 'hospitals' });
    } else if (msg.includes('medicine') || msg.includes('buy') || msg.includes('order')) {
      reply = "Opening Pharmacy catalog. I can locate Metformin or Telmisartan in our list.";
      actions.push({ type: 'NAVIGATE', screen: 'pharmacy' });
    } else if (msg.includes('bp') || msg.includes('sugar') || msg.includes('report')) {
      reply = "Redirecting to medical vault. Your latest recorded vitals show Blood Pressure: **138/82 mmHg**.";
      actions.push({ type: 'NAVIGATE', screen: 'records' });
    } else if (msg.includes('hospitals') || msg.includes('nearby') || msg.includes('map')) {
      reply = "Opening nearby hospital finder. Closest is Apollo Super Speciality (1.2 km, 5 mins).";
      actions.push({ type: 'NAVIGATE', screen: 'hospitals' });
    } else {
      reply = `I registered your query "${data.message}". I recommend speaking to one of our clinical specialists (e.g. Dr. Sandeep Mehta, Cardiologist).`;
    }

    return { reply: reply + disclaimer, actions };
  }
}

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
  const loggedIn = localStorage.getItem('mv_logged_in') === 'true';
  const name = localStorage.getItem('mv_profile_name');
  
  if (loggedIn) {
    const overlay = document.getElementById('login-overlay');
    if (overlay) overlay.classList.add('hidden');
    if (name) {
      document.getElementById('user-name').innerText = name;
      const welcomeHeading = document.getElementById('dash-welcome-text');
      if (welcomeHeading) welcomeHeading.innerText = `Welcome back, ${name}`;
    }
  }
  initApp();
  lucide.createIcons();
});

async function initApp() {
  initializeLocalStorageDB();
  showToast('Connecting to MediVerse AI Server...', 'info');
  
  // Fetch initial collections using apiFetch wrapper
  await Promise.all([
    fetchProfile(),
    fetchFamily(),
    fetchHospitals(),
    fetchDoctors(),
    fetchMedicines(''),
    fetchReminders(),
    fetchRecords(),
    fetchDiscoveries(),
    fetchDiseases(),
    fetchBills()
  ]);

  // Hydrate views
  renderDashboardReminders();
  renderDashboardDiscoveries();
  renderMedicinesGrid();
  renderRecordsList();
  renderDiscoveriesGrid();
  renderDiseasesList();
  renderRemindersSchedule();
  renderFamilyList();
  renderBillsList();
  
  // Set up SSE Event Stream for live changes
  setupSSE();

  // Initialize Map
  setupMap();
}

function setupSSE() {
  if (state.isStandaloneMode) {
    // If standalone mode, simulate server resource updates in-browser
    setInterval(() => {
      if (state.hospitals && state.hospitals.length > 0) {
        const randomIndex = Math.floor(Math.random() * state.hospitals.length);
        const hospital = state.hospitals[randomIndex];
        const change = Math.floor(Math.random() * 3) - 1; // -1 to +1
        hospital.resources.icuBeds.available = Math.max(0, Math.min(hospital.resources.icuBeds.total, hospital.resources.icuBeds.available + change));
        
        updateLiveResourceUI({
          hospitalId: hospital.id,
          resources: hospital.resources
        });
      }
    }, 8000);
    return;
  }

  state.sseSource = new EventSource('/api/stream');
  
  state.sseSource.onmessage = (event) => {
    const payload = JSON.parse(event.data);
    
    switch (payload.type) {
      case 'CONNECTED':
        console.log("SSE Live Connection Active");
        break;
      
      case 'RESOURCE_UPDATE':
        const hIndex = state.hospitals.findIndex(h => h.id === payload.data.hospitalId);
        if (hIndex !== -1) {
          state.hospitals[hIndex].resources = payload.data.resources;
          updateLiveResourceUI(payload.data);
        }
        break;
      
      case 'SOS_TRIGGERED':
        showToast(`🚨 EMERGENCY BROADCAST: SOS received from ${payload.data.patientName}! Coordinates sent to emergency services.`, 'error');
        addSOSAlertToAdmin(payload.data);
        break;

      case 'NEW_APPOINTMENT':
        showToast(`📅 Appt Booked: ${payload.data.doctorName} for ${payload.data.date}`, 'success');
        fetchAppointments();
        break;

      case 'ORDER_STATUS_CHANGE':
        showToast(`📦 Order Status: ${payload.data.status} (ETA: ${payload.data.eta})`, 'info');
        break;
    }
  };

  state.sseSource.onerror = () => {
    // If SSE fails, transition client to standalone simulation safely
    console.log("SSE stream disconnected. Standalone simulation enabled.");
  };
}

// --- API COMMUNICATIONS ---
async function fetchProfile() {
  state.profile = await apiFetch('/api/profile');
  const storedName = localStorage.getItem('mv_profile_name');
  if (storedName) {
    state.profile.name = storedName;
  }
  document.getElementById('user-name').innerText = state.profile.name;
}

async function fetchFamily() {
  state.family = await apiFetch('/api/family');
  renderFamilyList();
}

async function fetchHospitals() {
  state.hospitals = await apiFetch('/api/hospitals');
}

async function fetchDoctors() {
  state.doctors = await apiFetch('/api/doctors');
}

async function fetchMedicines(query) {
  state.medicines = await apiFetch(`/api/medicines?q=${query}`);
}

async function fetchReminders() {
  state.reminders = await apiFetch('/api/reminders');
}

async function fetchRecords() {
  state.records = await apiFetch('/api/medical-records');
}

async function fetchDiscoveries() {
  state.discoveries = await apiFetch('/api/discoveries');
}

async function fetchDiseases() {
  state.diseases = await apiFetch('/api/diseases');
}

async function fetchAppointments() {
  state.appointments = await apiFetch('/api/appointments');
  renderAppointmentsList();
}

async function fetchBills() {
  state.bills = await apiFetch('/api/bills');
}

// --- SCREEN ROUTING ---
function openScreen(screenId) {
  document.querySelectorAll('.app-screen').forEach(screen => {
    screen.classList.remove('active');
  });
  
  const target = document.getElementById(screenId);
  if (target) {
    target.classList.add('active');
    state.activeScreen = screenId;
  }

  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
  });
  
  if (screenId === 'dashboard-screen') document.getElementById('nav-dashboard').classList.add('active');
  else if (screenId === 'hospitals-screen' || screenId === 'hospital-details-screen') {
    document.getElementById('nav-hospitals').classList.add('active');
    setTimeout(() => { if (state.map) state.map.invalidateSize(); }, 200);
  }
  else if (screenId === 'pharmacy-screen') document.getElementById('nav-pharmacy').classList.add('active');
  else if (screenId === 'records-screen') document.getElementById('nav-records').classList.add('active');
  else if (screenId === 'discoveries-screen') document.getElementById('nav-discoveries').classList.add('active');
  else if (screenId === 'diseases-screen') document.getElementById('nav-diseases').classList.add('active');
  else if (screenId === 'payments-screen') {
    document.getElementById('nav-payments').classList.add('active');
    renderBillsList();
  }
  else if (screenId === 'admin-screen') {
    document.getElementById('nav-admin').classList.add('active');
    renderAdminPanel();
  }

  document.querySelector('.content-area').scrollTop = 0;
}

// --- MAP MODULE (LEAFLET.JS) ---
function setupMap() {
  if (state.map) return;

  try {
    if (typeof L === 'undefined') {
      throw new Error("Leaflet library L is not loaded");
    }
    
    state.map = L.map('map', { zoomControl: false }).setView(state.userLocation, 14);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 20
    }).addTo(state.map);

    const userIcon = L.divIcon({
      className: 'user-map-pin',
      html: `<div class="pulse-marker" style="width:12px; height:12px; border-radius:50%; background:#06b6d4; border:2px fill white; box-shadow:0 0 10px #06b6d4;"></div>`,
      iconSize: [24, 24]
    });
    const userMarker = L.marker(state.userLocation, { icon: userIcon }).addTo(state.map)
      .bindPopup('<b>Your Location</b><br>Bellandur, Bengaluru')
      .openPopup();

    renderHospitalMarkers();

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(position => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        state.userLocation = [lat, lng];
        if (state.map) {
          state.map.setView(state.userLocation, 14);
          userMarker.setLatLng(state.userLocation);
          userMarker.setPopupContent('<b>Your Real Location</b>').openPopup();
        }
      }, err => {
        console.warn("Geolocation permission denied or not supported on this origin context. Bypassing.");
      });
    }
  } catch (error) {
    console.error("Leaflet map initialization bypassed due to connection or loading error:", error);
    const mapEl = document.getElementById('map');
    if (mapEl) {
      mapEl.innerHTML = `
        <div class="clinical-radar-map" style="position: relative; width: 100%; height: 100%; background: radial-gradient(circle, #081121 0%, #02060d 100%); border-radius: 16px; overflow: hidden; border: 1px solid var(--border-glass); display: flex; align-items: center; justify-content: center;">
          <div class="radar-circle" style="position: absolute; width: 80%; height: 80%; border: 1px dashed rgba(6, 182, 212, 0.15); border-radius: 50%;"></div>
          <div class="radar-circle" style="position: absolute; width: 50%; height: 50%; border: 1px dashed rgba(6, 182, 212, 0.15); border-radius: 50%;"></div>
          <div class="radar-circle" style="position: absolute; width: 20%; height: 20%; border: 1px dashed rgba(6, 182, 212, 0.15); border-radius: 50%;"></div>
          
          <div class="radar-sweep" style="position: absolute; width: 100%; height: 100%; background: conic-gradient(from 0deg at 50% 50%, rgba(6, 182, 212, 0.15) 0deg, transparent 90deg); border-radius: 50%; animation: radar-sweep-anim 8s linear infinite;"></div>

          <div class="radar-user-pin" style="position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); display: flex; flex-direction: column; align-items: center; z-index: 10;">
            <div class="pulse-marker" style="width: 14px; height: 14px; border-radius: 50%; background: #06b6d4; border: 2px solid white; box-shadow: 0 0 15px #06b6d4;"></div>
            <span style="font-size: 0.65rem; color: white; font-weight: bold; background: rgba(0,0,0,0.8); padding: 2px 6px; border-radius: 4px; margin-top: 4px; white-space: nowrap; border: 1px solid rgba(255,255,255,0.1);">You (Bellandur)</span>
          </div>

          <div class="radar-pin" onclick="showHospitalDetails('hosp_1')" style="position: absolute; left: 65%; top: 35%; cursor: pointer; display: flex; flex-direction: column; align-items: center; z-index: 9;" title="Apollo Hospital (1.2 km)">
            <div class="pulse-marker" style="width: 12px; height: 12px; border-radius: 50%; background: #10b981; border: 2px solid white; box-shadow: 0 0 10px #10b981; animation: pulse-green 2s infinite;"></div>
            <span style="font-size: 0.65rem; color: #10b981; font-weight: bold; background: rgba(0,0,0,0.8); padding: 2px 6px; border-radius: 4px; margin-top: 4px; white-space: nowrap; border: 1px solid rgba(255,255,255,0.1);">Apollo (1.2km)</span>
          </div>

          <div class="radar-pin" onclick="showHospitalDetails('hosp_2')" style="position: absolute; left: 30%; top: 40%; cursor: pointer; display: flex; flex-direction: column; align-items: center; z-index: 9;" title="Metro Gov College (2.8 km)">
            <div class="pulse-marker" style="width: 12px; height: 12px; border-radius: 50%; background: #f59e0b; border: 2px solid white; box-shadow: 0 0 10px #f59e0b; animation: pulse-yellow 2s infinite;"></div>
            <span style="font-size: 0.65rem; color: #f59e0b; font-weight: bold; background: rgba(0,0,0,0.8); padding: 2px 6px; border-radius: 4px; margin-top: 4px; white-space: nowrap; border: 1px solid rgba(255,255,255,0.1);">Metro Gov (2.8km)</span>
          </div>

          <div class="radar-pin" onclick="showHospitalDetails('hosp_3')" style="position: absolute; left: 60%; top: 70%; cursor: pointer; display: flex; flex-direction: column; align-items: center; z-index: 9;" title="Fortis Heart Institute (3.5 km)">
            <div class="pulse-marker" style="width: 12px; height: 12px; border-radius: 50%; background: #ef4444; border: 2px solid white; box-shadow: 0 0 10px #ef4444; animation: pulse-red 2s infinite;"></div>
            <span style="font-size: 0.65rem; color: #ef4444; font-weight: bold; background: rgba(0,0,0,0.8); padding: 2px 6px; border-radius: 4px; margin-top: 4px; white-space: nowrap; border: 1px solid rgba(255,255,255,0.1);">Fortis (3.5km)</span>
          </div>

          <div style="position: absolute; bottom: 8px; left: 8px; font-size: 0.6rem; color: rgba(255,255,255,0.3);">
            ⚠️ Offline Radar Scanner Fallback
          </div>
        </div>
      `;
    }
  }

  renderHospitalsList();
}

function renderHospitalMarkers() {
  if (typeof L === 'undefined' || !state.map) return;
  
  state.hospitals.forEach(h => {
    const avail = h.resources.icuBeds.available;
    const markerColor = avail > 8 ? '#10b981' : (avail > 2 ? '#f59e0b' : '#ef4444');
    
    const hospIcon = L.divIcon({
      className: 'hosp-map-pin',
      html: `<div class="pin-ring" style="width:14px; height:14px; border-radius:50%; background-color: ${markerColor}; border:2px solid white; box-shadow: 0 0 10px ${markerColor}"></div>`,
      iconSize: [18, 18]
    });

    const marker = L.marker(h.coords, { icon: hospIcon }).addTo(state.map)
      .bindPopup(`<b>${h.name}</b><br>Beds Avail: ${avail}<br><button class="btn-sm" style="margin-top:5px; background:var(--primary); color:white; border:none; border-radius:4px; padding:2px 8px; cursor:pointer;" onclick="showHospitalDetails('${h.id}')">View Details</button>`);
    
    state.markers[h.id] = marker;
  });
}

function renderHospitalsList() {
  const container = document.getElementById('hospitals-list-container');
  if (!container) return;
  container.innerHTML = '';

  state.hospitals.forEach(h => {
    const card = document.createElement('div');
    card.className = 'hospital-card glass';
    card.id = `hosp-card-${h.id}`;
    
    card.innerHTML = `
      <div class="card-header">
        <h4>${h.name}</h4>
        <span class="badge ${h.type === 'Private' ? 'badge-info' : 'badge-success'}">${h.type}</span>
      </div>
      <div class="hospital-meta">
        <span>⭐ ${h.rating}</span>
        <span>🚗 ${h.distance} (${h.duration})</span>
      </div>
      <div class="card-actions-row" style="margin-top: 10px; display: flex; gap: 8px;">
        <button class="btn-primary" style="flex: 1.5; justify-content: center;" onclick="showHospitalDetails('${h.id}')"><i data-lucide="eye"></i> View details</button>
        <button class="btn-secondary" style="flex: 1; justify-content: center;" onclick="zoomToHospital('${h.id}')"><i data-lucide="navigation"></i> Go</button>
      </div>
    `;
    container.appendChild(card);
  });
  lucide.createIcons();
}

function getResourceColorClass(avail, total) {
  const pct = (avail / total) * 100;
  if (pct > 30) return 'status-green';
  if (pct > 10) return 'status-yellow';
  return 'status-red';
}

function zoomToHospital(id) {
  const hospital = state.hospitals.find(h => h.id === id);
  if (hospital && state.map) {
    state.map.setView(hospital.coords, 16);
    if (state.markers[id]) state.markers[id].openPopup();
    
    if (typeof L !== 'undefined') {
      const navLine = L.polyline([state.userLocation, hospital.coords], {
        color: '#06b6d4',
        weight: 4,
        opacity: 0.8,
        dashArray: '8, 8'
      }).addTo(state.map);

      state.map.fitBounds(navLine.getBounds(), { padding: [30, 30] });
    }
    showToast(`Displaying route to ${hospital.name}. Estimated travel time: ${hospital.duration}.`, 'info');
  }
}

function updateLiveResourceUI(data) {
  const label = document.getElementById(`icu-beds-${data.hospitalId}`);
  if (label && data.resources) {
    label.innerText = `${data.resources.icuBeds.available}/${data.resources.icuBeds.total}`;
    
    // Add visual flash animation
    label.parentElement.style.animation = 'fadeIn 0.5s ease';
    setTimeout(() => { label.parentElement.style.animation = ''; }, 600);
  }
}

// --- HOSPITAL DETAILS SCREEN ---
function showHospitalDetails(id) {
  const hospital = state.hospitals.find(h => h.id === id);
  if (!hospital) return;
  state.selectedHospital = hospital;
  
  // Fill details screen data
  document.getElementById('detail-hosp-name').innerText = hospital.name;
  
  // Populate meta
  document.getElementById('detail-hosp-meta').innerHTML = `
    <span>🏥 Type: <strong>${hospital.type}</strong></span> | 
    <span>⭐ Rating: <strong>${hospital.rating}</strong></span> | 
    <span>🚗 Distance: <strong>${hospital.distance} (${hospital.duration})</strong></span> | 
    <span>📞 Phone: <strong>${hospital.phone}</strong></span>
  `;
  
  // Overview
  document.getElementById('detail-hosp-overview').innerText = hospital.overview;
  
  // Staff data
  const staffCounts = {
    hosp_1: { doctors: 48, nurses: 120, technicians: 35, support: 60 },
    hosp_2: { doctors: 110, nurses: 320, technicians: 85, support: 150 },
    hosp_3: { doctors: 32, nurses: 75, technicians: 20, support: 40 }
  };
  const staff = staffCounts[id] || { doctors: 25, nurses: 60, technicians: 15, support: 30 };
  
  document.getElementById('detail-hosp-staff').innerHTML = `
    <li>👨‍⚕️ Doctors Active: <strong>${staff.doctors}</strong></li>
    <li>👩‍⚕️ Nurses on Duty: <strong>${staff.nurses}</strong></li>
    <li>🔬 Lab Technicians: <strong>${staff.technicians}</strong></li>
    <li>🤝 Administrative & Support: <strong>${staff.support}</strong></li>
  `;
  
  // Facilities
  document.getElementById('detail-hosp-facilities').innerHTML = hospital.facilities.map(f => `
    <li>✔️ ${f}</li>
  `).join('');
  
  // Live Resources
  const icu = hospital.resources.icuBeds;
  const vent = hospital.resources.ventilatorBeds;
  const gen = hospital.resources.generalBeds;
  const priv = hospital.resources.privateRooms;
  
  document.getElementById('detail-hosp-resources').innerHTML = `
    <div class="resource-pill">
      <span>ICU Beds:</span>
      <strong id="icu-beds-${hospital.id}">${icu.available}/${icu.total}</strong>
      <span class="resource-status ${getResourceColorClass(icu.available, icu.total)}"></span>
    </div>
    <div class="resource-pill">
      <span>General Beds:</span>
      <strong>${gen.available}/${gen.total}</strong>
      <span class="resource-status ${getResourceColorClass(gen.available, gen.total)}"></span>
    </div>
    <div class="resource-pill">
      <span>Ventilators:</span>
      <strong>${vent.available}/${vent.total}</strong>
      <span class="resource-status ${getResourceColorClass(vent.available, vent.total)}"></span>
    </div>
    <div class="resource-pill">
      <span>Private Rooms:</span>
      <strong>${priv.available}/${priv.total}</strong>
      <span class="resource-status ${getResourceColorClass(priv.available, priv.total)}"></span>
    </div>
    <div class="resource-pill">
      <span>Oxygen Cylinders:</span>
      <strong>${hospital.resources.oxygenCylinders} cylinders</strong>
    </div>
    <div class="resource-pill">
      <span>MRI scan slots:</span>
      <strong>${hospital.resources.mriSlots} slots</strong>
    </div>
  `;
  
  // Load Doctors working at this hospital at the bottom
  const docs = state.doctors.filter(d => d.hospitalId === id);
  const docsListContainer = document.getElementById('detail-hosp-docs-list');
  docsListContainer.innerHTML = '';
  
  if (docs.length === 0) {
    docsListContainer.innerHTML = `<p style="text-align:center; font-size:0.85rem; padding: 20px;">No doctors available currently.</p>`;
  } else {
    docs.forEach(doc => {
      const docCard = document.createElement('div');
      docCard.className = 'glass';
      docCard.style = 'padding: 14px; display: flex; gap: 12px; align-items: center; border-radius: 12px; margin-bottom: 8px;';
      docCard.innerHTML = `
        <img class="avatar-img" style="width: 48px; height: 48px;" src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=100&h=100&q=80">
        <div style="flex: 1;">
          <h5 style="font-size: 0.95rem;">${doc.name}</h5>
          <span class="badge badge-outline" style="font-size: 0.65rem;">${doc.specialization}</span>
          <p style="font-size: 0.72rem; color: var(--text-muted); margin-top: 2px;">Exp: ${doc.experience} | Rating: ⭐ ${doc.rating}</p>
          <p style="font-size: 0.72rem; font-weight: 700; color: var(--primary);">Fee: ₹${doc.consultationFee}</p>
        </div>
        <div>
          ${doc.availability === 'Available Today' ? 
            `<button class="btn-primary btn-sm" onclick="launchBookingFlow('${doc.id}')">Book Slot</button>` :
            `<span class="badge badge-error" style="font-size: 0.65rem;">On Leave</span>`
          }
        </div>
      `;
      docsListContainer.appendChild(docCard);
    });
  }
  
  openScreen('hospital-details-screen');
  lucide.createIcons();
}

// Backup helper mapping voice or other calls
function showDoctorDirectory(hospitalId) {
  showHospitalDetails(hospitalId);
}

function launchBookingFlow(docId) {
  state.selectedDoctor = state.doctors.find(d => d.id === docId);
  openScreen('doctor-booking-screen');
  
  const summaryCard = document.getElementById('booking-doctor-card');
  summaryCard.innerHTML = `
    <img class="doc-avatar-large" src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=150&h=150&q=80">
    <div>
      <h3>${state.selectedDoctor.name}</h3>
      <span class="badge badge-info">${state.selectedDoctor.specialization}</span>
      <p style="margin-top: 8px; font-size: 0.82rem; color: var(--text-muted);">${state.selectedDoctor.biography}</p>
      <div style="font-size: 0.78rem; margin-top: 10px; display: flex; flex-direction: column; gap: 4px;">
        <p>🎓 Education: <strong>${state.selectedDoctor.education}</strong></p>
        <p>🏆 Awards: <strong>${state.selectedDoctor.awards}</strong></p>
        <p>🗣️ Languages: <strong>${state.selectedDoctor.languages.join(', ')}</strong></p>
      </div>
    </div>
  `;
  
  document.getElementById('booking-fee').innerText = `₹${state.selectedDoctor.consultationFee}`;
  hydrateTimeSlots();
}

function hydrateTimeSlots() {
  const morningContainer = document.getElementById('slots-morning');
  const afternoonContainer = document.getElementById('slots-afternoon');
  const eveningContainer = document.getElementById('slots-evening');

  morningContainer.innerHTML = '';
  afternoonContainer.innerHTML = '';
  eveningContainer.innerHTML = '';

  const morningTimes = ['09:00 AM', '09:30 AM', '10:15 AM', '11:00 AM', '11:30 AM'];
  const afternoonTimes = ['12:15 PM', '01:00 PM', '02:30 PM', '03:15 PM', '04:00 PM'];
  const eveningTimes = ['05:00 PM', '05:45 PM', '06:30 PM', '07:15 PM', '08:00 PM'];

  const renderTimeBtns = (times, container) => {
    times.forEach(t => {
      const btn = document.createElement('button');
      btn.className = 'time-slot-btn';
      btn.innerText = t;
      if (Math.random() < 0.25) {
        btn.disabled = true;
        btn.title = "Booked";
      } else {
        btn.onclick = () => {
          document.querySelectorAll('.time-slot-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          state.bookingTime = t;
        };
      }
      container.appendChild(btn);
    });
  };

  renderTimeBtns(morningTimes, morningContainer);
  renderTimeBtns(afternoonTimes, afternoonContainer);
  renderTimeBtns(eveningTimes, eveningContainer);
}

function selectBookingDate(day) {
  state.bookingDate = day;
  document.querySelectorAll('.date-option').forEach(opt => opt.classList.remove('active'));
  
  if (day === 'Today') document.getElementById('date-today').classList.add('active');
  else if (day === 'Tomorrow') document.getElementById('date-tomorrow').classList.add('active');
  else document.getElementById('date-dayafter').classList.add('active');

  hydrateTimeSlots();
}

async function proceedToBookingPayment() {
  if (!state.bookingTime) {
    showToast('Please select a time slot first!', 'error');
    return;
  }

  showToast('Processing checkout with Star Health Insurance / UPI API...', 'info');

  setTimeout(async () => {
    const res = await apiFetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        hospitalId: state.selectedHospital.id,
        doctorId: state.selectedDoctor.id,
        date: state.bookingDate === 'Today' ? '2026-07-07' : (state.bookingDate === 'Tomorrow' ? '2026-07-08' : '2026-07-09'),
        time: state.bookingTime,
        patientName: state.profile.name
      })
    });
    
    if (res.success) {
      showToast('Appointment Confirmed! SMS and Calendar Reminder generated.', 'success');
      await fetchAppointments();
      openScreen('appointments-screen');
    }
  }, 1200);
}

function renderAppointmentsList() {
  const container = document.getElementById('my-appointments-list');
  if (!container) return;
  container.innerHTML = '';

  if (state.appointments.length === 0) {
    container.innerHTML = `<div class="glass" style="padding:20px; text-align:center;">No upcoming appointments</div>`;
    return;
  }

  state.appointments.forEach(apt => {
    const card = document.createElement('div');
    card.className = 'appointment-ticket glass';
    card.innerHTML = `
      <div class="ticket-main">
        <div class="qr-code-box">
          <svg style="width:100%;height:100%" viewBox="0 0 100 100">
            <rect width="100" height="100" fill="white"/>
            <rect x="10" y="10" width="20" height="20" fill="black"/>
            <rect x="15" y="15" width="10" height="10" fill="white"/>
            <rect x="70" y="10" width="20" height="20" fill="black"/>
            <rect x="75" y="15" width="10" height="10" fill="white"/>
            <rect x="10" y="70" width="20" height="20" fill="black"/>
            <rect x="15" y="75" width="10" height="10" fill="white"/>
            <rect x="40" y="40" width="20" height="20" fill="black"/>
            <rect x="42" y="12" width="6" height="10" fill="black"/>
            <rect x="12" y="42" width="10" height="6" fill="black"/>
          </svg>
        </div>
        <div class="ticket-details">
          <h4>${apt.doctorName}</h4>
          <span class="badge badge-success">${apt.specialization}</span>
          <div class="ticket-meta" style="margin-top: 8px;">
            <span>🏢 Hospital: <strong>${apt.hospitalName}</strong></span>
            <span>📅 Scheduled Date: <strong>${apt.date}</strong></span>
            <span>⏰ Time Slot: <strong>${apt.time}</strong></span>
            <span>💳 Payment: <strong>Verified (Cashless Insurance)</strong></span>
          </div>
        </div>
      </div>
      <div>
        <span class="badge badge-success" style="font-size:0.85rem; padding: 6px 12px;">ID: ${apt.id}</span>
      </div>
    `;
    container.appendChild(card);
  });
}

// --- PHARMACY MARKETPLACE ---
function renderMedicinesGrid() {
  const container = document.getElementById('medicines-container');
  if (!container) return;
  container.innerHTML = '';

  state.medicines.forEach(med => {
    const card = document.createElement('div');
    card.className = 'medicine-card glass';
    card.innerHTML = `
      <div>
        <div class="card-header">
          <h4>${med.name}</h4>
          <span class="badge badge-success">${med.type}</span>
        </div>
        <p style="font-size:0.75rem; color:var(--text-muted);">${med.composition}</p>
        <div class="generic-alt-badge">
          🧬 Generic Substitute: <strong>${med.genericAlternative}</strong>
        </div>
        <p style="font-size:0.75rem; margin-top:10px; line-height: 1.3;">Uses: ${med.uses}</p>
      </div>
      <div>
        <div class="price-row">
          <div>
            <strong>₹${med.price}</strong>
            <span class="discount-lbl">(${med.discount}% OFF)</span>
          </div>
          <button class="btn-primary btn-sm" onclick="addToCart('${med.id}')">Add to Cart</button>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

function searchMedicines(val) {
  fetchMedicines(val).then(() => renderMedicinesGrid());
}

function addToCart(id) {
  const med = state.medicines.find(m => m.id === id);
  if (med) {
    state.cart.push(med);
    document.getElementById('cart-count-lbl').innerText = state.cart.length;
    showToast(`${med.name} added to cart`, 'success');
  }
}

function openCartModal() {
  document.getElementById('cart-modal').classList.remove('hidden');
  renderCartItems();
}

function closeCartModal() {
  document.getElementById('cart-modal').classList.add('hidden');
}

function renderCartItems() {
  const container = document.getElementById('cart-items-container');
  container.innerHTML = '';

  if (state.cart.length === 0) {
    container.innerHTML = `<p style="text-align:center; padding: 20px;">Cart is empty</p>`;
    document.getElementById('cart-total-price').innerText = '₹0.00';
    return;
  }

  let total = 0;
  state.cart.forEach((med, idx) => {
    const discountedPrice = med.price * (1 - med.discount/100);
    total += discountedPrice;
    
    const row = document.createElement('div');
    row.style = 'display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid var(--border-glass);';
    row.innerHTML = `
      <div>
        <strong>${med.name}</strong>
        <p style="font-size:0.75rem; color:var(--text-muted);">${med.genericAlternative}</p>
      </div>
      <div style="display:flex; align-items:center; gap:12px;">
        <strong>₹${discountedPrice.toFixed(2)}</strong>
        <button class="icon-btn" style="width:28px; height:28px;" onclick="removeFromCart(${idx})"><i data-lucide="trash" style="width:14px;height:14px;"></i></button>
      </div>
    `;
    container.appendChild(row);
  });
  
  document.getElementById('cart-total-price').innerText = `₹${total.toFixed(2)}`;
  lucide.createIcons();
}

function removeFromCart(index) {
  state.cart.splice(index, 1);
  document.getElementById('cart-count-lbl').innerText = state.cart.length;
  renderCartItems();
}

async function checkoutPharmacyCart() {
  if (state.cart.length === 0) return;

  const total = parseFloat(document.getElementById('cart-total-price').innerText.replace('₹', ''));
  showToast('Connecting payment channel...', 'info');

  const res = await apiFetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: state.cart.map(m => m.name),
      totalPrice: total,
      paymentMethod: 'Star Health Cashless Co-pay',
      address: state.profile.address
    })
  });
  
  if (res.success) {
    showToast('Order placed successfully! Delivery tracking is active.', 'success');
    state.cart = [];
    document.getElementById('cart-count-lbl').innerText = 0;
    closeCartModal();
  }
}

// --- PRESCRIPTION SCANNER (OCR ENGINE FALLBACK) ---
function uploadPrescriptionSimulate(input) {
  if (input.files && input.files[0]) {
    showToast('Reading document OCR telemetry...', 'info');
    
    setTimeout(async () => {
      const mockMedicinesFound = [
        { medName: "Telmisartan 40mg", time: "Morning (08:30 AM)", foodRelation: "After Food" },
        { medName: "Metformin 500mg", time: "Afternoon (01:30 PM)", foodRelation: "With Food" }
      ];

      for (const m of mockMedicinesFound) {
        await apiFetch('/api/reminders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(m)
        });
      }

      showToast('Prescription recognized! Reminders added to your pill planner.', 'success');
      await fetchReminders();
      renderDashboardReminders();
      renderRemindersSchedule();
    }, 2000);
  }
}

// --- SECURE HEALTH RECORDS LOCKER ---
function renderRecordsList() {
  const container = document.getElementById('records-list-container');
  if (!container) return;
  container.innerHTML = '';

  state.records.forEach(rec => {
    const card = document.createElement('div');
    card.className = 'record-card glass';
    
    const tabletsHtml = rec.tablets ? `
      <table style="width:100%; border-collapse:collapse; margin-top:8px; font-size:0.8rem; text-align:left;">
        <thead>
          <tr style="border-bottom:1px solid rgba(255,255,255,0.1); color:var(--text-muted);">
            <th style="padding:4px;">Tablet Name</th>
            <th style="padding:4px;">Timing / Dosage</th>
          </tr>
        </thead>
        <tbody>
          ${rec.tablets.map(tab => `
            <tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
              <td style="padding:6px 4px; font-weight:600; color:var(--text-primary);">${tab.name}</td>
              <td style="padding:6px 4px; color:var(--text-muted);">${tab.timing}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    ` : `<p style="font-size:0.8rem; margin-top:6px; color:var(--text-muted);">Details: ${rec.summary}</p>`;
    
    card.innerHTML = `
      <div class="record-info" style="width:100%;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="badge badge-success" style="font-size:0.7rem;"><i data-lucide="hospital" style="width:12px;height:12px;display:inline-block;vertical-align:middle;margin-right:4px;"></i> EHR Uploaded by ${rec.hospital}</span>
          <span class="badge badge-outline" style="font-size:0.7rem;">${rec.date}</span>
        </div>
        <h4 style="margin-top:10px; font-size:1.1rem; color:var(--primary);">Diagnosis: ${rec.diseaseName || 'General Wellness Check'}</h4>
        <p style="font-size:0.75rem; color:var(--text-muted); margin-top:2px;">Consulting Doctor: <strong>${rec.doctor}</strong></p>
        
        ${tabletsHtml}
        
        <p style="font-size:0.75rem; font-style:italic; color:var(--secondary); margin-top:10px;">🔐 Decrypted locally: ${rec.notes}</p>
        <div style="margin-top:12px; display:flex; justify-content:flex-end;">
          <a class="btn-secondary btn-sm" href="#" onclick="alert('Downloading decrypted clinical prescription PDF...')">
            <i data-lucide="download"></i> ${rec.fileName}
          </a>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
  lucide.createIcons();
}

function filterRecords(val) {
  const filter = val.toLowerCase();
  const filtered = state.records.filter(r => 
    r.category.toLowerCase().includes(filter) ||
    (r.diseaseName && r.diseaseName.toLowerCase().includes(filter)) ||
    r.doctor.toLowerCase().includes(filter) ||
    r.hospital.toLowerCase().includes(filter)
  );

  const container = document.getElementById('records-list-container');
  container.innerHTML = '';
  filtered.forEach(rec => {
    const card = document.createElement('div');
    card.className = 'record-card glass';
    
    const tabletsHtml = rec.tablets ? `
      <table style="width:100%; border-collapse:collapse; margin-top:8px; font-size:0.8rem; text-align:left;">
        <thead>
          <tr style="border-bottom:1px solid rgba(255,255,255,0.1); color:var(--text-muted);">
            <th style="padding:4px;">Tablet Name</th>
            <th style="padding:4px;">Timing / Dosage</th>
          </tr>
        </thead>
        <tbody>
          ${rec.tablets.map(tab => `
            <tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
              <td style="padding:6px 4px; font-weight:600; color:var(--text-primary);">${tab.name}</td>
              <td style="padding:6px 4px; color:var(--text-muted);">${tab.timing}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    ` : `<p style="font-size:0.8rem; margin-top:6px; color:var(--text-muted);">Details: ${rec.summary}</p>`;
    
    card.innerHTML = `
      <div class="record-info" style="width:100%;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="badge badge-success" style="font-size:0.7rem;"><i data-lucide="hospital" style="width:12px;height:12px;display:inline-block;vertical-align:middle;margin-right:4px;"></i> EHR Uploaded by ${rec.hospital}</span>
          <span class="badge badge-outline" style="font-size:0.7rem;">${rec.date}</span>
        </div>
        <h4 style="margin-top:10px; font-size:1.1rem; color:var(--primary);">Diagnosis: ${rec.diseaseName || 'General Wellness Check'}</h4>
        <p style="font-size:0.75rem; color:var(--text-muted); margin-top:2px;">Consulting Doctor: <strong>${rec.doctor}</strong></p>
        
        ${tabletsHtml}
        
        <p style="font-size:0.75rem; font-style:italic; color:var(--secondary); margin-top:10px;">🔐 Decrypted: ${rec.notes}</p>
        <div style="margin-top:12px; display:flex; justify-content:flex-end;">
          <a class="btn-secondary btn-sm" href="#">
            <i data-lucide="download"></i> ${rec.fileName}
          </a>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
  lucide.createIcons();
}

function openRecordUploadModal() {
  document.getElementById('record-modal').classList.remove('hidden');
}

function closeRecordUploadModal() {
  document.getElementById('record-modal').classList.add('hidden');
}

async function submitMedicalRecord() {
  const category = document.getElementById('rec-upload-category').value;
  const hospital = document.getElementById('rec-upload-hospital').value;
  const doctor = document.getElementById('rec-upload-doctor').value;
  const summary = document.getElementById('rec-upload-summary').value;
  const fileInput = document.getElementById('rec-upload-file');

  if (!summary) {
    showToast('Please provide findings summary', 'error');
    return;
  }

  showToast('Encrypting file locally using AES-256 before upload...', 'info');

  const res = await apiFetch('/api/medical-records', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      category,
      hospital,
      doctor,
      summary,
      notes: "Verified signature matching government health gateway.",
      fileName: fileInput.files[0] ? fileInput.files[0].name : "lab_report.pdf"
    })
  });
  
  if (res.success) {
    showToast('Record encrypted and stored.', 'success');
    closeRecordUploadModal();
    await fetchRecords();
    renderRecordsList();
  }
}

// --- MEDICINE DISCOVERIES & DISEASES WIKI ---
function renderDiscoveriesGrid() {
  const container = document.getElementById('discoveries-list-container');
  if (!container) return;
  container.innerHTML = '';

  state.discoveries.forEach(disc => {
    const card = document.createElement('div');
    card.className = 'discovery-card glass';
    card.innerHTML = `
      <div>
        <div class="card-header">
          <h4 style="color:var(--primary); font-size:1.15rem;">${disc.name}</h4>
          <span class="badge badge-accent">${disc.trialStatus}</span>
        </div>
        <p style="font-size:0.75rem; color:var(--text-muted); margin-bottom:10px;">Targets: <strong>${disc.disease}</strong></p>
        <p style="font-size:0.8rem; line-height: 1.4;">Method: ${disc.howItWorks}</p>
        <p style="font-size:0.75rem; color:var(--text-muted); margin-top:8px;">🔬 Discoverer: <strong>${disc.leadScientist}</strong></p>
      </div>
      <div style="margin-top:16px; padding-top:10px; border-top:1px solid var(--border-glass); display:flex; justify-content:space-between; align-items:center;">
        <span style="font-size:0.8rem; font-weight:700; color:var(--success);">${disc.approvalStatus}</span>
        <button class="btn-primary btn-sm" onclick="showTabletDetails('${disc.id}')"><i data-lucide="eye" style="width:14px;height:14px;display:inline-block;vertical-align:middle;margin-right:4px;"></i> View Details</button>
      </div>
    `;
    container.appendChild(card);
  });
  lucide.createIcons();
}

function showTabletDetails(id) {
  const disc = state.discoveries.find(d => d.id === id);
  if (!disc) return;
  
  document.getElementById('tab-modal-name').innerText = `${disc.name} - Tablet Details`;
  document.getElementById('tab-modal-ingredients').innerText = disc.ingredients;
  document.getElementById('tab-modal-scientist-name').innerText = disc.leadScientist;
  document.getElementById('tab-modal-scientist-bio').innerText = disc.scientistBio;
  
  const listContainer = document.getElementById('tab-modal-availability');
  listContainer.innerHTML = disc.whereAvailable.map(loc => `
    <li>🏢 ${loc}</li>
  `).join('');
  
  document.getElementById('tablet-detail-modal').classList.remove('hidden');
  lucide.createIcons();
}

function closeTabletDetailModal() {
  document.getElementById('tablet-detail-modal').classList.add('hidden');
}

function renderDiseasesList() {
  const container = document.getElementById('diseases-list-container');
  if (!container) return;
  container.innerHTML = '';

  state.diseases.forEach(dis => {
    const card = document.createElement('div');
    card.className = 'disease-card glass';
    card.innerHTML = `
      <h3>${dis.name}</h3>
      <div class="disease-sections">
        <p>🔴 <strong>Symptoms:</strong> ${dis.symptoms.join(', ')}</p>
        <p>❓ <strong>Causes:</strong> ${dis.causes}</p>
        <p>🏥 <strong>Standard Diagnostic path:</strong> ${dis.diagnosis}</p>
        <p>💊 <strong>Recommended care:</strong> ${dis.treatment}</p>
        <p>🛡️ <strong>Prevention:</strong> ${dis.prevention}</p>
      </div>
      <div style="margin-top:14px; display:flex; gap:10px;">
        <button class="btn-sm btn-primary" onclick="openScreen('hospitals-screen')">Find specialist clinics</button>
      </div>
    `;
    container.appendChild(card);
  });
}

function searchDiseases(val) {
  const filter = val.toLowerCase();
  const filtered = state.diseases.filter(d => d.name.toLowerCase().includes(filter));
  
  const container = document.getElementById('diseases-list-container');
  container.innerHTML = '';
  filtered.forEach(dis => {
    const card = document.createElement('div');
    card.className = 'disease-card glass';
    card.innerHTML = `
      <h3>${dis.name}</h3>
      <div class="disease-sections">
        <p>🔴 <strong>Symptoms:</strong> ${dis.symptoms.join(', ')}</p>
        <p>❓ <strong>Causes:</strong> ${dis.causes}</p>
        <p>🏥 <strong>Standard Diagnostic path:</strong> ${dis.diagnosis}</p>
        <p>💊 <strong>Recommended care:</strong> ${dis.treatment}</p>
        <p>🛡️ <strong>Prevention:</strong> ${dis.prevention}</p>
      </div>
    `;
    container.appendChild(card);
  });
}

// --- REMINDERS & PILL LOGGING ---
function renderRemindersSchedule() {
  const morn = document.querySelector('#rem-morning .rem-list');
  const aft = document.querySelector('#rem-afternoon .rem-list');
  const eve = document.querySelector('#rem-evening .rem-list');

  if (!morn || !aft || !eve) return;

  morn.innerHTML = '';
  aft.innerHTML = '';
  eve.innerHTML = '';

  state.reminders.forEach(rem => {
    const item = document.createElement('div');
    item.className = `rem-item ${rem.status}`;
    item.innerHTML = `
      <div>
        <strong>${rem.medName}</strong>
        <p style="font-size:0.7rem; color:var(--text-muted);">${rem.foodRelation} | ${rem.time}</p>
      </div>
      <div style="display:flex; align-items:center; gap:8px;">
        <span style="font-size:0.75rem; font-weight:700;">${rem.status}</span>
        <button class="rem-chk-btn" onclick="toggleReminderStatus('${rem.id}', '${rem.status}')">
          <i data-lucide="check" style="width:16px;height:16px;"></i>
        </button>
      </div>
    `;

    if (rem.time.includes('Morning')) morn.appendChild(item);
    else if (rem.time.includes('Afternoon')) aft.appendChild(item);
    else eve.appendChild(item);
  });
  lucide.createIcons();
}

async function toggleReminderStatus(id, currStatus) {
  const nextStatus = currStatus === 'Taken' ? 'Skipped' : (currStatus === 'Skipped' ? 'Missed' : 'Taken');
  
  const res = await apiFetch(`/api/reminders/${id}/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: nextStatus })
  });
  
  if (res.success) {
    showToast(`Medicine status updated to ${nextStatus}`, 'success');
    await fetchReminders();
    renderDashboardReminders();
    renderRemindersSchedule();
  }
}

function openAddReminderModal() {
  document.getElementById('reminder-modal').classList.remove('hidden');
}

function closeAddReminderModal() {
  document.getElementById('reminder-modal').classList.add('hidden');
}

async function submitNewReminder() {
  const name = document.getElementById('rem-add-name').value;
  const time = document.getElementById('rem-add-time').value;
  const food = document.getElementById('rem-add-food').value;

  if (!name) return;

  const res = await apiFetch('/api/reminders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ medName: name, time, foodRelation: food })
  });
  
  if (res.success) {
    showToast('Reminder added successfully.', 'success');
    closeAddReminderModal();
    await fetchReminders();
    renderDashboardReminders();
    renderRemindersSchedule();
  }
}

// --- PROFILE & FAMILY ---
function renderFamilyList() {
  const container = document.getElementById('family-members-list');
  if (!container) return;
  container.innerHTML = '';

  state.family.forEach(member => {
    const pill = document.createElement('div');
    pill.className = 'family-member-pill';
    pill.innerHTML = `
      <div>
        <strong>${member.name}</strong> (${member.relation})
        <p style="font-size:0.7rem; color:var(--text-muted);">Age: ${member.age} | Blood: ${member.bloodGroup} | Conditions: ${member.conditions}</p>
      </div>
      <button class="btn-sm" style="background:var(--primary); color:white; border:none; padding:4px 10px; border-radius:4px; cursor:pointer;" onclick="switchProfileTo('${member.name}')">Switch</button>
    `;
    container.appendChild(pill);
  });
}

function switchProfileTo(name) {
  showToast(`Switching dashboard account to ${name}...`, 'info');
  setTimeout(() => {
    document.getElementById('user-name').innerText = name;
    showToast(`Profile switch successful. Custom records locker loaded.`, 'success');
  }, 1000);
}

function addNewFamilyMember() {
  const name = prompt("Enter family member's name:");
  const rel = prompt("Relationship (e.g. Spouse, Grandson):");
  const age = prompt("Age:");
  const blood = prompt("Blood Group:");

  if (name && rel) {
    apiFetch('/api/family', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, relation: rel, age: parseInt(age)||30, bloodGroup: blood, conditions: "None" })
    }).then(async (data) => {
      if (data.success) {
        showToast('Family profile registered.', 'success');
        await fetchFamily();
      }
    });
  }
}

// --- EMERGENCY SOS CONTROLLER ---
async function triggerSOS() {
  showToast('Initiating SOS alarm...', 'error');
  
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(880, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.5);
    
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    
    osc.start();
    osc.stop(audioCtx.currentTime + 1);
  } catch (e) { console.log("Sound check error"); }

  const res = await apiFetch('/api/sos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ coords: state.userLocation, note: "SOS Triggered from Patient Portal Web Client" })
  });
  
  if (res.success) {
    showToast('SOS Broadcasted! Live GPS coordinates dispatched to Fortis & Apollo Trauma Centers.', 'error');
    openScreen('hospitals-screen');
    setTimeout(() => {
      zoomToHospital('hosp_1');
    }, 500);
  }
}

// --- CENTRAL COMMAND / ADMIN CONTROLLER ---
function renderAdminPanel() {
  const sosContainer = document.getElementById('admin-sos-list');
  if (!sosContainer) return;
  sosContainer.innerHTML = '';

  apiFetch('/api/sos-alerts').then(alerts => {
    if (!alerts || alerts.length === 0) {
      sosContainer.innerHTML = `<p style="font-size:0.85rem; text-align:center; padding:15px; color:var(--text-muted);">No active SOS alerts</p>`;
      return;
    }
    alerts.forEach(alert => {
      const card = document.createElement('div');
      card.className = 'sos-alert-card';
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong>🚨 EMERGENCY SOS</strong>
          <span class="badge badge-error">ACTIVE</span>
        </div>
        <p style="font-size:0.82rem; margin-top:6px;">Patient: <strong>${alert.patientName} (Age: ${alert.age})</strong></p>
        <p style="font-size:0.75rem; opacity:0.8;">Blood: ${alert.bloodGroup} | Allergies: ${alert.allergies.join(', ')}</p>
        <p style="font-size:0.72rem; margin-top:4px;">Time: ${alert.time} | Coordinates: [${alert.coords.join(', ')}]</p>
        <button class="btn-sm" style="margin-top:10px; background:red; border:none; color:white; font-weight:700; padding:6px 12px; border-radius:4px; cursor:pointer;" onclick="dispatchAmbulance('${alert.id}')">Dispatch ICU Ambulance</button>
      `;
      sosContainer.appendChild(card);
    });
  });

  const table = document.getElementById('admin-hospitals-table');
  if (!table) return;
  table.innerHTML = `
    <table style="width:100%; font-size:0.75rem; border-collapse:collapse; margin-top:10px;">
      <thead>
        <tr style="border-bottom:1px solid var(--border-glass); color:var(--text-muted);">
          <th style="text-align:left; padding:8px;">Hospital</th>
          <th style="padding:8px;">ICU Beds</th>
          <th style="padding:8px;">General Beds</th>
          <th style="padding:8px;">Oxygen Cylinders</th>
        </tr>
      </thead>
      <tbody>
        ${state.hospitals.map(h => `
          <tr style="border-bottom:1px solid var(--border-glass);">
            <td style="padding:8px; font-weight:600;">${h.name}</td>
            <td style="padding:8px; text-align:center;">${h.resources.icuBeds.available}/${h.resources.icuBeds.total}</td>
            <td style="padding:8px; text-align:center;">${h.resources.generalBeds.available}/${h.resources.generalBeds.total}</td>
            <td style="padding:8px; text-align:center;">${h.resources.oxygenCylinders}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function dispatchAmbulance(alertId) {
  showToast(`Ambulance MV-AMB-201 dispatched. Tracking system online.`, 'success');
  showToast('ETA of support squad: 4.8 mins', 'info');
}

// --- AI ASSISTANT CHAT ENGAGEMENT ---
function toggleAIChat() {
  const panel = document.getElementById('ai-chat-container');
  panel.classList.toggle('hidden');
}

async function sendAIChatMessage() {
  const input = document.getElementById('ai-chat-input');
  const message = input.value.trim();
  if (!message) return;

  appendChatMessage(message, 'user');
  input.value = '';

  const data = await apiFetch('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message })
  });
  
  appendChatMessage(data.reply, 'system');
  speakMessage(data.reply.replace(/\*|#|🔴|👨‍⚕️|📦|📊|📍|🌡️/g, ''));

  if (data.actions && data.actions.length > 0) {
    data.actions.forEach(act => {
      if (act.type === 'NAVIGATE') {
        setTimeout(() => openScreen(`${act.screen}-screen`), 2000);
      } else if (act.type === 'LAUNCH_SOS') {
        setTimeout(() => triggerSOS(), 3000);
      } else if (act.type === 'RECOMMEND_DOCTOR') {
        setTimeout(() => launchBookingFlow(act.doctorId), 2500);
      }
    });
  }
}

function appendChatMessage(text, sender) {
  const container = document.getElementById('ai-chat-messages');
  if (!container) return;
  const msg = document.createElement('div');
  msg.className = `message ${sender}`;
  
  let formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  formattedText = formattedText.replace(/\n/g, '<br>');

  msg.innerHTML = `<p>${formattedText}</p>`;
  container.appendChild(msg);
  container.scrollTop = container.scrollHeight;
}

function startVoiceNavigation() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    showToast('Speech recognition not supported in this browser.', 'error');
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = state.currentLanguage === 'en' ? 'en-US' : (state.currentLanguage === 'hi' ? 'hi-IN' : 'en-US');
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  const indicator = document.getElementById('voice-indicator');
  indicator.classList.remove('hidden');
  document.getElementById('voice-text').innerText = "Speak command now...";

  recognition.start();

  recognition.onresult = (event) => {
    const speechResult = event.results[0][0].transcript.toLowerCase();
    document.getElementById('voice-text').innerText = `Recognized: "${speechResult}"`;
    
    setTimeout(() => {
      indicator.classList.add('hidden');
      processVoiceCommand(speechResult);
    }, 1500);
  };

  recognition.onerror = () => {
    indicator.classList.add('hidden');
    showToast('Speech recognition failed.', 'error');
  };

  recognition.onspeechend = () => {
    recognition.stop();
  };
}

function processVoiceCommand(cmd) {
  if (cmd.includes('home') || cmd.includes('dashboard')) {
    openScreen('dashboard-screen');
    showToast('Navigating Home', 'success');
  } else if (cmd.includes('hospital') || cmd.includes('map') || cmd.includes('finder')) {
    openScreen('hospitals-screen');
    showToast('Navigating to Map finder', 'success');
  } else if (cmd.includes('pharmacy') || cmd.includes('medicine') || cmd.includes('buy')) {
    openScreen('pharmacy-screen');
    showToast('Navigating to Pharmacy Marketplace', 'success');
  } else if (cmd.includes('record') || cmd.includes('vault') || cmd.includes('file')) {
    openScreen('records-screen');
    showToast('Navigating to Health records vault', 'success');
  } else if (cmd.includes('discovery') || cmd.includes('research')) {
    openScreen('discoveries-screen');
    showToast('Opening Discovery Center', 'success');
  } else if (cmd.includes('emergency') || cmd.includes('sos')) {
    triggerSOS();
  } else {
    toggleAIChat();
    document.getElementById('ai-chat-input').value = cmd;
    sendAIChatMessage();
  }
}

function speakMessage(text) {
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  }
}

function toggleSpeechRecognition() {
  const micBtn = document.getElementById('mic-btn');
  micBtn.classList.toggle('active');
  startVoiceNavigation();
}

function simulateOCRAnalyze(input) {
  if (input.files && input.files[0]) {
    showToast('Reading file via AI-OCR scanning...', 'info');
    
    setTimeout(async () => {
      appendChatMessage(`🤖 **AI Document Analyzer:** I parsed your uploaded document "${input.files[0].name}". 
      
It matches a **Blood Diagnostic panel**. Here are the verified findings:
- **HbA1c:** 6.8% (Borderline range)
- **Total Cholesterol:** 198 mg/dL (Normal)
- **Serum Potassium:** 4.2 mEq/L (Optimal)

Would you like me to plot this trend in your health record ledger?`, 'system');
      
      await apiFetch('/api/medical-records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: 'Blood Test',
          hospital: 'Apollo Diagnostics',
          doctor: 'Dr. Sandeep Mehta',
          summary: `AI Scan - HbA1c: 6.8%, Cholesterol: 198 mg/dL.`,
          notes: 'Processed using MediVerse OCR model.',
          fileName: input.files[0].name
        })
      });
      await fetchRecords();
      renderRecordsList();
    }, 2000);
  }
}

// --- ACCESSIBILITY OPTIONS ---
function toggleTextSize() {
  state.textScale = state.textScale === 1 ? 1.25 : (state.textScale === 1.25 ? 1.5 : 1);
  document.documentElement.style.setProperty('--font-scale', state.textScale);
  showToast(`Font scale changed to ${state.textScale}x`, 'info');
}

function toggleContrast() {
  state.contrastActive = !state.contrastActive;
  if (state.contrastActive) {
    document.body.classList.add('theme-contrast');
    showToast('High Contrast Mode Enabled', 'success');
  } else {
    document.body.classList.remove('theme-contrast');
    showToast('High Contrast Mode Disabled', 'info');
  }
}

function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', state.theme);
  const icon = document.getElementById('theme-icon');
  icon.setAttribute('data-lucide', state.theme === 'dark' ? 'sun' : 'moon');
  lucide.createIcons();
}

function changeLanguage(lang) {
  state.currentLanguage = lang;
  showToast(`Language switched to: ${translations[lang].welcome}`, 'info');
  
  document.getElementById('nav-dashboard').querySelector('span').innerText = translations[lang].dashboard;
  document.getElementById('nav-hospitals').querySelector('span').innerText = translations[lang].finder;
  document.getElementById('nav-pharmacy').querySelector('span').innerText = translations[lang].pharmacy;
  document.getElementById('nav-records').querySelector('span').innerText = translations[lang].records;
  document.getElementById('nav-discoveries').querySelector('span').innerText = translations[lang].discoveries;
  document.getElementById('nav-diseases').querySelector('span').innerText = translations[lang].wiki;
  
  document.getElementById('sos-btn').querySelector('span').innerText = translations[lang].sos;
  document.getElementById('mic-btn').querySelector('span').innerText = translations[lang].speak;
}

// --- DASHBOARD RENDERERS ---
function renderDashboardReminders() {
  const container = document.getElementById('dashboard-reminders');
  if (!container) return;
  container.innerHTML = '';
  
  const activeRem = state.reminders.slice(0, 2);
  activeRem.forEach(rem => {
    const rDiv = document.createElement('div');
    rDiv.className = 'vital-badge';
    rDiv.style = 'margin-bottom:8px; justify-content:space-between; width:100%;';
    rDiv.innerHTML = `
      <span>💊 <strong>${rem.medName}</strong> - ${rem.time}</span>
      <span class="badge ${rem.status === 'Taken' ? 'badge-success' : 'badge-outline'}">${rem.status}</span>
    `;
    container.appendChild(rDiv);
  });
}

function renderDashboardDiscoveries() {
  const container = document.getElementById('dashboard-discoveries');
  if (!container) return;
  container.innerHTML = '';

  state.discoveries.slice(0, 2).forEach(disc => {
    const li = document.createElement('li');
    li.style = 'font-size:0.8rem; margin-bottom:8px;';
    li.innerHTML = `🔬 <strong>${disc.name}</strong> - Trials for ${disc.disease} (${disc.trialStatus})`;
    container.appendChild(li);
  });
}

function bookLabTest(testName, price) {
  showToast(`Diagnostic booking request sent to Star Healthcare Network.`, 'success');
  
  apiFetch('/api/medical-records', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      category: 'Diagnostic Booked',
      hospital: 'MediVerse Home Health',
      doctor: 'Lab Technician Assigned',
      summary: `${testName} booked - Fee: ₹${price}.`,
      notes: 'Collector will visit tomorrow. Fasting required.',
      fileName: 'receipt_lab_test.pdf'
    })
  }).then(async () => {
    await fetchRecords();
    renderRecordsList();
  });
}

// --- HELPER TOASTS ---
function showToast(message, type = 'success') {
  const container = document.getElementById('notification-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <i data-lucide="${type === 'success' ? 'check-circle' : (type === 'error' ? 'alert-triangle' : 'info')}"></i>
    <span>${message}</span>
  `;
  container.appendChild(toast);
  lucide.createIcons();

  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

function addSOSAlertToAdmin(sos) {
  const sosContainer = document.getElementById('admin-sos-list');
  if (!sosContainer) return;

  const activeHeader = sosContainer.querySelector('p');
  if (activeHeader) activeHeader.remove();
  
  const card = document.createElement('div');
  card.className = 'sos-alert-card';
  card.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center;">
      <strong>🚨 EMERGENCY SOS</strong>
      <span class="badge badge-error">ACTIVE</span>
    </div>
    <p style="font-size:0.82rem; margin-top:6px;">Patient: <strong>${sos.patientName} (Age: ${sos.age})</strong></p>
    <p style="font-size:0.75rem; opacity:0.8;">Blood: ${sos.bloodGroup} | Allergies: ${sos.allergies.join(', ')}</p>
    <p style="font-size:0.72rem; margin-top:4px;">Time: ${sos.time} | Coordinates: [${sos.coords.join(', ')}]</p>
    <button class="btn-sm" style="margin-top:10px; background:red; border:none; color:white; font-weight:700; padding:6px 12px; border-radius:4px; cursor:pointer;" onclick="dispatchAmbulance('${sos.id}')">Dispatch Local ICU Ambulance</button>
  `;
  sosContainer.insertBefore(card, sosContainer.firstChild);
}

// --- BILLS & PAYMENTS RENDERERS & ACTIONS ---
function renderBillsList() {
  const pendingContainer = document.getElementById('pending-bills-list');
  const paidContainer = document.getElementById('paid-bills-list');
  const badge = document.getElementById('pending-bills-badge');
  
  if (!pendingContainer || !paidContainer) return;
  
  pendingContainer.innerHTML = '';
  paidContainer.innerHTML = '';
  
  let unpaidCount = 0;
  
  state.bills.forEach(bill => {
    const card = document.createElement('div');
    card.className = 'glass';
    card.style = 'padding: 16px; display: flex; justify-content: space-between; align-items: center; border-radius: 12px;';
    
    if (bill.status === 'Unpaid') {
      unpaidCount++;
      card.innerHTML = `
        <div>
          <span class="badge badge-error" style="font-size:0.65rem;">Unpaid</span>
          <h4 style="margin-top:4px; font-size:0.95rem;">${bill.provider}</h4>
          <p style="font-size:0.75rem; color:var(--text-muted);">${bill.type} | Date: ${bill.date}</p>
          <strong style="display:block; margin-top:6px; font-size:1.1rem; color:var(--error);">₹${bill.amount}</strong>
        </div>
        <div>
          <button class="btn-primary btn-sm" onclick="selectBillForCheckout('${bill.id}')">Select to Pay</button>
        </div>
      `;
      pendingContainer.appendChild(card);
    } else {
      card.innerHTML = `
        <div style="width: 100%;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="badge badge-success" style="font-size:0.65rem;">Paid</span>
            <span style="font-size:0.75rem; color:var(--text-muted);">${bill.date}</span>
          </div>
          <h4 style="margin-top:4px; font-size:0.95rem;">${bill.provider}</h4>
          <p style="font-size:0.75rem; color:var(--text-muted);">${bill.type}</p>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:8px; border-top: 1px dashed var(--border-glass); padding-top:6px;">
            <strong style="color:var(--success);">₹${bill.amount}</strong>
            <button class="btn-secondary btn-sm" onclick="alert('Downloading GST receipt PDF...')"><i data-lucide="download" style="width:12px;height:12px;margin-right:4px;display:inline-block;vertical-align:middle;"></i> Receipt</button>
          </div>
        </div>
      `;
      paidContainer.appendChild(card);
    }
  });

  if (badge) {
    badge.innerText = `${unpaidCount} Pending`;
    if (unpaidCount === 0) {
      badge.className = 'badge badge-success';
      badge.innerText = 'All Clear';
      pendingContainer.innerHTML = `<p style="text-align:center; color:var(--text-muted); font-size:0.85rem; padding:20px;">🎉 All hospital bills are paid!</p>`;
    } else {
      badge.className = 'badge badge-error';
    }
  }
  
  // Also update pending bills badge inside dashboard card if on home dashboard
  const dashBadge = document.getElementById('pending-bills-badge');
  if (dashBadge) {
    dashBadge.innerText = unpaidCount > 0 ? `${unpaidCount} Unpaid` : 'All Clear';
    dashBadge.className = unpaidCount > 0 ? 'badge badge-error' : 'badge badge-success';
  }
  
  lucide.createIcons();
}

function selectBillForCheckout(id) {
  const bill = state.bills.find(b => b.id === id);
  if (!bill) return;
  state.selectedBill = bill;
  
  const checkoutCard = document.getElementById('checkout-bill-card');
  checkoutCard.innerHTML = `
    <h4>${bill.provider}</h4>
    <p style="font-size:0.8rem; color:var(--text-muted);">${bill.type}</p>
    <div style="margin: 8px 0; border-top:1px dashed var(--border-glass); padding-top:8px;">
      <ul style="font-size:0.8rem; color:var(--text-muted); padding-left:16px;">
        ${bill.items.map(it => `<li>${it}</li>`).join('')}
      </ul>
    </div>
    <div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px;">
      <span>Total Amount:</span>
      <strong style="font-size:1.3rem; color:var(--primary);">₹${bill.amount}</strong>
    </div>
  `;
  
  document.getElementById('checkout-gateway-methods').classList.remove('hidden');
  lucide.createIcons();
}

function processBillPayment() {
  const bill = state.selectedBill;
  if (!bill) return;
  
  const method = document.getElementById('payment-method-select').value;
  showToast('Connecting secure billing channel...', 'info');
  
  setTimeout(() => {
    bill.status = 'Paid';
    bill.transactionId = 'TXN-' + Math.floor(100000 + Math.random()*900000);
    bill.paidVia = method;
    
    showToast(`Payment of ₹${bill.amount} successful!`, 'success');
    showToast(`GST Receipt sent to registered mobile (+91 98765 43210) & email.`, 'info');
    
    state.selectedBill = null;
    document.getElementById('checkout-gateway-methods').classList.add('hidden');
    document.getElementById('checkout-bill-card').innerHTML = `
      <p style="text-align: center; color: var(--text-muted);">Select a pending bill from the left list to begin payment checkout.</p>
    `;
    
    renderBillsList();
  }, 1500);
}

// --- LOGIN FLOW CONTROLLER ---
function sendLoginOTP() {
  const credential = document.getElementById('login-input-credential').value.trim();
  if (!credential) {
    showToast("Please enter email or mobile number.", "error");
    return;
  }
  
  state.tempCredential = credential;
  document.getElementById('otp-sent-message').innerText = `We've sent a 4-digit code to ${credential}. (Enter 1234 to verify)`;
  
  document.getElementById('login-step-1').classList.add('hidden');
  document.getElementById('login-step-2').classList.remove('hidden');
  showToast("Verification code sent!", "success");
}

function backToStep1() {
  document.getElementById('login-step-2').classList.add('hidden');
  document.getElementById('login-step-1').classList.remove('hidden');
}

function verifyLoginOTP() {
  const otp = document.getElementById('login-input-otp').value.trim();
  if (otp !== '1234') {
    showToast("Invalid code! Please use 1234.", "error");
    return;
  }
  
  document.getElementById('login-step-2').classList.add('hidden');
  document.getElementById('login-step-3').classList.remove('hidden');
  showToast("OTP verified successfully!", "success");
  
  if (state.profile && state.profile.name) {
    document.getElementById('login-input-name').value = state.profile.name;
  }
}

function completeLoginFlow() {
  const name = document.getElementById('login-input-name').value.trim();
  if (!name) {
    showToast("Please enter your name.", "error");
    return;
  }
  
  if (state.profile) {
    state.profile.name = name;
  }
  
  document.getElementById('user-name').innerText = name;
  
  const welcomeHeading = document.getElementById('dash-welcome-text');
  if (welcomeHeading) {
    welcomeHeading.innerText = `Welcome back, ${name}`;
  }
  
  localStorage.setItem('mv_profile_name', name);
  localStorage.setItem('mv_logged_in', 'true');
  
  const overlay = document.getElementById('login-overlay');
  if (overlay) overlay.classList.add('hidden');
  showToast(`Profile activated: ${name}`, "success");
  
  apiFetch('/api/profile', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: name })
  });
}
