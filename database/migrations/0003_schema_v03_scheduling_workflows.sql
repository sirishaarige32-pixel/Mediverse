-- MediVerse AI - Schema Migration 0003: Schedule Approval Workflow & Protected Slot Generation
-- Conflict Prevention, Appointment Protection, and Cross-Hospital Constraints

-- 1. Function: Generate Slots from Schedule Template
CREATE OR REPLACE FUNCTION generate_slots_from_template(
    p_hospital_doctor_id UUID,
    p_start_date DATE,
    p_end_date DATE
)
RETURNS JSONB AS $$
DECLARE
    v_hosp_doc RECORD;
    v_template RECORD;
    v_curr_date DATE;
    v_day_of_week INT;
    v_slot_start TIME;
    v_slot_end TIME;
    v_busy_conflict RECORD;
    v_created_slots INT := 0;
    v_skipped_busy INT := 0;
BEGIN
    SELECT * INTO v_hosp_doc FROM hospital_doctor WHERE id = p_hospital_doctor_id;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'HOSPITAL_DOCTOR_NOT_FOUND');
    END IF;

    v_curr_date := p_start_date;

    WHILE v_curr_date <= p_end_date LOOP
        v_day_of_week := EXTRACT(DOW FROM v_curr_date)::INT;

        -- Find active templates for this day of week
        FOR v_template IN
            SELECT * FROM schedule_template
            WHERE hospital_doctor_id = p_hospital_doctor_id
              AND day_of_week = v_day_of_week
              AND is_active = TRUE
        LOOP
            v_slot_start := v_template.start_time;

            WHILE v_slot_start < v_template.end_time LOOP
                v_slot_end := (v_slot_start + (v_template.slot_duration_minutes || ' minutes')::INTERVAL)::TIME;
                IF v_slot_end > v_template.end_time THEN
                    EXIT;
                END IF;

                -- Check cross-hospital doctor busy times
                SELECT * INTO v_busy_conflict
                FROM doctor_busy_time
                WHERE doctor_id = v_hosp_doc.doctor_id
                  AND busy_date = v_curr_date
                  AND (start_time < v_slot_end AND end_time > v_slot_start)
                LIMIT 1;

                IF FOUND THEN
                    v_skipped_busy := v_skipped_busy + 1;
                ELSE
                    -- Insert slot if not already existing
                    INSERT INTO appointment_slot (
                        hospital_doctor_id,
                        slot_date,
                        start_time,
                        end_time,
                        is_available
                    )
                    VALUES (
                        p_hospital_doctor_id,
                        v_curr_date,
                        v_slot_start,
                        v_slot_end,
                        TRUE
                    )
                    ON CONFLICT (hospital_doctor_id, slot_date, start_time) DO NOTHING;

                    IF FOUND THEN
                        v_created_slots := v_created_slots + 1;
                    END IF;
                END IF;

                v_slot_start := v_slot_end;
            END LOOP;
        END LOOP;

        v_curr_date := v_curr_date + 1;
    END LOOP;

    RETURN jsonb_build_object(
        'success', true,
        'created_slots', v_created_slots,
        'skipped_busy', v_skipped_busy,
        'hospital_doctor_id', p_hospital_doctor_id
    );
END;
$$ LANGUAGE plpgsql;

