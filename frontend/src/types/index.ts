export type UserRole = 'PATIENT' | 'DOCTOR' | 'HOSPITAL_STAFF' | 'HOSPITAL_ADMIN' | 'PLATFORM_ADMIN';

export type Language = 'en' | 'te' | 'hi';

export interface User {
  id: string;
  phone: string;
  fullName: string;
  role: UserRole;
  preferredLanguage?: Language;
}

export interface Hospital {
  id: string;
  name: string;
  registrationNumber?: string;
  phone?: string;
  receptionPhone?: string;
  emergencyPhone?: string;
  addressLine?: string;
  address?: string;
  city: string;
  district?: string;
  state: string;
  pinCode: string;
  latitude?: number;
  longitude?: number;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'SUSPENDED' | 'REJECTED';
  totalBeds?: number;
  totalGeneralBeds?: number;
  availableGeneralBeds?: number;
  totalIcuBeds?: number;
  availableIcuBeds?: number;
  departments?: string[];
  opdTimings?: string;
  distanceKm?: number;
}

export interface Doctor {
  id: string;
  userId: string;
  fullName: string;
  specialty: string;
  qualifications: string;
  medicalCouncilRegistration: string;
  yearsOfExperience: number;
  consultationFee: number;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  languagesSpoken: string[];
  hospitalName?: string;
  hospitalId?: string;
  nextAvailableSlot?: string;
}

export interface AppointmentSlot {
  id: string;
  hospitalDoctorId: string;
  slotDate: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

export interface Appointment {
  id: string;
  bookingReference: string;
  doctorName: string;
  specialty: string;
  hospitalName: string;
  appointmentDate: string;
  appointmentTime: string;
  consultationFee: number;
  status: 'SCHEDULED' | 'CONFIRMED' | 'IN_CONSULTATION' | 'COMPLETED' | 'CANCELLED' | 'NEEDS_RESCHEDULING';
  queueTokenNumber?: number;
}

export interface QueueToken {
  id: string;
  queueSessionId: string;
  tokenNumber: number;
  tokenType: 'ONLINE_BOOKING' | 'WALK_IN' | 'EMERGENCY_TRIAGE';
  status: 'WAITING' | 'CALLED' | 'IN_CONSULTATION' | 'COMPLETED' | 'MISSED';
  patientName: string;
  estimatedWaitMinutes: number;
  currentServingToken?: number;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  recordCategory: 'PRESCRIPTION' | 'LAB_REPORT' | 'IMAGING' | 'DISCHARGE_SUMMARY' | 'VACCINATION';
  clinicalSummary: string;
  documentUrl?: string;
  createdAt: string;
  doctorName?: string;
  hospitalName?: string;
}
