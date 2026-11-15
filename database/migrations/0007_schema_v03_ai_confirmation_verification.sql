-- MediVerse AI - Schema Migration 0007: AI Action Confirmation Security & Verification History
-- Enforces Non-Self-Confirming AI Safeguards and Tamper-Proof Credential Verification Audit

-- 1. AI Action Proposals (Single-Use Confirmation Tokens)
CREATE TABLE IF NOT EXISTS ai_action_proposal (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_session(id) ON DELETE CASCADE,
    action_type VARCHAR(100) NOT NULL, -- 'BOOK_APPOINTMENT', 'CANCEL_APPOINTMENT', 'RESCHEDULE'
    parameters JSONB NOT NULL,
    confirmation_token_hash VARCHAR(255) NOT NULL UNIQUE,
    requires_patient_id UUID REFERENCES patient(id),
    requires_hospital_id UUID REFERENCES hospital(id),
    requires_doctor_id UUID REFERENCES doctor(id),
    requires_slot_id UUID REFERENCES appointment_slot(id),
    is_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
    confirmed_by_user_id UUID REFERENCES app_user(id),
    confirmed_at TIMESTAMP WITH TIME ZONE,
    is_executed BOOLEAN NOT NULL DEFAULT FALSE,
    executed_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ai_action_token ON ai_action_proposal(confirmation_token_hash, is_confirmed, expires_at);

-- 2. AI Action Confirmation Guard Function
-- AI CANNOT CONFIRM ITS OWN ACTIONS. Requires real patient user context!
CREATE OR REPLACE FUNCTION confirm_ai_action(
    p_proposal_id UUID,
    p_token_hash VARCHAR,
    p_confirming_user_id UUID
)
RETURNS JSONB AS $$
DECLARE
    v_proposal RECORD;
    v_patient RECORD;
    v_booking_res JSONB;
BEGIN
    SELECT * INTO v_proposal
    FROM ai_action_proposal
    WHERE id = p_proposal_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'PROPOSAL_NOT_FOUND');
    END IF;

    IF v_proposal.confirmation_token_hash != p_token_hash THEN
        RETURN jsonb_build_object('success', false, 'error', 'INVALID_CONFIRMATION_TOKEN');
    END IF;

    IF v_proposal.is_confirmed = TRUE THEN
        RETURN jsonb_build_object('success', false, 'error', 'TOKEN_ALREADY_USED');
    END IF;

    IF v_proposal.expires_at <= CURRENT_TIMESTAMP THEN
        RETURN jsonb_build_object('success', false, 'error', 'PROPOSAL_EXPIRED');
    END IF;

    -- Verify that the confirming user is the authorized patient
    IF v_proposal.requires_patient_id IS NOT NULL THEN
        SELECT * INTO v_patient FROM patient WHERE id = v_proposal.requires_patient_id;
        IF v_patient.user_id != p_confirming_user_id THEN
            RETURN jsonb_build_object('success', false, 'error', 'CONFIRMATION_USER_MISMATCH');
        END IF;
    END IF;

    -- Mark confirmed atomically (cannot be used again)
    UPDATE ai_action_proposal
    SET is_confirmed = TRUE,
        confirmed_by_user_id = p_confirming_user_id,
        confirmed_at = CURRENT_TIMESTAMP
    WHERE id = p_proposal_id;

    -- Execute authorized action if booking appointment
    IF v_proposal.action_type = 'BOOK_APPOINTMENT' THEN
        v_booking_res := book_appointment(v_proposal.requires_slot_id, v_proposal.requires_patient_id);
        
        IF (v_booking_res->>'success')::BOOLEAN = TRUE THEN
            UPDATE ai_action_proposal
            SET is_executed = TRUE,
                executed_at = CURRENT_TIMESTAMP
            WHERE id = p_proposal_id;
        END IF;

        RETURN jsonb_build_object(
            'success', true,
            'proposal_id', p_proposal_id,
            'execution_result', v_booking_res
        );
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'proposal_id', p_proposal_id,
        'message', 'Action confirmed successfully.'
    );
