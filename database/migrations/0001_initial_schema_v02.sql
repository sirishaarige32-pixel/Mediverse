-- MediVerse AI - Schema Migration 0001: Baseline Schema v0.2
-- Core Healthcare Entity Models, Verification, Scheduling, and Audit Framework

-- Required Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Core Enumerations
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM (
        'PATIENT',
        'DOCTOR',
        'HOSPITAL_STAFF',
        'HOSPITAL_ADMIN',
        'PLATFORM_ADMIN'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE verification_status AS ENUM (
        'PENDING',
        'VERIFIED',
        'REJECTED',
        'SUSPENDED'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE appointment_status AS ENUM (
        'SCHEDULED',
        'CONFIRMED',
        'CHECKED_IN',
        'IN_CONSULTATION',
        'COMPLETED',
        'CANCELLED',
        'RESCHEDULED',
        'NEEDS_RESCHEDULING',
        'NO_SHOW'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE queue_token_status AS ENUM (
        'WAITING',
        'CALLED',
        'IN_CONSULTATION',
        'COMPLETED',
        'SKIPPED',
        'CANCELLED'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE token_type AS ENUM (
        'ONLINE_BOOKING',
        'WALK_IN',
        'EMERGENCY'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE consent_status AS ENUM (
        'REQUESTED',
        'GRANTED',
        'DENIED',
        'REVOKED',
        'EXPIRED'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE record_category AS ENUM (
        'PRESCRIPTION',
        'LAB_REPORT',
        'IMAGING',
        'DISCHARGE_SUMMARY',
        'VACCINATION',
        'SELF_UPLOAD'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. Core Identity: app_user
CREATE TABLE IF NOT EXISTS app_user (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone VARCHAR(20) NOT NULL UNIQUE,
    email VARCHAR(255) UNIQUE,
    full_name VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'PATIENT',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_app_user_phone ON app_user(phone);
CREATE INDEX IF NOT EXISTS idx_app_user_email ON app_user(email);
CREATE INDEX IF NOT EXISTS idx_app_user_role ON app_user(role);

-- 3. Hospital Entity
CREATE TABLE IF NOT EXISTS hospital (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    registration_number VARCHAR(100) NOT NULL UNIQUE,
    hospital_type VARCHAR(100) NOT NULL DEFAULT 'General Hospital',
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    address_line TEXT NOT NULL,
    village_or_town VARCHAR(100),
    city VARCHAR(100) NOT NULL,
    district VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pin_code VARCHAR(20) NOT NULL,
    latitude DECIMAL(10, 7),
    longitude DECIMAL(10, 7),
    verification_status verification_status NOT NULL DEFAULT 'PENDING',
    emergency_services_verified BOOLEAN NOT NULL DEFAULT FALSE,
    opd_timings JSONB DEFAULT '{"mon_fri": "08:00-20:00", "sat": "08:00-14:00", "sun": "Emergency Only"}'::jsonb,
    facilities TEXT[] DEFAULT ARRAY[]::TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_hospital_city ON hospital(city);
CREATE INDEX IF NOT EXISTS idx_hospital_district ON hospital(district);
CREATE INDEX IF NOT EXISTS idx_hospital_pincode ON hospital(pin_code);
CREATE INDEX IF NOT EXISTS idx_hospital_status ON hospital(verification_status);

-- 4. Hospital Departments
CREATE TABLE IF NOT EXISTS department (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id UUID NOT NULL REFERENCES hospital(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(hospital_id, name)
);

CREATE INDEX IF NOT EXISTS idx_department_hospital ON department(hospital_id);

-- 5. Hospital Staff Membership
CREATE TABLE IF NOT EXISTS hospital_member (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id UUID NOT NULL REFERENCES hospital(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES app_user(id) ON DELETE CASCADE,
    staff_role VARCHAR(50) NOT NULL DEFAULT 'STAFF', -- 'ADMIN', 'STAFF', 'RECEPTIONIST'
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(hospital_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_hospital_member_lookup ON hospital_member(hospital_id, user_id);

-- 6. Doctor Entity
CREATE TABLE IF NOT EXISTS doctor (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES app_user(id) ON DELETE CASCADE,
    medical_council_registration VARCHAR(100) NOT NULL UNIQUE,
    qualifications VARCHAR(255) NOT NULL,
    experience_years INT NOT NULL DEFAULT 0,
    biography TEXT,
    languages TEXT[] DEFAULT ARRAY['English', 'Hindi']::TEXT[],
    verification_status verification_status NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_doctor_registration ON doctor(medical_council_registration);
CREATE INDEX IF NOT EXISTS idx_doctor_status ON doctor(verification_status);

-- 7. Doctor Specialties
CREATE TABLE IF NOT EXISTS doctor_specialty (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    doctor_id UUID NOT NULL REFERENCES doctor(id) ON DELETE CASCADE,
    specialty_name VARCHAR(150) NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    UNIQUE(doctor_id, specialty_name)
);

CREATE INDEX IF NOT EXISTS idx_doctor_specialty_lookup ON doctor_specialty(specialty_name);

-- 8. Hospital-Doctor Affiliation
CREATE TABLE IF NOT EXISTS hospital_doctor (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id UUID NOT NULL REFERENCES hospital(id) ON DELETE CASCADE,
    doctor_id UUID NOT NULL REFERENCES doctor(id) ON DELETE CASCADE,
    department_id UUID REFERENCES department(id) ON DELETE SET NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    consultation_fee NUMERIC(10, 2) NOT NULL CHECK (consultation_fee >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(hospital_id, doctor_id)
);

CREATE INDEX IF NOT EXISTS idx_hospital_doctor_lookup ON hospital_doctor(hospital_id, doctor_id);

-- 9. Consultation Fee History
CREATE TABLE IF NOT EXISTS consultation_fee_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_doctor_id UUID NOT NULL REFERENCES hospital_doctor(id) ON DELETE CASCADE,
    old_fee NUMERIC(10, 2) NOT NULL,
    new_fee NUMERIC(10, 2) NOT NULL,
    changed_by UUID NOT NULL REFERENCES app_user(id),
    effective_from TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. Doctor Schedule Template (Weekly Recurring Rules)
CREATE TABLE IF NOT EXISTS schedule_template (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_doctor_id UUID NOT NULL REFERENCES hospital_doctor(id) ON DELETE CASCADE,
    day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sunday, 6=Saturday
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    slot_duration_minutes INT NOT NULL DEFAULT 15 CHECK (slot_duration_minutes > 0),
    max_patients INT DEFAULT 20,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_template_times CHECK (start_time < end_time)
);

CREATE INDEX IF NOT EXISTS idx_schedule_template_doc ON schedule_template(hospital_doctor_id, day_of_week);

-- 11. Schedule Change Requests
CREATE TABLE IF NOT EXISTS schedule_change_request (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_doctor_id UUID NOT NULL REFERENCES hospital_doctor(id) ON DELETE CASCADE,
    requested_by UUID NOT NULL REFERENCES doctor(id),
    effective_date DATE NOT NULL,
    change_type VARCHAR(50) NOT NULL, -- 'LEAVE', 'EMERGENCY_UNAVAILABLE', 'RESCHEDULE_HOURS'
    reason TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING', -- 'PENDING', 'APPROVED', 'REJECTED', 'APPLIED'
    reviewed_by UUID REFERENCES app_user(id),
    review_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 12. Cross-Hospital Doctor Busy Times (Protection against multi-hospital overlaps)
CREATE TABLE IF NOT EXISTS doctor_busy_time (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    doctor_id UUID NOT NULL REFERENCES doctor(id) ON DELETE CASCADE,
    busy_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_busy_times CHECK (start_time < end_time)
);

CREATE INDEX IF NOT EXISTS idx_doctor_busy_time_lookup ON doctor_busy_time(doctor_id, busy_date);

-- 13. Patient Profile
CREATE TABLE IF NOT EXISTS patient (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES app_user(id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    dob DATE,
    gender VARCHAR(20),
    blood_group VARCHAR(10),
    emergency_contact_name VARCHAR(255),
    emergency_contact_phone VARCHAR(20),
    abha_id VARCHAR(50) UNIQUE,
    address TEXT,
    pin_code VARCHAR(20),
    allergies TEXT[] DEFAULT ARRAY[]::TEXT[],
    chronic_conditions TEXT[] DEFAULT ARRAY[]::TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_patient_user ON patient(user_id);
CREATE INDEX IF NOT EXISTS idx_patient_abha ON patient(abha_id);

-- 14. Appointment Slots (Generated inventory)
CREATE TABLE IF NOT EXISTS appointment_slot (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_doctor_id UUID NOT NULL REFERENCES hospital_doctor(id) ON DELETE CASCADE,
    slot_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_slot_times CHECK (start_time < end_time),
    CONSTRAINT unique_doctor_slot UNIQUE (hospital_doctor_id, slot_date, start_time)
);

CREATE INDEX IF NOT EXISTS idx_slot_availability ON appointment_slot(hospital_doctor_id, slot_date, is_available);

-- 15. Appointments (Booking Record)
CREATE TABLE IF NOT EXISTS appointment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_reference VARCHAR(50) NOT NULL UNIQUE,
    slot_id UUID NOT NULL UNIQUE REFERENCES appointment_slot(id),
    patient_id UUID NOT NULL REFERENCES patient(id),
    hospital_doctor_id UUID NOT NULL REFERENCES hospital_doctor(id),
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    consultation_fee NUMERIC(10, 2) NOT NULL,
    status appointment_status NOT NULL DEFAULT 'CONFIRMED',
    cancellation_reason TEXT,
    cancelled_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_appointment_patient ON appointment(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointment_doctor ON appointment(hospital_doctor_id, appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointment_ref ON appointment(booking_reference);

-- 16. Live Queue Sessions
CREATE TABLE IF NOT EXISTS queue_session (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_doctor_id UUID NOT NULL REFERENCES hospital_doctor(id) ON DELETE CASCADE,
    session_date DATE NOT NULL,
    current_token_number INT NOT NULL DEFAULT 0,
    current_called_token_id UUID,
    estimated_wait_minutes_per_patient INT NOT NULL DEFAULT 10,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    delay_minutes INT NOT NULL DEFAULT 0,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    closed_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(hospital_doctor_id, session_date)
);

CREATE INDEX IF NOT EXISTS idx_queue_session_lookup ON queue_session(hospital_doctor_id, session_date);

-- 17. Queue Tokens
CREATE TABLE IF NOT EXISTS queue_token (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    queue_session_id UUID NOT NULL REFERENCES queue_session(id) ON DELETE CASCADE,
    token_number INT NOT NULL,
    token_type token_type NOT NULL DEFAULT 'ONLINE_BOOKING',
    appointment_id UUID REFERENCES appointment(id) ON DELETE SET NULL,
    patient_id UUID NOT NULL REFERENCES patient(id),
    status queue_token_status NOT NULL DEFAULT 'WAITING',
    estimated_time TIMESTAMP WITH TIME ZONE,
    called_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(queue_session_id, token_number)
);

CREATE INDEX IF NOT EXISTS idx_queue_token_session ON queue_token(queue_session_id, status);

-- 18. Secure File Objects
CREATE TABLE IF NOT EXISTS file_object (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    storage_bucket VARCHAR(100) NOT NULL,
    storage_key VARCHAR(500) NOT NULL UNIQUE,
    file_name VARCHAR(255) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    sha256_hash VARCHAR(64) NOT NULL,
    uploaded_by UUID NOT NULL REFERENCES app_user(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 19. Medical Records (FHIR-Ready JSONB Storage)
CREATE TABLE IF NOT EXISTS medical_record (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL REFERENCES patient(id) ON DELETE CASCADE,
    hospital_id UUID REFERENCES hospital(id) ON DELETE SET NULL,
    doctor_id UUID REFERENCES doctor(id) ON DELETE SET NULL,
    record_category record_category NOT NULL,
    file_object_id UUID REFERENCES file_object(id) ON DELETE SET NULL,
    clinical_summary TEXT NOT NULL,
    fhir_resource JSONB DEFAULT '{}'::jsonb,
    is_sensitive BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_medical_record_patient ON medical_record(patient_id);
CREATE INDEX IF NOT EXISTS idx_medical_record_fhir ON medical_record USING gin(fhir_resource);

-- 20. Patient Consent Management
CREATE TABLE IF NOT EXISTS consent (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL REFERENCES patient(id) ON DELETE CASCADE,
    granted_to_doctor_id UUID REFERENCES doctor(id) ON DELETE CASCADE,
    granted_to_hospital_id UUID REFERENCES hospital(id) ON DELETE CASCADE,
    record_categories TEXT[] NOT NULL,
    purpose TEXT NOT NULL,
    status consent_status NOT NULL DEFAULT 'GRANTED',
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    granted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    revoked_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_consent_patient ON consent(patient_id, status);
CREATE INDEX IF NOT EXISTS idx_consent_doctor ON consent(granted_to_doctor_id, status);

-- 21. Immutable Record Access Log (Audit Trail)
CREATE TABLE IF NOT EXISTS record_access_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    record_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    accessed_by UUID NOT NULL,
    consent_id UUID,
    action VARCHAR(50) NOT NULL, -- 'READ', 'EXPORT', 'DENIED'
    ip_address VARCHAR(45),
    user_agent TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_record_access_log ON record_access_log(record_id, timestamp);

-- 22. AI Assistance Session
CREATE TABLE IF NOT EXISTS ai_session (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES app_user(id) ON DELETE SET NULL,
    channel VARCHAR(30) NOT NULL DEFAULT 'WEB', -- 'WEB', 'VOICE'
    language VARCHAR(10) NOT NULL DEFAULT 'en', -- 'en', 'te', 'hi'
    session_context JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 23. AI Action Log
CREATE TABLE IF NOT EXISTS ai_action_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_session(id) ON DELETE CASCADE,
    proposed_action VARCHAR(100) NOT NULL,
    action_parameters JSONB NOT NULL,
    confirmation_token VARCHAR(255) UNIQUE,
    is_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
    confirmed_by UUID REFERENCES app_user(id),
    confirmed_at TIMESTAMP WITH TIME ZONE,
    executed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 24. Notification Store
CREATE TABLE IF NOT EXISTS notification (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_user_id UUID NOT NULL REFERENCES app_user(id) ON DELETE CASCADE,
    channel VARCHAR(30) NOT NULL DEFAULT 'SMS',
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    delivery_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
