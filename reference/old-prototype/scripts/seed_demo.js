const fs = require('fs');
const path = require('path');
const { generateAll } = require('./generate_demo_documents');

const DB_PATH = path.join(__dirname, '..', 'db.json');

function seedDemoData() {
  console.log('--- MediVerse AI Demo Environment Seeding ---');

  // Step 1: Ensure PDF documents exist
  generateAll();

  // Step 2: Read current DB
  let db = {};
  if (fs.existsSync(DB_PATH)) {
    try {
      db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    } catch (e) {
      console.error('Error reading db.json:', e);
      db = {};
    }
  }

  // Ensure collections exist
  const collections = [
    'users', 'hospitals', 'doctors', 'appointments', 'queueTokens',
    'medicalRecords', 'hospitalPatientMappings', 'consentRequests',
    'consentAudits', 'labOrders', 'labUploads'
  ];
  collections.forEach(c => {
    if (!db[c]) db[c] = [];
  });

  // Check if demo data already seeded to ensure idempotency
  const alreadySeeded = db.users.some(u => u.isDemo && u.id === 'usr_demo_pat_1');
  if (alreadySeeded) {
    console.log('Demo environment already seeded. Skipping duplicate insertion.');
    return { success: true, message: 'Already seeded' };
  }

  // 1. Demo Patients
  const demoPatients = [
    {
      id: 'usr_demo_pat_1',
      patientId: 'MV-DEMO-001',
      name: 'Aarav Sharma',
      role: 'PATIENT',
      email: 'aarav.sharma@email.com',
      phone: '+91 98765 43210',
      status: 'ACTIVE',
      age: 68,
      gender: 'Male',
      bloodGroup: 'O +ve',
      address: '402, Green Glen Layout, Bellandur, Bengaluru, Karnataka - 560103',
      emergencyContact: { name: 'Priya Sharma (Daughter)', phone: '+91 98765 43210' },
      isDemo: true,
      isDemoProfile: true,
      demoLabel: 'SYNTHETIC DEMO PATIENT - NOT A REAL INDIVIDUAL',
      createdAt: '2026-01-05'
    },
    {
      id: 'usr_demo_pat_2',
      patientId: 'MV-DEMO-002',
      name: 'Priya Reddy',
      role: 'PATIENT',
      email: 'priya.reddy@email.com',
      phone: '+91 98765 11223',
      status: 'ACTIVE',
      age: 34,
      gender: 'Female',
      bloodGroup: 'B +ve',
      address: '12/A, Madhapur, Hyderabad, Telangana - 500081',
      emergencyContact: { name: 'Srinivas Reddy (Spouse)', phone: '+91 98765 11224' },
      isDemo: true,
      isDemoProfile: true,
      demoLabel: 'SYNTHETIC DEMO PATIENT - NOT A REAL INDIVIDUAL',
      createdAt: '2026-01-10'
    },
    {
      id: 'usr_demo_pat_3',
      patientId: 'MV-DEMO-003',
      name: 'Ravi Kumar',
      role: 'PATIENT',
      email: 'ravi.kumar@email.com',
      phone: '+91 98765 33445',
      status: 'ACTIVE',
      age: 42,
      gender: 'Male',
      bloodGroup: 'A +ve',
      address: '88, Indiranagar 100ft Road, Bengaluru, Karnataka - 560038',
      emergencyContact: { name: 'Sunita Kumar (Sister)', phone: '+91 98765 33446' },
      isDemo: true,
      isDemoProfile: true,
      demoLabel: 'SYNTHETIC DEMO PATIENT - NOT A REAL INDIVIDUAL',
      createdAt: '2026-01-15'
    }
  ];

  // 2. Demo Hospitals (Apollo, City General, Sunrise Multispeciality)
  const demoHospitals = [
    {
      id: 'hosp_demo_1',
      name: 'Apollo Super Speciality Hospital',
      code: 'APO',
      type: 'Private Super Speciality',
      phone: '+91 80 4668 8888',
      rating: 4.8,
      distance: '1.2 km',
      duration: '5 mins',
      emergency: true,
      openStatus: 'Open 24/7',
      coords: [12.9279, 77.683],
      overview: 'Fictional demonstration tertiary hospital with advanced cardiology and general medicine OPDs.',
      departments: ['Cardiology', 'General Medicine', 'Emergency Care', 'Orthopaedics'],
      verified: true,
      verifiedBadge: 'State Verified (Demo)',
      operatingStatus: 'OPERATIONAL',
      isDemo: true,
      demoDisclaimer: 'Fictional demonstration entity. Not an actual hospital integration.'
    },
    {
      id: 'hosp_demo_2',
      name: 'City General Hospital',
      code: 'CGH',
      type: 'Public Multispeciality',
      phone: '+91 80 2200 4400',
      rating: 4.5,
      distance: '3.8 km',
      duration: '15 mins',
      emergency: true,
      openStatus: 'Open 24/7',
      coords: [12.9716, 77.5946],
      overview: 'Fictional demonstration public hospital providing paediatrics, dermatology, and emergency services.',
      departments: ['Paediatrics', 'Dermatology', 'General Medicine', 'Pathology'],
      verified: true,
      verifiedBadge: 'NABH Accredited (Demo)',
      operatingStatus: 'OPERATIONAL',
      isDemo: true,
      demoDisclaimer: 'Fictional demonstration entity. Not an actual hospital integration.'
    },
    {
      id: 'hosp_demo_3',
      name: 'Sunrise Multispeciality Hospital',
      code: 'SMH',
      type: 'Advanced Super Speciality',
      phone: '+91 80 3388 9900',
      rating: 4.7,
      distance: '5.2 km',
      duration: '20 mins',
      emergency: true,
      openStatus: 'Open 24/7',
      coords: [12.9352, 77.6245],
      overview: 'Fictional demonstration super speciality healthcare facility offering orthopaedics and gynaecology.',
      departments: ['Orthopaedics', 'Gynaecology', 'Cardiology', 'Endocrinology'],
      verified: true,
      verifiedBadge: 'NABH Accredited (Demo)',
      operatingStatus: 'OPERATIONAL',
      isDemo: true,
      demoDisclaimer: 'Fictional demonstration entity. Not an actual hospital integration.'
    }
  ];

  // 3. Demo Doctors (6 fictional doctors)
  const demoDoctors = [
    {
      id: 'doc_demo_1',
      name: 'Dr. Sandeep Mehta',
      specialization: 'Cardiology',
      hospitalId: 'hosp_demo_1',
      hospitalName: 'Apollo Super Speciality Hospital',
      department: 'Cardiology',
      roomNumber: 'OPD Cabin 4B',
      qualification: 'MBBS, MD, DM (Cardiology)',
      experience: '18 Years',
      consultationFee: 800,
      patientsWaiting: 4,
      rating: 4.9,
      isDemo: true
    },
    {
      id: 'doc_demo_2',
      name: 'Dr. Vikram Desai',
      specialization: 'General Medicine',
      hospitalId: 'hosp_demo_1',
      hospitalName: 'Apollo Super Speciality Hospital',
      department: 'General Medicine',
      roomNumber: 'OPD Cabin 101',
      qualification: 'MBBS, MD (Internal Medicine)',
      experience: '14 Years',
      consultationFee: 600,
      patientsWaiting: 2,
      rating: 4.7,
      isDemo: true
    },
    {
      id: 'doc_demo_3',
      name: 'Dr. Ananya Rao',
      specialization: 'Paediatrics',
      hospitalId: 'hosp_demo_2',
      hospitalName: 'City General Hospital',
      department: 'Paediatrics',
      roomNumber: 'Pediatrics Suite 2A',
      qualification: 'MBBS, DCH, DNB (Paediatrics)',
      experience: '11 Years',
      consultationFee: 500,
      patientsWaiting: 3,
      rating: 4.8,
      isDemo: true
    },
    {
      id: 'doc_demo_4',
      name: 'Dr. Sneha Kulkarni',
      specialization: 'Dermatology',
      hospitalId: 'hosp_demo_2',
      hospitalName: 'City General Hospital',
      department: 'Dermatology',
      roomNumber: 'Derma Suite 3B',
      qualification: 'MBBS, MD (Dermatology)',
      experience: '9 Years',
      consultationFee: 550,
      patientsWaiting: 1,
      rating: 4.6,
      isDemo: true
    },
    {
      id: 'doc_demo_5',
      name: 'Dr. Rajeshwari Nair',
      specialization: 'Orthopaedics',
      hospitalId: 'hosp_demo_3',
      hospitalName: 'Sunrise Multispeciality Hospital',
      department: 'Orthopaedics',
      roomNumber: 'Ortho Wing 105',
      qualification: 'MBBS, MS (Orthopaedics)',
      experience: '16 Years',
      consultationFee: 750,
      patientsWaiting: 5,
      rating: 4.9,
      isDemo: true
    },
    {
      id: 'doc_demo_6',
      name: 'Dr. Meera Nambiar',
      specialization: 'Gynaecology',
      hospitalId: 'hosp_demo_3',
      hospitalName: 'Sunrise Multispeciality Hospital',
      department: 'Gynaecology',
      roomNumber: 'Women Wellness Cabin 2',
      qualification: 'MBBS, MS, DGO (Obstetrics & Gynaecology)',
      experience: '15 Years',
      consultationFee: 700,
      patientsWaiting: 2,
      rating: 4.8,
      isDemo: true
    }
  ];

  // 4. Demo Laboratory
  const demoLab = {
    id: 'lab_demo_sunrise',
    name: 'Sunrise Diagnostic Laboratory',
    code: 'LAB',
    type: 'Clinical Reference Pathology',
    address: 'Sunrise Healthcare Campus, Sector 4, Bengaluru',
    phone: '+91 80 4455 6677',
    accreditation: 'NABL & ICMR Synthetic Demo Certified',
    isDemo: true,
    demoDisclaimer: 'Fictional demonstration entity.'
  };

  // 5. Hospital Patient Mappings (MRNs)
  const demoMappings = [
    {
      id: 'map_demo_1',
      patientId: 'MV-DEMO-001',
      patientName: 'Aarav Sharma',
      hospitalId: 'hosp_demo_1',
      hospitalName: 'Apollo Super Speciality Hospital',
      mrn: 'APO-MRN-9021',
      registeredAt: '2026-01-15T09:00:00.000Z',
      status: 'ACTIVE',
      isVerified: true,
      isDemo: true
    },
    {
      id: 'map_demo_2',
      patientId: 'MV-DEMO-001',
      patientName: 'Aarav Sharma',
      hospitalId: 'hosp_demo_2',
      hospitalName: 'City General Hospital',
      mrn: 'CGH-MRN-4412',
      registeredAt: '2026-02-10T11:30:00.000Z',
      status: 'ACTIVE',
      isVerified: true,
      isDemo: true
    },
    {
      id: 'map_demo_3',
      patientId: 'MV-DEMO-001',
      patientName: 'Aarav Sharma',
      hospitalId: 'hosp_demo_3',
      hospitalName: 'Sunrise Multispeciality Hospital',
      mrn: 'SMH-MRN-1089',
      registeredAt: '2026-03-01T14:15:00.000Z',
      status: 'ACTIVE',
      isVerified: true,
      isDemo: true
    },
    {
      id: 'map_demo_4',
      patientId: 'MV-DEMO-002',
      patientName: 'Priya Reddy',
      hospitalId: 'hosp_demo_2',
      hospitalName: 'City General Hospital',
      mrn: 'CGH-MRN-7781',
      registeredAt: '2026-02-14T10:00:00.000Z',
      status: 'ACTIVE',
      isVerified: true,
      isDemo: true
    },
    {
      id: 'map_demo_5',
      patientId: 'MV-DEMO-002',
      patientName: 'Priya Reddy',
      hospitalId: 'hosp_demo_3',
      hospitalName: 'Sunrise Multispeciality Hospital',
      mrn: 'SMH-MRN-3312',
      registeredAt: '2026-02-28T16:20:00.000Z',
      status: 'ACTIVE',
      isVerified: true,
      isDemo: true
    },
    {
      id: 'map_demo_6',
      patientId: 'MV-DEMO-003',
      patientName: 'Ravi Kumar',
      hospitalId: 'hosp_demo_1',
      hospitalName: 'Apollo Super Speciality Hospital',
      mrn: 'APO-MRN-5520',
      registeredAt: '2026-03-05T09:45:00.000Z',
      status: 'ACTIVE',
      isVerified: true,
      isDemo: true
    }
  ];

  // 6. Demo Appointments (multi-hospital)
  const demoAppointments = [
    {
      id: 'apt_demo_101',
      patientId: 'MV-DEMO-001',
      patientName: 'Aarav Sharma',
      phone: '+91 98765 43210',
      hospitalId: 'hosp_demo_1',
      hospitalName: 'Apollo Super Speciality Hospital',
      doctorId: 'doc_demo_1',
      doctorName: 'Dr. Sandeep Mehta',
      specialization: 'Cardiology',
      department: 'Cardiology',
      date: '2026-11-18',
      time: '10:00 AM',
      status: 'Confirmed',
      queueStatus: 'WAITING',
      tokenId: 'qtok_demo_101',
      tokenNumber: 'APO-CARD-012',
      fee: 800,
      qrCode: 'APT-APO-CARD-101',
      isDemo: true
    },
    {
      id: 'apt_demo_102',
      patientId: 'MV-DEMO-001',
      patientName: 'Aarav Sharma',
      phone: '+91 98765 43210',
      hospitalId: 'hosp_demo_2',
      hospitalName: 'City General Hospital',
      doctorId: 'doc_demo_3',
      doctorName: 'Dr. Ananya Rao',
      specialization: 'Paediatrics',
      department: 'Paediatrics',
      date: '2026-11-19',
      time: '02:30 PM',
      status: 'Confirmed',
      queueStatus: 'BOOKED',
      fee: 500,
      qrCode: 'APT-CGH-PED-102',
      isDemo: true
    },
    {
      id: 'apt_demo_103',
      patientId: 'MV-DEMO-001',
      patientName: 'Aarav Sharma',
      phone: '+91 98765 43210',
      hospitalId: 'hosp_demo_3',
      hospitalName: 'Sunrise Multispeciality Hospital',
      doctorId: 'doc_demo_5',
      doctorName: 'Dr. Rajeshwari Nair',
      specialization: 'Orthopaedics',
      department: 'Orthopaedics',
      date: '2026-11-20',
      time: '11:15 AM',
      status: 'Confirmed',
      queueStatus: 'BOOKED',
      fee: 750,
      qrCode: 'APT-SMH-ORT-103',
      isDemo: true
    },
    {
      id: 'apt_demo_104',
      patientId: 'MV-DEMO-001',
      patientName: 'Aarav Sharma',
      phone: '+91 98765 43210',
      hospitalId: 'hosp_demo_1',
      hospitalName: 'Apollo Super Speciality Hospital',
      doctorId: 'doc_demo_2',
      doctorName: 'Dr. Vikram Desai',
      specialization: 'General Medicine',
      department: 'General Medicine',
      date: '2026-11-10',
      time: '10:30 AM',
      status: 'Completed',
      queueStatus: 'COMPLETED',
      tokenNumber: 'APO-GEN-004',
      prescriptionId: 'rec_demo_5',
      fee: 600,
      qrCode: 'APT-APO-GEN-104',
      isDemo: true
    },
    {
      id: 'apt_demo_105',
      patientId: 'MV-DEMO-001',
      patientName: 'Aarav Sharma',
      phone: '+91 98765 43210',
      hospitalId: 'hosp_demo_2',
      hospitalName: 'City General Hospital',
      doctorId: 'doc_demo_4',
      doctorName: 'Dr. Sneha Kulkarni',
      specialization: 'Dermatology',
      department: 'Dermatology',
      date: '2026-11-05',
      time: '04:00 PM',
      status: 'Completed',
      queueStatus: 'COMPLETED',
      tokenNumber: 'CGH-DERM-018',
      fee: 550,
      qrCode: 'APT-CGH-DERM-105',
      isDemo: true
    },
    {
      id: 'apt_demo_106',
      patientId: 'MV-DEMO-001',
      patientName: 'Aarav Sharma',
      phone: '+91 98765 43210',
      hospitalId: 'hosp_demo_3',
      hospitalName: 'Sunrise Multispeciality Hospital',
      doctorId: 'doc_demo_6',
      doctorName: 'Dr. Meera Nambiar',
      specialization: 'Gynaecology',
      department: 'Gynaecology',
      date: '2026-11-12',
      time: '03:00 PM',
      status: 'Cancelled',
      queueStatus: 'CANCELLED',
      fee: 700,
      qrCode: 'APT-SMH-GYN-106',
      isDemo: true
    },
    {
      id: 'apt_demo_201',
      patientId: 'MV-DEMO-002',
      patientName: 'Priya Reddy',
      phone: '+91 98765 11223',
      hospitalId: 'hosp_demo_2',
      hospitalName: 'City General Hospital',
      doctorId: 'doc_demo_2',
      doctorName: 'Dr. Vikram Desai',
      specialization: 'General Medicine',
      department: 'General Medicine',
      date: '2026-11-18',
      time: '09:45 AM',
      status: 'Confirmed',
      queueStatus: 'IN_CONSULTATION',
      tokenId: 'qtok_demo_102',
      tokenNumber: 'CGH-GEN-025',
      fee: 600,
      qrCode: 'APT-CGH-GEN-201',
      isDemo: true
    }
  ];

  // 7. Demo Queue Tokens
  const demoTokens = [
    {
      id: 'qtok_demo_101',
      tokenNumber: 'APO-CARD-012',
      patientId: 'MV-DEMO-001',
      patientName: 'Aarav Sharma',
      phone: '+91 98765 43210',
      age: 68,
      gender: 'Male',
      hospitalId: 'hosp_demo_1',
      hospitalName: 'Apollo Super Speciality Hospital',
      department: 'Cardiology',
      doctorId: 'doc_demo_1',
      doctorName: 'Dr. Sandeep Mehta',
      roomNumber: 'OPD Cabin 4B',
      date: '2026-11-18',
      appointmentId: 'apt_demo_101',
      source: 'APPOINTMENT',
      queueSessionId: 'SES-APO-CARD-20261118-MORN',
      status: 'WAITING',
      priority: 'Senior Citizen',
      chiefComplaint: 'Follow-up for hypertension and ECG review',
      vitals: { bp: '138/84 mmHg', pulse: '74 bpm', spo2: '98%', temp: '98.4 F' },
      timeIssued: '09:30 AM',
      timeCheckedIn: '09:35 AM',
      isDemo: true
    },
    {
      id: 'qtok_demo_102',
      tokenNumber: 'CGH-GEN-025',
      patientId: 'MV-DEMO-002',
      patientName: 'Priya Reddy',
      phone: '+91 98765 11223',
      age: 34,
      gender: 'Female',
      hospitalId: 'hosp_demo_2',
      hospitalName: 'City General Hospital',
      department: 'General Medicine',
      doctorId: 'doc_demo_2',
      doctorName: 'Dr. Vikram Desai',
      roomNumber: 'OPD Cabin 101',
      date: '2026-11-18',
      appointmentId: 'apt_demo_201',
      source: 'APPOINTMENT',
      queueSessionId: 'SES-CGH-GEN-20261118-MORN',
      status: 'IN_CONSULTATION',
      priority: 'Normal',
      chiefComplaint: 'Viral fever symptoms and mild body ache',
      vitals: { bp: '118/78 mmHg', pulse: '82 bpm', spo2: '99%', temp: '99.8 F' },
      timeIssued: '09:15 AM',
      timeCheckedIn: '09:20 AM',
      timeCalled: '09:40 AM',
      timeConsultationStarted: '09:45 AM',
      isDemo: true
    },
    {
      id: 'qtok_demo_103',
      tokenNumber: 'SMH-ORTH-008',
      patientId: 'MV-DEMO-003',
      patientName: 'Ravi Kumar',
      phone: '+91 98765 33445',
      age: 42,
      gender: 'Male',
      hospitalId: 'hosp_demo_3',
      hospitalName: 'Sunrise Multispeciality Hospital',
      department: 'Orthopaedics',
      doctorId: 'doc_demo_5',
      doctorName: 'Dr. Rajeshwari Nair',
      roomNumber: 'Ortho Wing 105',
      date: '2026-11-18',
      appointmentId: null,
      source: 'WALK_IN',
      queueSessionId: 'SES-SMH-ORTH-20261118-MORN',
      status: 'WAITING',
      priority: 'Walk-in',
      chiefComplaint: 'Right ankle sprain sustained during sports',
      vitals: { bp: '124/80 mmHg', pulse: '78 bpm', spo2: '98%', temp: '98.2 F' },
      timeIssued: '10:10 AM',
      timeCheckedIn: '10:12 AM',
      isDemo: true
    },
    {
      id: 'qtok_demo_104',
      tokenNumber: 'LAB-2026-0081',
      patientId: 'MV-DEMO-001',
      patientName: 'Aarav Sharma',
      phone: '+91 98765 43210',
      age: 68,
      gender: 'Male',
      hospitalId: 'lab_demo_sunrise',
      hospitalName: 'Sunrise Diagnostic Laboratory',
      department: 'Clinical Pathology',
      doctorId: null,
      doctorName: 'Dr. Meenakshi Sundaram',
      roomNumber: 'Phlebotomy Desk 3',
      date: '2026-11-18',
      appointmentId: null,
      source: 'WALK_IN',
      queueSessionId: 'SES-LAB-20261118-DAY',
      status: 'CHECKED_IN',
      priority: 'Fasting Sample',
      chiefComplaint: 'Repeat Fasting Glucose and Lipid screening',
      vitals: { bp: '136/82 mmHg', pulse: '72 bpm', spo2: '98%', temp: '98.4 F' },
      timeIssued: '08:30 AM',
      timeCheckedIn: '08:35 AM',
      isDemo: true
    }
  ];

  // 8. Demo Medical Records (7 records)
  const demoRecords = [
    {
      id: 'rec_demo_1',
      patientId: 'MV-DEMO-001',
      patientName: 'Aarav Sharma',
      category: 'Laboratory Reports',
      hospital: 'Sunrise Diagnostic Laboratory',
      doctor: 'Dr. Meenakshi Sundaram (Chief Pathologist)',
      date: '2026-11-16',
      summary: 'Complete Blood Count (CBC) Diagnostic Report',
      notes: 'DEMO DOCUMENT — NOT A REAL MEDICAL REPORT — NOT FOR CLINICAL USE. Validated automated hematology panel.',
      reportStatus: 'Finalized',
      documentVersion: 'v1.0',
      verificationStatus: 'Digitally Certified',
      fileName: 'CBC_Report_Aarav_Sharma_DEMO.pdf',
      fileUrl: '/demo-assets/CBC_Report_Aarav_Sharma_DEMO.pdf',
      size: '2.4 KB',
      isDemo: true
    },
    {
      id: 'rec_demo_2',
      patientId: 'MV-DEMO-001',
      patientName: 'Aarav Sharma',
      category: 'Laboratory Reports',
      hospital: 'Apollo Super Speciality Hospital',
      doctor: 'Dr. Vikram Desai (Senior Consultant Diabetologist)',
      date: '2026-11-17',
      summary: 'Fasting & Post-Prandial Blood Sugar Report',
      notes: 'DEMO DOCUMENT — NOT A REAL MEDICAL REPORT — NOT FOR CLINICAL USE. Plasma glucose evaluation.',
      reportStatus: 'Finalized',
      documentVersion: 'v1.0',
      verificationStatus: 'Digitally Certified',
      fileName: 'Blood_Sugar_Report_Aarav_Sharma_DEMO.pdf',
      fileUrl: '/demo-assets/Blood_Sugar_Report_Aarav_Sharma_DEMO.pdf',
      size: '2.4 KB',
      isDemo: true
    },
    {
      id: 'rec_demo_3',
      patientId: 'MV-DEMO-001',
      patientName: 'Aarav Sharma',
      category: 'Laboratory Reports',
      hospital: 'City General Hospital',
      doctor: 'Dr. Sandeep Mehta (Consultant Cardiologist)',
      date: '2026-11-15',
      summary: 'Comprehensive Lipid & Cardiovascular Risk Panel',
      notes: 'DEMO DOCUMENT — NOT A REAL MEDICAL REPORT — NOT FOR CLINICAL USE. Lipid fractions calibrated.',
      reportStatus: 'Finalized',
      documentVersion: 'v1.0',
      verificationStatus: 'Digitally Certified',
      fileName: 'Lipid_Profile_Report_Aarav_Sharma_DEMO.pdf',
      fileUrl: '/demo-assets/Lipid_Profile_Report_Aarav_Sharma_DEMO.pdf',
      size: '2.4 KB',
      isDemo: true
    },
    {
      id: 'rec_demo_4',
      patientId: 'MV-DEMO-001',
      patientName: 'Aarav Sharma',
      category: 'Consultation Notes',
      hospital: 'Apollo Super Speciality Hospital',
      doctor: 'Dr. Sandeep Mehta (Consultant Cardiologist)',
      date: '2026-11-18',
      summary: 'Cardiology Outpatient Consultation Summary',
      notes: 'DEMO DOCUMENT — NOT A REAL MEDICAL REPORT — NOT FOR CLINICAL USE. Blood pressure stable on current medical regimen.',
      reportStatus: 'Finalized',
      documentVersion: 'v1.0',
      verificationStatus: 'Digitally Certified',
      fileName: 'Consultation_Summary_Aarav_Sharma_DEMO.pdf',
      fileUrl: '/demo-assets/Consultation_Summary_Aarav_Sharma_DEMO.pdf',
      size: '2.5 KB',
      isDemo: true
    },
    {
      id: 'rec_demo_5',
      patientId: 'MV-DEMO-001',
      patientName: 'Aarav Sharma',
      category: 'Prescriptions',
      hospital: 'Apollo Super Speciality Hospital',
      doctor: 'Dr. Sandeep Mehta (Consultant Cardiologist)',
      date: '2026-11-18',
      summary: 'Digital Outpatient Medical Prescription',
      notes: 'DEMO DOCUMENT — NOT A REAL MEDICAL REPORT — NOT FOR CLINICAL USE. Digital e-Prescription with QR verification.',
      reportStatus: 'Finalized',
      documentVersion: 'v1.0',
      verificationStatus: 'Digitally Certified',
      fileName: 'Sample_Prescription_Aarav_Sharma_DEMO.pdf',
      fileUrl: '/demo-assets/Sample_Prescription_Aarav_Sharma_DEMO.pdf',
      size: '2.4 KB',
      isDemo: true
    },
    {
      id: 'rec_demo_6',
      patientId: 'MV-DEMO-002',
      patientName: 'Priya Reddy',
      category: 'Laboratory Reports',
      hospital: 'Sunrise Multispeciality Hospital',
      doctor: 'Dr. Rajeshwari Nair (Endocrinology Specialist)',
      date: '2026-11-14',
      summary: 'Total Thyroid Function Evaluation (T3, T4, TSH)',
      notes: 'DEMO DOCUMENT — NOT A REAL MEDICAL REPORT — NOT FOR CLINICAL USE. Hormonal baseline assessment.',
      reportStatus: 'Finalized',
      documentVersion: 'v1.0',
      verificationStatus: 'Digitally Certified',
      fileName: 'Thyroid_Profile_Priya_Reddy_DEMO.pdf',
      fileUrl: '/demo-assets/Thyroid_Profile_Priya_Reddy_DEMO.pdf',
      size: '2.4 KB',
      isDemo: true
    },
    {
      id: 'rec_demo_7',
      patientId: 'MV-DEMO-003',
      patientName: 'Ravi Kumar',
      category: 'Laboratory Reports',
      hospital: 'City General Hospital',
      doctor: 'Dr. Ananya Rao (Consultant Physician)',
      date: '2026-11-12',
      summary: 'Serum 25-Hydroxy Vitamin D & Calcium Panel',
      notes: 'DEMO DOCUMENT — NOT A REAL MEDICAL REPORT — NOT FOR CLINICAL USE. Deficiency profile.',
      reportStatus: 'Finalized',
      documentVersion: 'v1.0',
      verificationStatus: 'Digitally Certified',
      fileName: 'Vitamin_D_Report_Ravi_Kumar_DEMO.pdf',
      fileUrl: '/demo-assets/Vitamin_D_Report_Ravi_Kumar_DEMO.pdf',
      size: '2.4 KB',
      isDemo: true
    }
  ];

  // 9. Demo Consent Requests & Audits
  const demoConsentRequests = [
    {
      id: 'con_demo_1',
      hospitalId: 'hosp_demo_2',
      hospitalName: 'City General Hospital',
      doctorName: 'Dr. Ananya Rao',
      patientId: 'MV-DEMO-001',
      patientName: 'Aarav Sharma',
      requestedCategories: ['Laboratory Reports', 'Consultation Notes'],
      grantedCategories: ['Laboratory Reports', 'Consultation Notes'],
      purpose: 'Cardiovascular assessment second opinion and pediatric family correlation',
      durationHours: 168,
      status: 'GRANTED',
      requestedAt: '2026-11-17T08:00:00.000Z',
      grantedAt: '2026-11-17T08:30:00.000Z',
      expiresAt: '2026-11-24T08:30:00.000Z',
      isDemo: true
    },
    {
      id: 'con_demo_2',
      hospitalId: 'hosp_demo_3',
      hospitalName: 'Sunrise Multispeciality Hospital',
      doctorName: 'Dr. Rajeshwari Nair',
      patientId: 'MV-DEMO-001',
      patientName: 'Aarav Sharma',
      requestedCategories: ['Prescriptions'],
      grantedCategories: [],
      purpose: 'Orthopaedic bone density medication reconciliation',
      durationHours: 72,
      status: 'PENDING',
      requestedAt: '2026-11-18T09:00:00.000Z',
      grantedAt: null,
      expiresAt: null,
      isDemo: true
    }
  ];

  const demoConsentAudits = [
    {
      id: 'ca_demo_1',
      timestamp: '2026-11-17T08:30:00.000Z',
      actor: 'Aarav Sharma (Patient)',
      action: 'CONSENT_GRANTED',
      details: 'Granted access to Laboratory Reports, Consultation Notes to City General Hospital for 7 days',
      isDemo: true
    },
    {
      id: 'ca_demo_2',
      timestamp: '2026-11-17T09:15:00.000Z',
      actor: 'Dr. Ananya Rao (City General Hospital)',
      action: 'CROSS_HOSPITAL_RECORD_ACCESSED',
      details: 'Successfully accessed CBC & Lipid profile for Aarav Sharma under verified consent con_demo_1',
      isDemo: true
    },
    {
      id: 'ca_demo_3',
      timestamp: '2026-11-18T08:45:00.000Z',
      actor: 'Dr. Meera Nambiar (Sunrise Multispeciality Hospital)',
      action: 'ACCESS_DENIED_NO_CONSENT',
      details: 'Attempted access to Prescription records for Aarav Sharma was rejected (No active consent).',
      isDemo: true
    }
  ];

  // 10. Demo Lab Orders & Uploads
  const demoLabOrders = [
    {
      id: 'ord_demo_lab_1',
      orderNumber: 'LAB-ORD-DEMO-001',
      patientId: 'MV-DEMO-001',
      patientName: 'Aarav Sharma',
      hospitalId: 'hosp_demo_1',
      doctorName: 'Dr. Sandeep Mehta',
      testName: 'Complete Blood Count (CBC)',
      category: 'Hematology',
      priority: 'Routine',
      status: 'Finalized & Released',
      isSigned: true,
      supervisor: 'Dr. Meenakshi Sundaram',
      createdAt: '2026-11-16T08:00:00.000Z',
      releasedAt: '2026-11-16T11:30:00.000Z',
      isDemo: true
    },
    {
      id: 'ord_demo_lab_2',
      orderNumber: 'LAB-ORD-DEMO-002',
      patientId: 'MV-DEMO-001',
      patientName: 'Aarav Sharma',
      hospitalId: 'hosp_demo_1',
      doctorName: 'Dr. Vikram Desai',
      testName: 'Fasting Blood Glucose',
      category: 'Biochemistry',
      priority: 'Fasting',
      status: 'Awaiting Pathologist Signature',
      isSigned: false,
      supervisor: null,
      createdAt: '2026-11-18T07:30:00.000Z',
      isDemo: true
    }
  ];

  const demoLabUploads = [
    {
      id: 'upl_demo_1',
      orderId: 'ord_demo_lab_1',
      orderNumber: 'LAB-ORD-DEMO-001',
      patientId: 'MV-DEMO-001',
      patientName: 'Aarav Sharma',
      testName: 'Complete Blood Count (CBC)',
      hospitalId: 'lab_demo_sunrise',
      fileName: 'CBC_Report_Aarav_Sharma_DEMO.pdf',
      fileSize: '2.4 KB',
      fileHash: 'sha256-demo-cbc-v1',
      technicianId: 'stf_2',
      technicianName: 'Rajesh Kumar (Technician)',
      uploadedAt: '2026-11-16T10:00:00.000Z',
      supervisorId: 'stf_3',
      supervisorName: 'Dr. Meenakshi Sundaram',
      approvalStatus: 'APPROVED',
      status: 'APPROVED',
      version: 'v1.0',
      reviewedAt: '2026-11-16T11:30:00.000Z',
      notes: 'Initial clinical report uploaded and finalized.',
      isDemo: true
    },
    {
      id: 'upl_demo_2',
      orderId: 'ord_demo_lab_2',
      orderNumber: 'LAB-ORD-DEMO-002',
      patientId: 'MV-DEMO-001',
      patientName: 'Aarav Sharma',
      testName: 'Fasting Blood Glucose',
      hospitalId: 'lab_demo_sunrise',
      fileName: 'Blood_Sugar_Report_Aarav_Sharma_DEMO.pdf',
      fileSize: '2.4 KB',
      fileHash: 'sha256-demo-glucose-v1',
      technicianId: 'stf_2',
      technicianName: 'Rajesh Kumar (Technician)',
      uploadedAt: '2026-11-18T09:00:00.000Z',
      supervisorId: null,
      supervisorName: null,
      approvalStatus: 'PENDING_APPROVAL',
      status: 'PENDING_APPROVAL',
      version: 'v1.0',
      reviewedAt: null,
      notes: 'Awaiting laboratory supervisor signature.',
      isDemo: true
    }
  ];

  // Append records (without duplicating)
  demoPatients.forEach(p => db.users.unshift(p));
  demoHospitals.forEach(h => db.hospitals.unshift(h));
  demoDoctors.forEach(d => db.doctors.unshift(d));
  if (!db.hospitals.some(h => h.id === demoLab.id)) db.hospitals.unshift(demoLab);
  demoMappings.forEach(m => db.hospitalPatientMappings.unshift(m));
  demoAppointments.forEach(a => db.appointments.unshift(a));
  demoTokens.forEach(t => db.queueTokens.unshift(t));
  demoRecords.forEach(r => db.medicalRecords.unshift(r));
  demoConsentRequests.forEach(c => db.consentRequests.unshift(c));
  demoConsentAudits.forEach(ca => db.consentAudits.unshift(ca));
  demoLabOrders.forEach(o => db.labOrders.unshift(o));
  demoLabUploads.forEach(u => db.labUploads.unshift(u));

  // Write updated DB
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');

  console.log('Demo data successfully seeded:');
  console.log(`  - ${demoPatients.length} demo patients`);
  console.log(`  - ${demoHospitals.length} demo hospitals + 1 lab`);
  console.log(`  - ${demoDoctors.length} demo doctors`);
  console.log(`  - ${demoMappings.length} hospital-patient MRN mappings`);
  console.log(`  - ${demoAppointments.length} multi-hospital appointments`);
  console.log(`  - ${demoTokens.length} independent queue tokens`);
  console.log(`  - ${demoRecords.length} unified medical records`);
  console.log(`  - ${demoConsentRequests.length} consent requests & ${demoConsentAudits.length} audit logs`);

  return { success: true };
}

if (require.main === module) {
  seedDemoData();
}

module.exports = { seedDemoData };
