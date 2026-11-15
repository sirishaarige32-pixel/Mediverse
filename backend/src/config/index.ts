import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '4000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/mediverse',
  sessionSecret: process.env.SESSION_SECRET || 'mediverse_dev_session_secret_change_in_prod',
  sessionTtlDays: parseInt(process.env.SESSION_TTL_DAYS || '14', 10),
  otpTtlMinutes: parseInt(process.env.OTP_TTL_MINUTES || '10', 10),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
};
