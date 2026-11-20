const fs = require('fs');
const path = require('path');
const { createSimplePDF } = require('./pdf_generator');

const targetDirs = [
  path.join(__dirname, '..', 'public', 'demo-assets'),
  path.join(__dirname, '..', 'demo-assets')
];

targetDirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const docs = [
  {
    fileName: 'CBC_Report_Aarav_Sharma_DEMO.pdf',
    title: 'Complete Blood Count (CBC) Diagnostic Report',
    subtitle: 'Sunrise Diagnostic Laboratory - NABL Accredited',
    patientName: 'Aarav Sharma',
    patientId: 'MV-DEMO-001',
    hospitalName: 'Sunrise Diagnostic Laboratory',
    doctorName: 'Dr. Meenakshi Sundaram (Chief Pathologist)',
    date: '2026-11-16',
    reportNumber: 'LAB-DEMO-2026-001',
    category: 'Laboratory Reports',
    findings: [
      'Hemoglobin: 14.1 g/dL (Reference: 13.0 - 17.0 g/dL) - NORMAL',
      'Total RBC Count: 4.85 mil/uL (Reference: 4.5 - 5.5 mil/uL) - NORMAL',
      'Packed Cell Volume (PCV): 42.8% (Reference: 40.0 - 50.0%) - NORMAL',
      'Total Leucocyte Count (WBC): 6,900 /uL (Reference: 4,000 - 11,000 /uL) - NORMAL',
      'Platelet Count: 235,000 /uL (Reference: 150,000 - 450,000 /uL) - NORMAL',
      'Absolute Neutrophil Count: 4,140 /uL (60%) - NORMAL'
    ]
  },
  {
    fileName: 'Blood_Sugar_Report_Aarav_Sharma_DEMO.pdf',
    title: 'Fasting & Post-Prandial Blood Sugar Report',
    subtitle: 'Apollo Super Speciality Hospital - Central Biochemistry Lab',
    patientName: 'Aarav Sharma',
    patientId: 'MV-DEMO-001',
    hospitalName: 'Apollo Super Speciality Hospital',
    doctorName: 'Dr. Vikram Desai (Senior Consultant Diabetologist)',
    date: '2026-11-17',
    reportNumber: 'APO-BIO-2026-8812',
    category: 'Laboratory Reports',
    findings: [
      'Fasting Blood Glucose: 118 mg/dL (Reference: 70 - 99 mg/dL) - IMPAIRED FASTING',
      'Post-Prandial Glucose (2h): 154 mg/dL (Reference: < 140 mg/dL) - MILD ELEVATION',
      'HbA1c (Glycated Hemoglobin): 6.7% (Reference: < 5.7%, Target Diabetic < 7.0%) - CONTROLLED',
      'Estimated Average Glucose (eAG): 146 mg/dL',
      'Urine Microalbumin: 18 mg/g Creatinine (Reference: < 30 mg/g) - NORMAL'
    ]
  },
  {
    fileName: 'Lipid_Profile_Report_Aarav_Sharma_DEMO.pdf',
    title: 'Comprehensive Lipid & Cardiovascular Risk Panel',
    subtitle: 'City General Hospital - Pathology Department',
    patientName: 'Aarav Sharma',
    patientId: 'MV-DEMO-001',
    hospitalName: 'City General Hospital',
    doctorName: 'Dr. Sandeep Mehta (Consultant Cardiologist)',
    date: '2026-11-15',
    reportNumber: 'CGH-LIP-2026-4401',
    category: 'Laboratory Reports',
    findings: [
      'Total Cholesterol: 184 mg/dL (Desirable: < 200 mg/dL) - DESIRABLE',
      'Triglycerides: 142 mg/dL (Normal: < 150 mg/dL) - NORMAL',
      'HDL Cholesterol: 46 mg/dL (Optimal: > 40 mg/dL for Males) - OPTIMAL',
      'LDL Cholesterol (Direct): 109 mg/dL (Near Optimal: 100 - 129 mg/dL) - ACCEPTABLE',
      'VLDL Cholesterol: 28.4 mg/dL (Reference: 5 - 30 mg/dL) - NORMAL',
      'Total Chol / HDL Ratio: 4.0 (Low Risk: < 4.5)'
    ]
  },
  {
    fileName: 'Consultation_Summary_Aarav_Sharma_DEMO.pdf',
    title: 'Cardiology Outpatient Consultation Summary',
    subtitle: 'Apollo Super Speciality Hospital - Department of Cardiology',
    patientName: 'Aarav Sharma',
    patientId: 'MV-DEMO-001',
    hospitalName: 'Apollo Super Speciality Hospital',
    doctorName: 'Dr. Sandeep Mehta (Consultant Cardiologist)',
    date: '2026-11-18',
    reportNumber: 'APO-OPD-SUM-9921',
    category: 'Consultation Notes',
    findings: [
      'Chief Complaint: Routine 6-month hypertensive evaluation & ECG review.',
      'Vitals Recorded: BP: 128/82 mmHg, Pulse: 72 bpm, SpO2: 98% on room air.',
      'Clinical Assessment: Stage-1 Essential Hypertension, well controlled on Telmisartan.',
      'ECG 12-Lead Findings: Normal sinus rhythm. No acute ST-T wave changes.',
      'Plan & Advice: Continue current antihypertensive therapy. 30 mins daily walking.',
      'Next Follow-Up: Review in clinic after 3 months with repeat renal panel.'
    ]
  },
  {
    fileName: 'Sample_Prescription_Aarav_Sharma_DEMO.pdf',
    title: 'Digital Outpatient Medical Prescription',
    subtitle: 'Apollo Super Speciality Hospital - OPD Cabin 4B',
    patientName: 'Aarav Sharma',
    patientId: 'MV-DEMO-001',
    hospitalName: 'Apollo Super Speciality Hospital',
    doctorName: 'Dr. Sandeep Mehta (Consultant Cardiologist)',
    date: '2026-11-18',
    reportNumber: 'RX-APO-2026-0044',
    category: 'Prescriptions',
    findings: [
      'Rx 1: Tab Telmisartan 40mg -- Take 1 Tablet Once Daily in Morning after food (30 Days)',
      'Rx 2: Tab Metformin 500mg Extended Release -- Take 1 Tablet Once Daily with Dinner (30 Days)',
      'Rx 3: Tab Atorvastatin 10mg -- Take 1 Tablet at Bedtime (30 Days)',
      'General Instructions: Low sodium diet (< 2g/day), maintain daily blood pressure log.',
      'Emergency Warning: Contact 24/7 MediVerse SOS if chest tightness or dizziness occurs.'
    ]
  },
  {
    fileName: 'Thyroid_Profile_Priya_Reddy_DEMO.pdf',
    title: 'Total Thyroid Function Evaluation (T3, T4, TSH)',
    subtitle: 'Sunrise Multispeciality Hospital - Endocrinology Lab',
    patientName: 'Priya Reddy',
    patientId: 'MV-DEMO-002',
    hospitalName: 'Sunrise Multispeciality Hospital',
    doctorName: 'Dr. Rajeshwari Nair (Endocrinology Specialist)',
    date: '2026-11-14',
    reportNumber: 'SMH-THY-2026-3021',
    category: 'Laboratory Reports',
    findings: [
      'TSH (Ultrasensitive 3rd Gen): 2.45 uIU/mL (Reference: 0.35 - 4.94 uIU/mL) - NORMAL',
      'Total T3 (Triiodothyronine): 1.18 ng/mL (Reference: 0.70 - 2.04 ng/mL) - NORMAL',
      'Total T4 (Thyroxine): 8.4 ug/dL (Reference: 4.87 - 11.72 ug/dL) - NORMAL',
      'Free T4: 1.12 ng/dL (Reference: 0.70 - 1.48 ng/dL) - NORMAL',
      'Interpretation: Euthyroid status confirmed. No active hormone replacement indicated.'
    ]
  },
  {
    fileName: 'Vitamin_D_Report_Ravi_Kumar_DEMO.pdf',
    title: 'Serum 25-Hydroxy Vitamin D & Calcium Panel',
    subtitle: 'City General Hospital - Department of Clinical Biochemistry',
    patientName: 'Ravi Kumar',
    patientId: 'MV-DEMO-003',
    hospitalName: 'City General Hospital',
    doctorName: 'Dr. Ananya Rao (Consultant Physician)',
    date: '2026-11-12',
    reportNumber: 'CGH-VIT-2026-1922',
    category: 'Laboratory Reports',
    findings: [
      '25-OH Vitamin D Total: 18.4 ng/mL (Deficient: < 20 ng/mL, Optimal: 30 - 100 ng/mL) - DEFICIENT',
      'Serum Calcium Total: 9.3 mg/dL (Reference: 8.8 - 10.2 mg/dL) - NORMAL',
      'Serum Phosphorus: 3.4 mg/dL (Reference: 2.5 - 4.5 mg/dL) - NORMAL',
      'Alkaline Phosphatase (ALP): 78 U/L (Reference: 44 - 147 U/L) - NORMAL',
      'Clinical Recommendation: Cholecalciferol 60,000 IU sachet weekly for 8 weeks.'
    ]
  }
];

function generateAll() {
  console.log(`Generating ${docs.length} demo medical document PDFs...`);
  docs.forEach(d => {
    const pdfBuf = createSimplePDF(d);
    targetDirs.forEach(dir => {
      const dest = path.join(dir, d.fileName);
      fs.writeFileSync(dest, pdfBuf);
    });
    console.log(`  -> Created ${d.fileName} (${pdfBuf.length} bytes)`);
  });
  console.log('Demo documents successfully generated in public/demo-assets and demo-assets.');
}

if (require.main === module) {
  generateAll();
}

module.exports = { docs, generateAll };
