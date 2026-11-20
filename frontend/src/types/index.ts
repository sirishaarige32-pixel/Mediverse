export type UserRole =
  | 'PATIENT'
  | 'DOCTOR'
  | 'HOSPITAL_STAFF'
  | 'HOSPITAL_ADMIN'
  | 'PLATFORM_ADMIN'
  | 'LAB_TECHNICIAN'
  | 'LAB_SUPERVISOR'
  | 'RECEPTIONIST';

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

export interface HospitalDepartment {
  id: string;
  hospitalId: string;
  name: string;
  headDoctorId?: string;
  headDoctorName?: string;
  activeDoctorsCount: number;
  totalConsultationsToday: number;
  currentQueueLength: number;
  floorWing: string;
}

export interface HospitalStaffMember {
  id: string;
  hospitalId: string;
  userId: string;
  fullName: string;
  phone: string;
  role: 'HOSPITAL_STAFF' | 'RECEPTIONIST' | 'LAB_TECHNICIAN' | 'LAB_SUPERVISOR' | 'NURSE';
  department?: string;
  isActive: boolean;
  joinedDate: string;
}

export interface DoctorSchedule {
  id: string;
  doctorHospitalId: string;
  dayOfWeek: number; // 0-6 (Sun-Sat)
  dayName: string;
  shiftStart: string; // '09:00'
  shiftEnd: string;   // '13:00'
  slotDurationMinutes: number;
  maxPatientsPerSlot: number;
  isPaused: boolean;
  roomNumber: string;
}

export interface LabResultItem {
  id: string;
  parameterName: string;
  value: string;
  unit: string;
  referenceRange: string;
  flag?: 'NORMAL' | 'HIGH' | 'LOW' | 'CRITICAL';
}

export interface LabSpecimen {
  id: string;
  labOrderId: string;
  barcode: string;
  specimenType: string;
  collectedAt?: string;
  collectedByName?: string;
  storageCondition?: 'AMBIENT' | 'REFRIGERATED_4C' | 'FROZEN_MINUS_20C';
  status: 'PENDING' | 'COLLECTED' | 'REJECTED' | 'IN_TRANSIT';
}

export interface LabOrder {
  id: string;
  orderNumber: string;
  hospitalId: string;
  hospitalName?: string;
  patientId: string;
  patientName: string;
  patientPhone?: string;
  patientAge?: number;
  patientGender?: string;
  orderingDoctorId?: string;
  orderingDoctorName?: string;
  testCode: string;
  testName: string;
  category: 'Hematology' | 'Biochemistry' | 'Microbiology' | 'Radiology' | 'Pathology' | 'Immunology';
  priority: 'ROUTINE' | 'URGENT' | 'STAT_EMERGENCY';
  status: 'ORDERED' | 'SAMPLE_COLLECTED' | 'PROCESSING' | 'PENDING_SUPERVISOR_APPROVAL' | 'FINALIZED' | 'REJECTED' | 'CANCELLED';
  clinicalNotes?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
  specimen?: LabSpecimen;
  results?: LabResultItem[];
  reportFileUrl?: string;
  reportFileSize?: string;
  verificationSource?: string;
}

export interface LabIntegration {
  id: string;
  hospitalId: string;
  name: string;
  protocol: 'MANUAL_UPLOAD' | 'FHIR_R4' | 'HL7_V2' | 'VENDOR_REST';
  endpointUrl?: string;
  authType: 'NONE' | 'API_KEY' | 'MUTUAL_TLS' | 'OAUTH2';
  isActive: boolean;
  autoPublishEnabled: boolean;
  lastSyncAt?: string;
  healthStatus: 'HEALTHY' | 'WARNING' | 'FAILED' | 'NOT_CONFIGURED';
}

export interface LabInboundEvent {
  id: string;
  integrationId: string;
  integrationName: string;
  eventType: string;
  payloadSummary: string;
  status: 'RECEIVED' | 'PROCESSED' | 'FAILED' | 'DEAD_LETTER';
  retryCount: number;
  errorMessage?: string;
  receivedAt: string;
}

export interface BillInvoice {
  id: string;
  invoiceNumber: string;
  patientId: string;
  patientName: string;
  hospitalId: string;
  hospitalName: string;
  serviceCategory: 'OPD_CONSULTATION' | 'LAB_TEST' | 'PHARMACY' | 'EMERGENCY' | 'PROCEDURE';
  amount: number;
  taxAmount: number;
  totalAmount: number;
  paymentStatus: 'PAID' | 'PENDING' | 'REFUNDED' | 'FAILED';
  paymentMethod?: 'ONLINE_UPI' | 'CREDIT_CARD' | 'NET_BANKING' | 'CASH_COUNTER' | 'INSURANCE_TPA';
  insuranceClaimStatus?: 'NOT_APPLICABLE' | 'PRE_AUTH_APPROVED' | 'CLAIM_SUBMITTED' | 'SETTLED';
  paidAt?: string;
  dueDate: string;
  itemDetails: { description: string; quantity: number; unitPrice: number; total: number }[];
}

export interface MedicalDiscoveryArticle {
  id: string;
  title: string;
  category: 'CARDIOLOGY' | 'ONCOLOGY' | 'NEUROLOGY' | 'GENOMICS' | 'INFECTIOUS_DISEASES' | 'AI_HEALTH';
  summary: string;
  sourceJournal: string;
  publishedDate: string;
  doi?: string;
  evidenceLevel: 'META_ANALYSIS' | 'CLINICAL_TRIAL_PHASE_3' | 'SYSTEMATIC_REVIEW' | 'PEER_REVIEWED';
  keyFindings: string[];
  clinicalSignificance: string;
}

export interface DiseaseWikiEntry {
  id: string;
  diseaseName: string;
  scientificName: string;
  icdCode: string;
  category: 'INFECTIOUS' | 'CHRONIC' | 'AUTOIMMUNE' | 'LIFESTYLE' | 'GENETIC' | 'ACUTE';
  commonSymptoms: string[];
  redFlagEmergencySigns: string[];
  preventiveMeasures: string[];
  treatmentOverview: string;
  disclaimer: string;
}

export interface IntegrationServiceStatus {
  id: string;
  name: string;
  category: 'MAPPING' | 'STORAGE' | 'SMS_OTP' | 'PAYMENT' | 'AI_MODELS' | 'DIAGNOSTICS' | 'HEALTH_EXCHANGE' | 'TELEMEDICINE';
  provider: string;
  status: 'CONNECTED' | 'SIMULATED' | 'DISCONNECTED' | 'ERROR';
  mode: 'MOCK_SANDBOX' | 'PRODUCTION';
  configuredEnvKeys: string[];
  missingEnvKeys: string[];
  lastTestedAt?: string;
  pingLatencyMs?: number;
  featuresSupported: string[];
  documentationLink: string;
}
