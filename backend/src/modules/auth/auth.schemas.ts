import { z } from 'zod';

export const SendOtpSchema = z.object({
  phone: z.string().regex(/^\+91[6-9]\d{9}$/, 'Must be a valid 10-digit Indian mobile number prefixed with +91 (e.g. +919876543210)'),
  purpose: z.enum(['LOGIN', 'REGISTRATION', 'PASSWORD_RESET', 'EMERGENCY_ACCESS']).default('LOGIN'),
});

export const VerifyOtpSchema = z.object({
  phone: z.string().regex(/^\+91[6-9]\d{9}$/, 'Must be a valid 10-digit Indian mobile number prefixed with +91'),
  otp: z.string().min(4, 'OTP must be at least 4 digits').max(6, 'OTP cannot exceed 6 digits'),
  purpose: z.enum(['LOGIN', 'REGISTRATION', 'PASSWORD_RESET', 'EMERGENCY_ACCESS']).default('LOGIN'),
});

export const RegisterUserSchema = z.object({
  phone: z.string().regex(/^\+91[6-9]\d{9}$/, 'Must be a valid 10-digit Indian mobile number prefixed with +91'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters').max(100),
  role: z.enum(['PATIENT', 'DOCTOR', 'HOSPITAL_STAFF', 'HOSPITAL_ADMIN', 'PLATFORM_ADMIN']).default('PATIENT'),
  languagePreference: z.enum(['en', 'te', 'hi']).default('en'),
});

export type SendOtpInput = z.infer<typeof SendOtpSchema>;
export type VerifyOtpInput = z.infer<typeof VerifyOtpSchema>;
export type RegisterUserInput = z.infer<typeof RegisterUserSchema>;
