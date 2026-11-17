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

export interface PharmacyOffering {
  pharmacyId: string;
  pharmacyName: string;
  isVerified: boolean;
  distanceKm?: number;
  sellingPrice: number;
  mrp: number;
  discountPercent: number;
  savings: number;
  stockStatus: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
  deliveryAvailable: boolean;
  deliveryTime?: string;
  isSponsored?: boolean;
}

export interface Medicine {
  id: string;
  name: string;
  brand: string;
  genericName: string;
  activeIngredient: string;
  strength: string;
  dosageForm: 'TABLET' | 'CAPSULE' | 'SYRUP' | 'INJECTION' | 'INHALER' | 'DROPS' | 'OINTMENT';
  packSize: string;
  mrp: number;
  sellingPrice: number;
  discountPercent: number;
  savings: number;
  pharmacyName: string;
  pharmacyId: string;
  stockStatus: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
  prescriptionRequired: boolean;
  lastPriceUpdate: string;
  rating?: number;
  reviewsCount?: number;
  popularityScore: number;
  category: 'CARDIOLOGY' | 'DIABETES' | 'ANTIBIOTIC' | 'ANALGESIC' | 'GASTRO' | 'RESPIRATORY' | 'VITAMINS' | 'SKINCARE';
  manufacturer: string;
  description: string;
  safetyAdvice?: {
    warnings: string[];
    sideEffects: string[];
    dosageInstruction: string;
  };
  pharmacyOfferings: PharmacyOffering[];
  genericEquivalent?: {
    id: string;
    name: string;
    brand: string;
    mrp: number;
    sellingPrice: number;
    discountPercent: number;
    savings: number;
    pharmacyName: string;
  };
}

export interface CartItem {
  medicine: Medicine;
  quantity: number;
  selectedPharmacy: PharmacyOffering;
}
