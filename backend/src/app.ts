import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { config } from './config/index.js';
import { errorHandler } from './middleware/errorHandler.js';

// Module Routers
import { authRouter } from './modules/auth/auth.routes.js';
import { hospitalsRouter } from './modules/hospitals/hospitals.routes.js';
import { doctorsRouter } from './modules/doctors/doctors.routes.js';
import { appointmentsRouter } from './modules/appointments/appointments.routes.js';
import { queueRouter } from './modules/queue/queue.routes.js';
import { recordsRouter } from './modules/records/records.routes.js';
import { laboratoryRouter } from './modules/laboratory/laboratory.routes.js';
import { pharmacyRouter } from './modules/pharmacy/pharmacy.routes.js';
import { billsRouter } from './modules/bills/bills.routes.js';
import { integrationsRouter } from './modules/integrations/integrations.routes.js';

export const app = express();

// Security & Parsing Middleware
app.use(helmet());
app.use(
  cors({
    origin: config.corsOrigin,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// Health Check Endpoint
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    service: 'MediVerse AI Core API',
    version: '0.3.0',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
  });
});

// Mount Module Routers
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/hospitals', hospitalsRouter);
app.use('/api/v1/doctors', doctorsRouter);
app.use('/api/v1/appointments', appointmentsRouter);
app.use('/api/v1/queue', queueRouter);
app.use('/api/v1/records', recordsRouter);
app.use('/api/v1/laboratory', laboratoryRouter);
app.use('/api/v1/pharmacy', pharmacyRouter);
app.use('/api/v1/bills', billsRouter);
app.use('/api/v1/integrations', integrationsRouter);

// Centralized Error Handling
app.use(errorHandler);
