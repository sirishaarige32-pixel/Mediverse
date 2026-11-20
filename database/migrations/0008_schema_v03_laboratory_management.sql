-- ============================================================================
-- MEDIVERSE AI - DATABASE MIGRATION 0008
-- SCHEMA v0.3: LABORATORY MANAGEMENT, SPECIMEN TRACKING & REPORT VERSIONING
-- ============================================================================

-- 1. LABORATORY TEST ORDER STATUS & PRIORITY ENUMS
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'lab_order_status') THEN
        CREATE TYPE lab_order_status AS ENUM (
            'ORDERED',
            'SAMPLE_COLLECTED',
            'IN_PROCESSING',
            'REPORT_UPLOADED',
            'PENDING_SUPERVISOR_APPROVAL',
            'FINALIZED',
            'REJECTED',
            'CANCELLED'
        );
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'lab_order_priority') THEN
        CREATE TYPE lab_order_priority AS ENUM ('ROUTINE', 'URGENT', 'STAT_EMERGENCY');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'lab_integration_protocol') THEN
        CREATE TYPE lab_integration_protocol AS ENUM ('MANUAL_UPLOAD', 'FHIR_R4', 'HL7_V2', 'VENDOR_REST');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'report_verification_source') THEN
        CREATE TYPE report_verification_source AS ENUM (
            'HOSPITAL_VERIFIED',
            'LABORATORY_INTEGRATED',
            'PATIENT_UPLOADED',
            'PENDING_VERIFICATION'
        );
    END IF;
END $$;

