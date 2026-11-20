import { Router, Request, Response } from 'express';
import { query } from '../../database/pool.js';

export const appointmentsRouter = Router();

const MOCK_APPOINTMENTS = [
  {
    id: 'apt-1',
    bookingReference: 'BK-2026-901',
    doctorName: 'Dr. Srinivas Rao',
    specialty: 'Cardiology',
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
    appointmentDate: '2026-11-18',
    appointmentTime: '04:15 PM',
    consultationFee: 800,
    status: 'IN_CONSULTATION',
    queueTokenNumber: 12,
  },
  {
    id: 'apt-2',
    bookingReference: 'BK-2026-842',
    doctorName: 'Dr. Priya Nair',
    specialty: 'Endocrinology',
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
    appointmentDate: '2026-11-24',
    appointmentTime: '10:30 AM',
    consultationFee: 700,
    status: 'CONFIRMED',
    queueTokenNumber: 4,
  },
];

// GET /api/v1/appointments/my
appointmentsRouter.get('/my', async (req: Request, res: Response) => {
  return res.json({ success: true, appointments: MOCK_APPOINTMENTS });
});

// POST /api/v1/appointments
appointmentsRouter.post('/', async (req: Request, res: Response) => {
  const { doctorId, slotId, appointmentDate, appointmentTime, consultationFee } = req.body;
  const bookingRef = `BK-2026-${Math.floor(1000 + Math.random() * 9000)}`;

  const newApt = {
    id: `apt-${Date.now()}`,
    bookingReference: bookingRef,
    doctorName: 'Dr. Srinivas Rao',
    specialty: 'Cardiology',
    hospitalName: 'Apollo Speciality Hospital, Hyderabad',
    appointmentDate: appointmentDate || new Date().toISOString().slice(0, 10),
    appointmentTime: appointmentTime || '04:30 PM',
    consultationFee: consultationFee || 800,
    status: 'CONFIRMED',
    queueTokenNumber: Math.floor(10 + Math.random() * 20),
  };

  return res.status(201).json({
    success: true,
    appointment: newApt,
    message: `Appointment confirmed! Reference: ${bookingRef}. Queue token assigned.`,
  });
});

// POST /api/v1/appointments/:id/cancel
appointmentsRouter.post('/:id/cancel', async (req: Request, res: Response) => {
  const { id } = req.params;
  return res.json({
    success: true,
    message: 'Appointment cancelled. Slot freed back to inventory.',
  });
});
