-- MediVerse AI - Schema Migration 0005: Patient Consent Workflow & Audited Medical Record Access
-- Controlled Access Functions, Append-Only Tamper-Proof Audit Trail, and Consent Governance

-- 1. Consent Request Table
CREATE TABLE IF NOT EXISTS consent_request (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL REFERENCES patient(id) ON DELETE CASCADE,
    requested_by_doctor_id UUID REFERENCES doctor(id) ON DELETE CASCADE,
    requested_by_hospital_id UUID REFERENCES hospital(id) ON DELETE CASCADE,
    record_categories TEXT[] NOT NULL DEFAULT ARRAY['PRESCRIPTION', 'LAB_REPORT']::TEXT[],
    purpose TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'REQUESTED', -- 'REQUESTED', 'APPROVED', 'REJECTED', 'EXPIRED'
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_consent_request_patient ON consent_request(patient_id, status);

-- 2. Enforce Immutable Append-Only Audit Trail on record_access_log
CREATE OR REPLACE FUNCTION prevent_audit_log_modification()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Audit log entries in record_access_log are strictly immutable and cannot be updated or deleted.';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_immutable_record_access_log ON record_access_log;
CREATE TRIGGER trg_immutable_record_access_log
BEFORE UPDATE OR DELETE ON record_access_log
FOR EACH ROW EXECUTE FUNCTION prevent_audit_log_modification();

-- 3. Dedicated Logging for Denied Access Attempts
CREATE OR REPLACE FUNCTION log_denied_access(
    p_record_id UUID,
    p_patient_id UUID,
    p_attempted_by UUID,
    p_reason TEXT DEFAULT 'UNAUTHORIZED_ACCESS_ATTEMPT'
)
RETURNS VOID AS $$
BEGIN
    INSERT INTO record_access_log (
        record_id,
        patient_id,
        accessed_by,
        action,
        ip_address,
        user_agent,
        timestamp
    )
    VALUES (
        p_record_id,
        p_patient_id,
        p_attempted_by,
        'DENIED: ' || p_reason,
        inet_client_addr()::varchar,
        p_reason,
        CURRENT_TIMESTAMP
    );
END;
$$ LANGUAGE plpgsql;

-- 4. Controlled Function: Check Active Consent
CREATE OR REPLACE FUNCTION check_active_consent(
    p_patient_id UUID,
    p_doctor_id UUID,
    p_category TEXT
)
RETURNS UUID AS $$
DECLARE
    v_consent_id UUID;
BEGIN
    SELECT id INTO v_consent_id
    FROM consent
    WHERE patient_id = p_patient_id
      AND granted_to_doctor_id = p_doctor_id
      AND status = 'GRANTED'
      AND expires_at > CURRENT_TIMESTAMP
      AND (p_category = ANY(record_categories) OR 'ALL' = ANY(record_categories))
    ORDER BY expires_at DESC
    LIMIT 1;

    RETURN v_consent_id;
END;
$$ LANGUAGE plpgsql STABLE;

-- 5. Controlled Function: List Medical Records (with Audit)
CREATE OR REPLACE FUNCTION list_medical_records(p_patient_id UUID)
RETURNS TABLE (
    record_id UUID,
    patient_id UUID,
    record_category record_category,
    clinical_summary TEXT,
    created_at TIMESTAMP WITH TIME ZONE,
    is_sensitive BOOLEAN
) AS $$
DECLARE
    v_caller_user_id UUID;
    v_caller_role VARCHAR;
    v_patient_user_id UUID;
    v_doctor_id UUID;
    v_has_consent BOOLEAN := FALSE;
BEGIN
    v_caller_user_id := current_app_user_id();
    IF v_caller_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required: app.user_id context is not set.';
    END IF;

    -- Get patient user_id
    SELECT user_id INTO v_patient_user_id FROM patient WHERE id = p_patient_id;

    -- Case 1: Caller is the patient themselves
    IF v_caller_user_id = v_patient_user_id THEN
        -- Self access: log audit and return all non-sensitive & sensitive records
        INSERT INTO record_access_log (record_id, patient_id, accessed_by, action)
        VALUES (p_patient_id, p_patient_id, v_caller_user_id, 'PATIENT_SELF_LIST');

        RETURN QUERY
        SELECT m.id, m.patient_id, m.record_category, m.clinical_summary, m.created_at, m.is_sensitive
        FROM medical_record m
        WHERE m.patient_id = p_patient_id
        ORDER BY m.created_at DESC;
        RETURN;
    END IF;

    -- Case 2: Caller is a Doctor
    SELECT id INTO v_doctor_id FROM doctor WHERE user_id = v_caller_user_id;
    IF v_doctor_id IS NOT NULL THEN
        -- Check consent existence
        SELECT EXISTS (
            SELECT 1 FROM consent
            WHERE consent.patient_id = p_patient_id
              AND consent.granted_to_doctor_id = v_doctor_id
              AND consent.status = 'GRANTED'
              AND consent.expires_at > CURRENT_TIMESTAMP
        ) INTO v_has_consent;

        IF NOT v_has_consent THEN
            PERFORM log_denied_access(p_patient_id, p_patient_id, v_caller_user_id, 'NO_ACTIVE_CONSENT_FOR_DOCTOR');
            RAISE EXCEPTION 'Access Denied: Doctor does not have active patient consent to access these medical records.';
        END IF;

        -- Authorized doctor access
        INSERT INTO record_access_log (record_id, patient_id, accessed_by, action)
        VALUES (p_patient_id, p_patient_id, v_caller_user_id, 'DOCTOR_AUTHORIZED_LIST');

        RETURN QUERY
        SELECT m.id, m.patient_id, m.record_category, m.clinical_summary, m.created_at, m.is_sensitive
        FROM medical_record m
        JOIN consent c ON c.patient_id = p_patient_id 
          AND c.granted_to_doctor_id = v_doctor_id 
          AND c.status = 'GRANTED'
          AND c.expires_at > CURRENT_TIMESTAMP
        WHERE m.patient_id = p_patient_id
          AND (m.record_category::text = ANY(c.record_categories) OR 'ALL' = ANY(c.record_categories))
        ORDER BY m.created_at DESC;
        RETURN;
    END IF;

    -- Otherwise, unauthorized
    PERFORM log_denied_access(p_patient_id, p_patient_id, v_caller_user_id, 'ROLE_NOT_AUTHORIZED_FOR_EHR');
    RAISE EXCEPTION 'Access Denied: Caller is not authorized to list medical records.';
END;
$$ LANGUAGE plpgsql;

-- 6. Controlled Function: Access Single Medical Record (Detailed Read & FHIR Extraction)
CREATE OR REPLACE FUNCTION access_medical_record(p_record_id UUID)
RETURNS JSONB AS $$
DECLARE
    v_caller_user_id UUID;
    v_record RECORD;
    v_patient RECORD;
    v_doctor_id UUID;
    v_consent_id UUID;
BEGIN
    v_caller_user_id := current_app_user_id();
    IF v_caller_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required: app.user_id context is not set.';
    END IF;

    SELECT * INTO v_record FROM medical_record WHERE id = p_record_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Medical record not found.';
    END IF;

    SELECT * INTO v_patient FROM patient WHERE id = v_record.patient_id;

    -- 1. Patient self-read
    IF v_patient.user_id = v_caller_user_id THEN
        INSERT INTO record_access_log (record_id, patient_id, accessed_by, action)
        VALUES (p_record_id, v_record.patient_id, v_caller_user_id, 'PATIENT_READ');

        RETURN jsonb_build_object(
            'id', v_record.id,
            'patient_id', v_record.patient_id,
            'category', v_record.record_category,
            'summary', v_record.clinical_summary,
            'fhir_resource', v_record.fhir_resource,
            'created_at', v_record.created_at
        );
    END IF;

    -- 2. Doctor read with consent
    SELECT id INTO v_doctor_id FROM doctor WHERE user_id = v_caller_user_id;
    IF v_doctor_id IS NOT NULL THEN
        v_consent_id := check_active_consent(v_record.patient_id, v_doctor_id, v_record.record_category::text);
        IF v_consent_id IS NULL THEN
            PERFORM log_denied_access(p_record_id, v_record.patient_id, v_caller_user_id, 'CONSENT_EXPIRED_OR_REVOKED');
            RAISE EXCEPTION 'Access Denied: Active consent required to read this record.';
        END IF;

        INSERT INTO record_access_log (record_id, patient_id, accessed_by, consent_id, action)
        VALUES (p_record_id, v_record.patient_id, v_caller_user_id, v_consent_id, 'DOCTOR_READ');

        RETURN jsonb_build_object(
            'id', v_record.id,
            'patient_id', v_record.patient_id,
            'category', v_record.record_category,
            'summary', v_record.clinical_summary,
            'fhir_resource', v_record.fhir_resource,
            'created_at', v_record.created_at
        );
    END IF;

    -- Unauthorized
    PERFORM log_denied_access(p_record_id, v_record.patient_id, v_caller_user_id, 'INSUFFICIENT_PRIVILEGES');
    RAISE EXCEPTION 'Access Denied: Insufficient privileges.';
END;
$$ LANGUAGE plpgsql;

-- 7. Function: Grant Consent
CREATE OR REPLACE FUNCTION grant_patient_consent(
    p_patient_id UUID,
    p_doctor_id UUID,
    p_categories TEXT[],
    p_purpose TEXT,
    p_duration_days INT DEFAULT 7
)
RETURNS JSONB AS $$
DECLARE
    v_caller_user_id UUID;
    v_patient RECORD;
    v_consent_id UUID;
BEGIN
    v_caller_user_id := current_app_user_id();
    SELECT * INTO v_patient FROM patient WHERE id = p_patient_id;
    IF v_patient.user_id != v_caller_user_id THEN
        RAISE EXCEPTION 'Only the patient can grant consent to access their records.';
    END IF;

    INSERT INTO consent (
        patient_id,
        granted_to_doctor_id,
        record_categories,
        purpose,
        status,
        expires_at
    )
    VALUES (
        p_patient_id,
        p_doctor_id,
        p_categories,
        p_purpose,
        'GRANTED',
        CURRENT_TIMESTAMP + (p_duration_days || ' days')::INTERVAL
    )
    RETURNING id INTO v_consent_id;

    RETURN jsonb_build_object(
        'success', true,
        'consent_id', v_consent_id,
        'status', 'GRANTED',
        'expires_at', CURRENT_TIMESTAMP + (p_duration_days || ' days')::INTERVAL
    );
END;
$$ LANGUAGE plpgsql;

-- 8. Function: Revoke Consent
CREATE OR REPLACE FUNCTION revoke_patient_consent(p_consent_id UUID)
RETURNS JSONB AS $$
DECLARE
    v_caller_user_id UUID;
    v_consent RECORD;
    v_patient RECORD;
BEGIN
    v_caller_user_id := current_app_user_id();
    SELECT * INTO v_consent FROM consent WHERE id = p_consent_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Consent record not found.';
    END IF;

    SELECT * INTO v_patient FROM patient WHERE id = v_consent.patient_id;
    IF v_patient.user_id != v_caller_user_id THEN
        RAISE EXCEPTION 'Only the patient can revoke this consent.';
    END IF;

    UPDATE consent
    SET status = 'REVOKED',
        revoked_at = CURRENT_TIMESTAMP
    WHERE id = p_consent_id;

    RETURN jsonb_build_object('success', true, 'status', 'REVOKED');
END;
$$ LANGUAGE plpgsql;
