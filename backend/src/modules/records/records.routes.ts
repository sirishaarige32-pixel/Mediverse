import { Router, Request, Response } from 'express';

export const recordsRouter = Router();

const MOCK_RECORDS = [
  {
    id: 'mr-1',
    patientId: 'pat-1',
    recordCategory: 'PRESCRIPTION',
    clinicalSummary: 'Tab Telmisartan 40mg OD, Tab Rosuvastatin 10mg HS. Dietary sodium restriction advised.',
    createdAt: '2026-11-10 11:30',
    doctorName: 'Dr. Srinivas Rao',
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
  },
  {
    id: 'mr-2',
    patientId: 'pat-1',
    recordCategory: 'LAB_REPORT',
    clinicalSummary: 'Serum Lipid Profile & Fasting Glucose. Triglycerides elevated at 188 mg/dL.',
    createdAt: '2026-11-08 09:15',
    doctorName: 'Dr. Srinivas Rao',
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
  },
];

// GET /api/v1/records
recordsRouter.get('/', (req: Request, res: Response) => {
  return res.json({ success: true, records: MOCK_RECORDS });
});

// GET /api/v1/records/:id
recordsRouter.get('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const rec = MOCK_RECORDS.find((r) => r.id === id) || MOCK_RECORDS[0];
  return res.json({ success: true, record: rec });
});

// POST /api/v1/records/consent
recordsRouter.post('/consent', (req: Request, res: Response) => {
  const { doctorId, purpose, expiryDays } = req.body;
  return res.json({
    success: true,
    consentId: `cid-${Date.now()}`,
    message: `Digital consent granted to doctor for ${purpose || 'EHR access'} (valid for ${expiryDays || 7} days).`,
  });
});
