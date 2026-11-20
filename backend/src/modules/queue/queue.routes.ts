import { Router, Request, Response } from 'express';

export const queueRouter = Router();

// GET /api/v1/queue/tokens/my
queueRouter.get('/tokens/my', (req: Request, res: Response) => {
  return res.json({
    success: true,
    tokens: [
      {
        id: 'tok-1',
        queueSessionId: 'sess-cardio-1',
        tokenNumber: 14,
        tokenType: 'ONLINE_BOOKING',
        status: 'WAITING',
        patientName: 'Ramesh Varma',
        estimatedWaitMinutes: 18,
        currentServingToken: 12,
        doctorName: 'Dr. Srinivas Rao',
        department: 'Cardiology',
        cabin: 'Cabin 204',
      },
    ],
  });
});

// POST /api/v1/queue/tokens (Walk-in or Emergency)
queueRouter.post('/tokens', (req: Request, res: Response) => {
  const { patientName, department, isEmergency } = req.body;
  const tokenNumber = isEmergency ? Math.floor(1 + Math.random() * 5) : Math.floor(25 + Math.random() * 20);

  return res.status(201).json({
    success: true,
    token: {
      id: `tok-${Date.now()}`,
      tokenNumber,
      tokenType: isEmergency ? 'EMERGENCY_TRIAGE' : 'WALK_IN',
      status: 'WAITING',
      patientName: patientName || 'Walk-In Patient',
      department: department || 'General Medicine',
      estimatedWaitMinutes: isEmergency ? 2 : 25,
      currentServingToken: 20,
    },
    message: `Token #${tokenNumber} dispensed successfully.`,
  });
});
