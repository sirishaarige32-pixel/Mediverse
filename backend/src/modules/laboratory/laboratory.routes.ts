import { Router, Request, Response } from 'express';

export const laboratoryRouter = Router();

const MOCK_LAB_ORDERS = [
  {
    id: 'ord-101',
    orderNumber: 'LAB-2026-0891',
    hospitalId: 'hosp-1',
    patientName: 'Ramesh Varma',
    patientPhone: '+91 98480 22334',
    testCode: 'LOINC-57021-8',
    testName: 'Complete Blood Count (CBC) with Differential',
    category: 'Hematology',
    priority: 'STAT_EMERGENCY',
    status: 'SAMPLE_COLLECTED',
    clinicalNotes: 'Pre-op cardiac assessment; rule out acute infection/anemia',
    createdAt: '2026-11-18 07:30',
    specimen: {
      id: 'spec-1',
      barcode: 'BAR-EDTA-88219',
      specimenType: 'Whole Blood (EDTA)',
      collectedAt: '2026-11-18 08:10',
      collectedByName: 'Phlebotomist S. Meena',
      status: 'COLLECTED',
    },
  },
  {
    id: 'ord-102',
    orderNumber: 'LAB-2026-0892',
    hospitalId: 'hosp-1',
    patientName: 'Sunita Sharma',
    patientPhone: '+91 94401 55667',
    testCode: 'LOINC-4548-4',
    testName: 'HbA1c & Fasting Lipid Panel',
    category: 'Biochemistry',
    priority: 'ROUTINE',
    status: 'PENDING_SUPERVISOR_APPROVAL',
    clinicalNotes: 'Type 2 Diabetes quarterly monitoring. Prior HbA1c: 7.8%',
    createdAt: '2026-11-18 06:45',
    specimen: {
      id: 'spec-2',
      barcode: 'BAR-SER-44910',
      specimenType: 'Serum & Fluoride Plasma',
      collectedAt: '2026-11-18 07:15',
      collectedByName: 'Phlebotomist K. Kumar',
      status: 'COLLECTED',
    },
  },
];

// GET /api/v1/laboratory/orders
laboratoryRouter.get('/orders', (req: Request, res: Response) => {
  return res.json({ success: true, orders: MOCK_LAB_ORDERS });
});

// POST /api/v1/laboratory/orders
laboratoryRouter.post('/orders', (req: Request, res: Response) => {
  const { patientName, testName, category, priority, clinicalNotes } = req.body;
  const orderNumber = `LAB-2026-${Math.floor(1000 + Math.random() * 9000)}`;

  const newOrder = {
    id: `ord-${Date.now()}`,
    orderNumber,
    hospitalId: 'hosp-1',
    patientName: patientName || 'Patient',
    testCode: `TEST-${Math.floor(100 + Math.random() * 900)}`,
    testName: testName || 'Diagnostic Panel',
    category: category || 'Hematology',
    priority: priority || 'ROUTINE',
    status: 'ORDERED',
    clinicalNotes: clinicalNotes || 'Routine investigation',
    createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
  };

  return res.status(201).json({
    success: true,
    order: newOrder,
    message: `Test order #${orderNumber} created. Awaiting specimen collection.`,
  });
});

// POST /api/v1/laboratory/specimens/collect
laboratoryRouter.post('/specimens/collect', (req: Request, res: Response) => {
  const { orderId, barcode, specimenType, phlebotomistName } = req.body;
  return res.json({
    success: true,
    message: `Specimen ${barcode} collected and transitioned to SAMPLE_COLLECTED.`,
  });
});

// POST /api/v1/laboratory/orders/:id/upload
laboratoryRouter.post('/orders/:id/upload', (req: Request, res: Response) => {
  const { id } = req.params;
  const { results, summary } = req.body;
  return res.json({
    success: true,
    message: `Results uploaded for order ${id}. Staged for supervisor approval.`,
  });
});

// POST /api/v1/laboratory/orders/:id/review
laboratoryRouter.post('/orders/:id/review', (req: Request, res: Response) => {
  const { id } = req.params;
  const { decision, reason } = req.body;
  return res.json({
    success: true,
    decision,
    message: decision === 'APPROVE' ? `Order ${id} approved & finalized.` : `Order ${id} rejected: ${reason}`,
  });
});
