import { Router, Request, Response } from 'express';

export const billsRouter = Router();

const MOCK_BILLS = [
  {
    id: 'inv-101',
    invoiceNumber: 'INV-2026-7819',
    patientId: 'pat-1',
    patientName: 'Ramesh Varma',
    hospitalId: 'hosp-1',
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
    serviceCategory: 'OPD_CONSULTATION',
    amount: 800,
    taxAmount: 0,
    totalAmount: 800,
    paymentStatus: 'PAID',
    paymentMethod: 'ONLINE_UPI',
    insuranceClaimStatus: 'NOT_APPLICABLE',
    paidAt: '2026-11-18 09:15',
    dueDate: '2026-11-18',
    itemDetails: [
      { description: 'OPD Specialist Consultation - Dr. Srinivas Rao, MD (Cardiology)', quantity: 1, unitPrice: 800, total: 800 },
    ],
  },
  {
    id: 'inv-102',
    invoiceNumber: 'INV-2026-7820',
    patientId: 'pat-1',
    patientName: 'Ramesh Varma',
    hospitalId: 'hosp-1',
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
    serviceCategory: 'LAB_TEST',
    amount: 1450,
    taxAmount: 0,
    totalAmount: 1450,
    paymentStatus: 'PENDING',
    insuranceClaimStatus: 'PRE_AUTH_APPROVED',
    dueDate: '2026-11-20',
    itemDetails: [
      { description: 'Complete Blood Count (CBC) with Differential [LOINC-57021-8]', quantity: 1, unitPrice: 450, total: 450 },
      { description: 'HbA1c & Fasting Glucose Automated Assay', quantity: 1, unitPrice: 650, total: 650 },
      { description: 'Phlebotomy Vacutainer & Sample Custody Fee', quantity: 1, unitPrice: 350, total: 350 },
    ],
  },
];

// GET /api/v1/bills
billsRouter.get('/', (req: Request, res: Response) => {
  return res.json({ success: true, bills: MOCK_BILLS });
});

// POST /api/v1/bills/:id/pay
billsRouter.post('/:id/pay', (req: Request, res: Response) => {
  const { id } = req.params;
  const { paymentMethod } = req.body;
  return res.json({
    success: true,
    invoiceId: id,
    paymentStatus: 'PAID',
    transactionId: `tx_rzp_${Math.random().toString(36).slice(2, 12)}`,
    message: 'Payment verified and settled successfully via simulated gateway.',
  });
});
