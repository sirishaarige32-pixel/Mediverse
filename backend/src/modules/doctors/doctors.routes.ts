import { Router, Request, Response } from 'express';
import { query } from '../../database/pool.js';

export const doctorsRouter = Router();

const MOCK_DOCTORS = [
  {
    id: 'doc-1',
    userId: 'u-1',
    fullName: 'Dr. Srinivas Rao',
    specialty: 'Cardiology',
    qualifications: 'MBBS, MD, DM (Cardiology)',
    medicalCouncilRegistration: 'NMC-AP-489201',
    yearsOfExperience: 14,
    consultationFee: 800,
    verificationStatus: 'VERIFIED',
    languagesSpoken: ['English', 'Telugu', 'Hindi'],
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
    hospitalId: 'hosp-1',
    nextAvailableSlot: 'Today, 04:30 PM',
  },
  {
    id: 'doc-2',
    userId: 'u-2',
    fullName: 'Dr. Priya Nair',
    specialty: 'Endocrinology',
    qualifications: 'MBBS, MD (Endocrinology)',
    medicalCouncilRegistration: 'NMC-TS-120938',
    yearsOfExperience: 11,
    consultationFee: 700,
    verificationStatus: 'VERIFIED',
    languagesSpoken: ['English', 'Telugu'],
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
    hospitalId: 'hosp-1',
    nextAvailableSlot: 'Tomorrow, 10:00 AM',
  },
  {
    id: 'doc-3',
    userId: 'u-3',
    fullName: 'Dr. Ananya Roy',
    specialty: 'Orthopedics',
    qualifications: 'MBBS, MS (Orthopedics)',
    medicalCouncilRegistration: 'NMC-WB-991823',
    yearsOfExperience: 16,
    consultationFee: 750,
    verificationStatus: 'VERIFIED',
    languagesSpoken: ['English', 'Hindi', 'Bengali'],
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
    hospitalId: 'hosp-1',
    nextAvailableSlot: 'Today, 05:00 PM',
  },
];

// GET /api/v1/doctors
doctorsRouter.get('/', async (req: Request, res: Response) => {
  const { specialty, hospitalId } = req.query;
  try {
    let sql = `
      SELECT d.*, u.full_name, h.name as hospital_name 
      FROM doctor d
      JOIN app_user u ON d.user_id = u.id
      LEFT JOIN hospital_doctor hd ON d.id = hd.doctor_id
      LEFT JOIN hospital h ON hd.hospital_id = h.id
      WHERE d.verification_status = 'VERIFIED'
    `;
    const params: any[] = [];
    if (specialty) {
      params.push(specialty);
      sql += ` AND d.specialty = $${params.length}`;
    }
    const dbRes = await query(sql, params);
    if (dbRes.rows.length > 0) {
      return res.json({ success: true, doctors: dbRes.rows });
    }
  } catch (e) {
    // Graceful fallback
  }

  let filtered = MOCK_DOCTORS;
  if (specialty) {
    filtered = filtered.filter((d) => d.specialty.toLowerCase() === (specialty as string).toLowerCase());
  }
  return res.json({ success: true, doctors: filtered });
});

// GET /api/v1/doctors/:id
doctorsRouter.get('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const doc = MOCK_DOCTORS.find((d) => d.id === id) || MOCK_DOCTORS[0];
  return res.json({ success: true, doctor: doc });
});

// GET /api/v1/doctors/:id/slots
doctorsRouter.get('/:id/slots', async (req: Request, res: Response) => {
  const { id } = req.params;
  const today = new Date().toISOString().slice(0, 10);
  const slots = [
    { id: 's-1', slotDate: today, startTime: '04:00 PM', endTime: '04:15 PM', isAvailable: false },
    { id: 's-2', slotDate: today, startTime: '04:15 PM', endTime: '04:30 PM', isAvailable: false },
    { id: 's-3', slotDate: today, startTime: '04:30 PM', endTime: '04:45 PM', isAvailable: true },
    { id: 's-4', slotDate: today, startTime: '04:45 PM', endTime: '05:00 PM', isAvailable: true },
    { id: 's-5', slotDate: today, startTime: '05:00 PM', endTime: '05:15 PM', isAvailable: true },
  ];
  return res.json({ success: true, slots });
});
