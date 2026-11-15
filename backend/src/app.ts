import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { config } from './config/index.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { errorHandler } from './middleware/errorHandler.js';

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

// Centralized Error Handling
app.use(errorHandler);