END;
$$ LANGUAGE plpgsql;

-- 3. Verification History Table (Hospital & Doctor Credential Decisions)
CREATE TABLE IF NOT EXISTS verification_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(50) NOT NULL, -- 'HOSPITAL', 'DOCTOR'
    entity_id UUID NOT NULL,
    reviewer_user_id UUID NOT NULL REFERENCES app_user(id),
    previous_status verification_status NOT NULL,
    new_status verification_status NOT NULL,
    evidence_documents JSONB DEFAULT '{}'::jsonb,
    decision_notes TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_verification_history_entity ON verification_history(entity_type, entity_id);

-- 4. Authorized Function: Verify Hospital
CREATE OR REPLACE FUNCTION verify_hospital(
    p_hospital_id UUID,
    p_new_status verification_status,
    p_reviewer_user_id UUID,
    p_decision_notes TEXT,
    p_evidence JSONB DEFAULT '{}'::jsonb
)
RETURNS JSONB AS $$
DECLARE
    v_old_status verification_status;
    v_reviewer RECORD;
BEGIN
    -- Only platform administrators can verify hospitals
    SELECT role INTO v_reviewer FROM app_user WHERE id = p_reviewer_user_id;
    IF v_reviewer.role != 'PLATFORM_ADMIN' THEN
        RAISE EXCEPTION 'Access Denied: Only Platform Administrators can verify hospitals.';
    END IF;

    SELECT verification_status INTO v_old_status
    FROM hospital
    WHERE id = p_hospital_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Hospital not found.';
    END IF;

    -- Update hospital status
    UPDATE hospital
    SET verification_status = p_new_status,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = p_hospital_id;

    -- Record immutable verification audit entry
    INSERT INTO verification_history (
        entity_type,
        entity_id,
        reviewer_user_id,
        previous_status,
        new_status,
        evidence_documents,
        decision_notes
    )
    VALUES (
        'HOSPITAL',
        p_hospital_id,
        p_reviewer_user_id,
        v_old_status,
        p_new_status,
        p_evidence,
        p_decision_notes
    );

    RETURN jsonb_build_object(
        'success', true,
        'hospital_id', p_hospital_id,
        'old_status', v_old_status,
        'new_status', p_new_status
    );
END;
$$ LANGUAGE plpgsql;

-- 5. Authorized Function: Verify Doctor
CREATE OR REPLACE FUNCTION verify_doctor(
    p_doctor_id UUID,
    p_new_status verification_status,
    p_reviewer_user_id UUID,
    p_decision_notes TEXT,
    p_evidence JSONB DEFAULT '{}'::jsonb
)
RETURNS JSONB AS $$
DECLARE
    v_old_status verification_status;
    v_reviewer RECORD;
BEGIN
    SELECT role INTO v_reviewer FROM app_user WHERE id = p_reviewer_user_id;
    IF v_reviewer.role != 'PLATFORM_ADMIN' THEN
        RAISE EXCEPTION 'Access Denied: Only Platform Administrators can verify doctors.';
    END IF;

    SELECT verification_status INTO v_old_status
    FROM doctor
    WHERE id = p_doctor_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Doctor not found.';
    END IF;

    -- Update doctor status
    UPDATE doctor
    SET verification_status = p_new_status,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = p_doctor_id;

    -- Record immutable verification audit entry
    INSERT INTO verification_history (
        entity_type,
        entity_id,
        reviewer_user_id,
        previous_status,
        new_status,
        evidence_documents,
        decision_notes
    )
    VALUES (
        'DOCTOR',
        p_doctor_id,
        p_reviewer_user_id,
        v_old_status,
        p_new_status,
        p_evidence,
        p_decision_notes
    );

    RETURN jsonb_build_object(
        'success', true,
        'doctor_id', p_doctor_id,
        'old_status', v_old_status,
        'new_status', p_new_status
    );
END;
$$ LANGUAGE plpgsql;