-- 2. LABORATORY INTEGRATIONS REGISTRY
CREATE TABLE IF NOT EXISTS lab_integration (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id UUID NOT NULL REFERENCES hospital(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    protocol lab_integration_protocol NOT NULL DEFAULT 'MANUAL_UPLOAD',
    endpoint_url VARCHAR(500),
    auth_type VARCHAR(50) DEFAULT 'NONE', -- 'API_KEY', 'MUTUAL_TLS', 'OAUTH2', 'NONE'
    is_active BOOLEAN NOT NULL DEFAULT true,
    auto_publish_enabled BOOLEAN NOT NULL DEFAULT false, -- If false, requires Lab Supervisor approval
    last_sync_at TIMESTAMPTZ,
    health_status VARCHAR(50) DEFAULT 'NOT_CONFIGURED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. LABORATORY TEST ORDERS
CREATE TABLE IF NOT EXISTS lab_order (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number VARCHAR(64) NOT NULL UNIQUE,
    hospital_id UUID NOT NULL REFERENCES hospital(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL REFERENCES patient(id) ON DELETE RESTRICT,
    ordering_doctor_id UUID REFERENCES doctor(id) ON DELETE SET NULL,
    integration_id UUID REFERENCES lab_integration(id) ON DELETE SET NULL,
    test_code VARCHAR(64) NOT NULL,            -- e.g. LOINC code or hospital test code
    test_name VARCHAR(255) NOT NULL,           -- e.g. "Complete Blood Count (CBC) with Differential"
    category VARCHAR(100) NOT NULL,            -- "Hematology", "Biochemistry", "Microbiology", "Radiology"
    priority lab_order_priority NOT NULL DEFAULT 'ROUTINE',
    clinical_notes TEXT,
    status lab_order_status NOT NULL DEFAULT 'ORDERED',
    rejection_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. LABORATORY SPECIMEN TRACKING
CREATE TABLE IF NOT EXISTS lab_specimen (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lab_order_id UUID NOT NULL REFERENCES lab_order(id) ON DELETE CASCADE,
    barcode VARCHAR(64) NOT NULL UNIQUE,
    specimen_type VARCHAR(100) NOT NULL,       -- "Whole Blood (EDTA)", "Serum", "Urine", "Sputum"
    collected_at TIMESTAMPTZ,
    collected_by_id UUID REFERENCES app_user(id) ON DELETE SET NULL,
    storage_condition VARCHAR(100) DEFAULT 'Refrigerated (2-8°C)',
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING_COLLECTION', -- 'PENDING_COLLECTION', 'COLLECTED', 'PROCESSING', 'DISPOSED'
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. LABORATORY OBSERVATION RESULTS (STRUCTURED DATA)
CREATE TABLE IF NOT EXISTS lab_result (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lab_order_id UUID NOT NULL REFERENCES lab_order(id) ON DELETE CASCADE,
    parameter_name VARCHAR(150) NOT NULL,      -- "Hemoglobin", "Platelets", "Fasting Blood Glucose"
    parameter_code VARCHAR(64),                -- LOINC e.g. "718-7"
    measured_value VARCHAR(100) NOT NULL,      -- "13.8"
    unit VARCHAR(50),                          -- "g/dL", "mg/dL", "10^3/uL"
    reference_range VARCHAR(100),              -- "13.0 - 17.0"
    abnormal_flag VARCHAR(20),                 -- "NORMAL", "HIGH", "LOW", "CRITICAL"
    is_critical BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6. MEDICAL RECORD VERSIONING & ADDENDA
CREATE TABLE IF NOT EXISTS medical_record_version (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    medical_record_id UUID NOT NULL REFERENCES medical_record(id) ON DELETE CASCADE,
    version_number INT NOT NULL DEFAULT 1,
    file_object_id UUID NOT NULL REFERENCES file_object(id),
    verification_source report_verification_source NOT NULL DEFAULT 'PENDING_VERIFICATION',
    uploaded_by_id UUID NOT NULL REFERENCES app_user(id),
    reviewed_by_id UUID REFERENCES app_user(id),
    change_summary TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_record_version UNIQUE (medical_record_id, version_number)
);

-- 7. EXTERNAL IDENTIFIERS MAPPING (CRITICAL: NEVER MATCH BY NAME ALONE)
CREATE TABLE IF NOT EXISTS lab_external_identifier (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id UUID NOT NULL REFERENCES hospital(id) ON DELETE CASCADE,
    system_name VARCHAR(100) NOT NULL,         -- "Apollo_LIS", "HealthPrime_RIS"
    external_patient_id VARCHAR(128) NOT NULL,
    internal_patient_id UUID NOT NULL REFERENCES patient(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_external_patient_mapping UNIQUE (hospital_id, system_name, external_patient_id)
);

-- 8. INBOUND INTEGRATION TELEMETRY & IDEMPOTENCY LOG
CREATE TABLE IF NOT EXISTS lab_inbound_event (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    integration_id UUID REFERENCES lab_integration(id) ON DELETE SET NULL,
    hospital_id UUID NOT NULL REFERENCES hospital(id) ON DELETE CASCADE,
    message_id VARCHAR(128) NOT NULL,          -- Remote message identifier for idempotency
    protocol lab_integration_protocol NOT NULL,
    event_type VARCHAR(100) NOT NULL,          -- "ORU^R01", "DiagnosticReport", "REST_ORDER_UPDATE"
    payload_hash VARCHAR(64) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'RECEIVED', -- 'RECEIVED', 'PROCESSED', 'FAILED', 'UNMATCHED_PATIENT'
    error_message TEXT,
    retry_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_inbound_message_event UNIQUE (hospital_id, message_id)
);

-- 9. WORKFLOW PROCEDURES: MANUAL LAB REPORT WORKFLOW
CREATE OR REPLACE FUNCTION record_sample_collection(
    p_specimen_id UUID,
    p_collected_by UUID
) RETURNS VOID AS $$
DECLARE
    v_order_id UUID;
BEGIN
    UPDATE lab_specimen
    SET status = 'COLLECTED',
        collected_at = CURRENT_TIMESTAMP,
        collected_by_id = p_collected_by
    WHERE id = p_specimen_id
    RETURNING lab_order_id INTO v_order_id;

    IF v_order_id IS NOT NULL THEN
        UPDATE lab_order
        SET status = 'SAMPLE_COLLECTED',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = v_order_id;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 10. WORKFLOW PROCEDURES: UPLOAD & SUBMIT FOR APPROVAL
CREATE OR REPLACE FUNCTION upload_lab_report(
    p_order_id UUID,
    p_file_object_id UUID,
    p_uploader_id UUID,
    p_summary TEXT
) RETURNS UUID AS $$
DECLARE
    v_order RECORD;
    v_record_id UUID;
    v_requires_approval BOOLEAN;
BEGIN
    SELECT lo.*, li.auto_publish_enabled INTO v_order
    FROM lab_order lo
    LEFT JOIN lab_integration li ON lo.integration_id = li.id
    WHERE lo.id = p_order_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Lab order not found: %', p_order_id;
    END IF;

    -- Create or fetch existing medical record
    INSERT INTO medical_record (
        patient_id,
        record_category,
        clinical_summary,
        file_object_id
    ) VALUES (
        v_order.patient_id,
        'LAB_REPORT',
        COALESCE(p_summary, v_order.test_name),
        p_file_object_id
    ) RETURNING id INTO v_record_id;

    -- Insert version 1
    INSERT INTO medical_record_version (
        medical_record_id,
        version_number,
        file_object_id,
        verification_source,
        uploaded_by_id,
        change_summary
    ) VALUES (
        v_record_id,
        1,
        p_file_object_id,
        CASE WHEN v_order.auto_publish_enabled THEN 'LABORATORY_INTEGRATED'::report_verification_source ELSE 'PENDING_VERIFICATION'::report_verification_source END,
        p_uploader_id,
        'Initial report upload'
    );

    -- Update order status
    IF v_order.auto_publish_enabled THEN
        UPDATE lab_order SET status = 'FINALIZED', updated_at = CURRENT_TIMESTAMP WHERE id = p_order_id;
    ELSE
        UPDATE lab_order SET status = 'PENDING_SUPERVISOR_APPROVAL', updated_at = CURRENT_TIMESTAMP WHERE id = p_order_id;
    END IF;

    RETURN v_record_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 11. WORKFLOW PROCEDURES: SUPERVISOR APPROVE / REJECT
CREATE OR REPLACE FUNCTION supervisor_review_report(
    p_order_id UUID,
    p_supervisor_id UUID,
    p_decision VARCHAR, -- 'APPROVE', 'REJECT'
    p_reason TEXT DEFAULT NULL
) RETURNS VOID AS $$
DECLARE
    v_record_id UUID;
BEGIN
    IF p_decision = 'APPROVE' THEN
        UPDATE lab_order
        SET status = 'FINALIZED',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = p_order_id;

        -- Upgrade medical record version verification
        UPDATE medical_record_version mrv
        SET verification_source = 'HOSPITAL_VERIFIED',
            reviewed_by_id = p_supervisor_id
        FROM medical_record mr, lab_order lo
        WHERE mr.id = mrv.medical_record_id
          AND lo.id = p_order_id
          AND mr.patient_id = lo.patient_id;

    ELSE
        UPDATE lab_order
        SET status = 'REJECTED',
            rejection_reason = p_reason,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = p_order_id;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 12. ROW LEVEL SECURITY
ALTER TABLE lab_integration ENABLE ROW LEVEL SECURITY;
ALTER TABLE lab_order ENABLE ROW LEVEL SECURITY;
ALTER TABLE lab_specimen ENABLE ROW LEVEL SECURITY;
ALTER TABLE lab_result ENABLE ROW LEVEL SECURITY;
ALTER TABLE lab_inbound_event ENABLE ROW LEVEL SECURITY;