-- 2. Function: Approve Doctor Schedule Change Request
-- Protects existing booked appointments: does NOT silently cancel them!
CREATE OR REPLACE FUNCTION approve_schedule_change(
    p_request_id UUID,
    p_reviewer_user_id UUID,
    p_review_notes TEXT DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
    v_req RECORD;
    v_hosp_doc RECORD;
    v_affected_count INT := 0;
    v_slot_record RECORD;
BEGIN
    SELECT * INTO v_req
    FROM schedule_change_request
    WHERE id = p_request_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'REQUEST_NOT_FOUND');
    END IF;

    IF v_req.status != 'PENDING' THEN
        RETURN jsonb_build_object('success', false, 'error', 'REQUEST_ALREADY_REVIEWED');
    END IF;

    SELECT * INTO v_hosp_doc
    FROM hospital_doctor
    WHERE id = v_req.hospital_doctor_id;

    -- If change type is LEAVE or EMERGENCY_UNAVAILABLE:
    -- Register cross-hospital busy time for the doctor
    IF v_req.change_type IN ('LEAVE', 'EMERGENCY_UNAVAILABLE') THEN
        INSERT INTO doctor_busy_time (
            doctor_id,
            busy_date,
            start_time,
            end_time,
            reason
        )
        VALUES (
            v_hosp_doc.doctor_id,
            v_req.effective_date,
            '00:00:00'::TIME,
            '23:59:59'::TIME,
            'Approved Leave Request: ' || v_req.reason
        );

        -- Find all booked appointments on this date
        -- DO NOT silently cancel them! Mark them 'NEEDS_RESCHEDULING'
        FOR v_slot_record IN
            SELECT a.id AS appointment_id, a.booking_reference, a.patient_id, a.slot_id
            FROM appointment a
            JOIN appointment_slot s ON a.slot_id = s.id
            WHERE s.hospital_doctor_id = v_req.hospital_doctor_id
              AND s.slot_date = v_req.effective_date
              AND a.status IN ('SCHEDULED', 'CONFIRMED')
        LOOP
            UPDATE appointment
            SET status = 'NEEDS_RESCHEDULING',
                updated_at = CURRENT_TIMESTAMP
            WHERE id = v_slot_record.appointment_id;

            -- Mark the slot unavailable
            UPDATE appointment_slot
            SET is_available = FALSE
            WHERE id = v_slot_record.slot_id;

            v_affected_count := v_affected_count + 1;
        END LOOP;

        -- Disable any other unbooked available slots on that day
        UPDATE appointment_slot
        SET is_available = FALSE
        WHERE hospital_doctor_id = v_req.hospital_doctor_id
          AND slot_date = v_req.effective_date
          AND is_available = TRUE;
    END IF;

    -- Update request status
    UPDATE schedule_change_request
    SET status = 'APPROVED',
        reviewed_by = p_reviewer_user_id,
        review_notes = p_review_notes,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = p_request_id;

    RETURN jsonb_build_object(
        'success', true,
        'request_id', p_request_id,
        'status', 'APPROVED',
        'affected_appointments', v_affected_count
    );
END;
$$ LANGUAGE plpgsql;

-- 3. Function: Reject Schedule Change Request
CREATE OR REPLACE FUNCTION reject_schedule_change(
    p_request_id UUID,
    p_reviewer_user_id UUID,
    p_reason TEXT
)
RETURNS JSONB AS $$
BEGIN
    UPDATE schedule_change_request
    SET status = 'REJECTED',
        reviewed_by = p_reviewer_user_id,
        review_notes = p_reason,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = p_request_id
      AND status = 'PENDING';

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'REQUEST_NOT_FOUND_OR_PROCESSED');
    END IF;

    RETURN jsonb_build_object('success', true, 'status', 'REJECTED');
END;
$$ LANGUAGE plpgsql;

-- 4. Function: Atomic Appointment Booking (Prevents double-booking / concurrency safe)
CREATE OR REPLACE FUNCTION book_appointment(
    p_slot_id UUID,
    p_patient_id UUID
)
RETURNS JSONB AS $$
DECLARE
    v_slot RECORD;
    v_hosp_doc RECORD;
    v_booking_ref VARCHAR;
    v_appointment_id UUID;
BEGIN
    -- Acquire pessimistic row lock on appointment slot
    SELECT * INTO v_slot
    FROM appointment_slot
    WHERE id = p_slot_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'SLOT_NOT_FOUND');
    END IF;

    IF v_slot.is_available = FALSE THEN
        RETURN jsonb_build_object('success', false, 'error', 'SLOT_ALREADY_BOOKED');
    END IF;

    SELECT * INTO v_hosp_doc
    FROM hospital_doctor
    WHERE id = v_slot.hospital_doctor_id;

    -- Generate reference
    v_booking_ref := 'BK-' || to_char(CURRENT_DATE, 'YYYYMMDD') || '-' || substr(gen_random_uuid()::text, 1, 8);

    -- Mark slot as taken
    UPDATE appointment_slot
    SET is_available = FALSE
    WHERE id = p_slot_id;

    -- Create appointment
    INSERT INTO appointment (
        booking_reference,
        slot_id,
        patient_id,
        hospital_doctor_id,
        appointment_date,
        appointment_time,
        consultation_fee,
        status
    )
    VALUES (
        v_booking_ref,
        p_slot_id,
        p_patient_id,
        v_slot.hospital_doctor_id,
        v_slot.slot_date,
        v_slot.start_time,
        v_hosp_doc.consultation_fee,
        'CONFIRMED'
    )
    RETURNING id INTO v_appointment_id;

    RETURN jsonb_build_object(
        'success', true,
        'appointment_id', v_appointment_id,
        'booking_reference', v_booking_ref,
        'slot_date', v_slot.slot_date,
        'slot_time', v_slot.start_time,
        'fee', v_hosp_doc.consultation_fee
    );
END;
$$ LANGUAGE plpgsql;
