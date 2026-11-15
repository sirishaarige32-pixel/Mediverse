-- MediVerse AI - Schema Migration 0006: Hospital Authorization Boundaries & Row-Level Security (RLS)
-- Multi-Tenant Separation: Hospital Staff Cannot Access or Modify Unaffiliated Hospitals

-- 1. Helper Security Functions
CREATE OR REPLACE FUNCTION is_platform_admin(p_user_id UUID DEFAULT current_app_user_id())
RETURNS BOOLEAN AS $$
BEGIN
    IF p_user_id IS NULL THEN RETURN FALSE; END IF;
    RETURN EXISTS (
        SELECT 1 FROM app_user
        WHERE id = p_user_id
          AND role = 'PLATFORM_ADMIN'
          AND is_active = TRUE
    );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION is_hospital_member(
    p_hospital_id UUID,
    p_user_id UUID DEFAULT current_app_user_id(),
    p_roles TEXT[] DEFAULT ARRAY['ADMIN', 'STAFF', 'RECEPTIONIST']::TEXT[]
)
RETURNS BOOLEAN AS $$
BEGIN
    IF p_user_id IS NULL THEN RETURN FALSE; END IF;
    
    -- Platform admin has super-tenant governance override
    IF is_platform_admin(p_user_id) THEN RETURN TRUE; END IF;

    RETURN EXISTS (
        SELECT 1 FROM hospital_member
        WHERE hospital_id = p_hospital_id
          AND user_id = p_user_id
          AND is_active = TRUE
          AND (staff_role = ANY(p_roles) OR 'ANY' = ANY(p_roles))
    );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- 2. Enable Row-Level Security (RLS) on Hospital Domain Entities
ALTER TABLE hospital ENABLE ROW LEVEL SECURITY;
ALTER TABLE department ENABLE ROW LEVEL SECURITY;
ALTER TABLE hospital_member ENABLE ROW LEVEL SECURITY;
ALTER TABLE hospital_doctor ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointment_slot ENABLE ROW LEVEL SECURITY;
ALTER TABLE queue_session ENABLE ROW LEVEL SECURITY;
ALTER TABLE queue_token ENABLE ROW LEVEL SECURITY;

-- 3. RLS Policies: hospital
-- Public can read verified hospitals; members can see unverified draft; only Hospital Admin can update
DROP POLICY IF EXISTS p_hospital_read ON hospital;
CREATE POLICY p_hospital_read ON hospital
FOR SELECT
USING (
    verification_status = 'VERIFIED'
    OR is_hospital_member(id, current_app_user_id(), ARRAY['ADMIN', 'STAFF']::TEXT[])
    OR is_platform_admin()
);

DROP POLICY IF EXISTS p_hospital_update ON hospital;
CREATE POLICY p_hospital_update ON hospital
FOR UPDATE
USING (
    is_hospital_member(id, current_app_user_id(), ARRAY['ADMIN']::TEXT[])
    OR is_platform_admin()
);

-- 4. RLS Policies: department
DROP POLICY IF EXISTS p_department_select ON department;
CREATE POLICY p_department_select ON department
FOR SELECT
USING (is_active = TRUE OR is_hospital_member(hospital_id));

DROP POLICY IF EXISTS p_department_modify ON department;
CREATE POLICY p_department_modify ON department
FOR ALL
USING (is_hospital_member(hospital_id, current_app_user_id(), ARRAY['ADMIN']::TEXT[]));

-- 5. RLS Policies: hospital_member
DROP POLICY IF EXISTS p_member_select ON hospital_member;
CREATE POLICY p_member_select ON hospital_member
FOR SELECT
USING (
    user_id = current_app_user_id()
    OR is_hospital_member(hospital_id, current_app_user_id(), ARRAY['ADMIN']::TEXT[])
    OR is_platform_admin()
);

DROP POLICY IF EXISTS p_member_modify ON hospital_member;
CREATE POLICY p_member_modify ON hospital_member
FOR ALL
USING (
    is_hospital_member(hospital_id, current_app_user_id(), ARRAY['ADMIN']::TEXT[])
    OR is_platform_admin()
);

-- 6. RLS Policies: hospital_doctor
DROP POLICY IF EXISTS p_hospital_doctor_select ON hospital_doctor;
CREATE POLICY p_hospital_doctor_select ON hospital_doctor
FOR SELECT
USING (is_active = TRUE OR is_hospital_member(hospital_id));

DROP POLICY IF EXISTS p_hospital_doctor_modify ON hospital_doctor;
CREATE POLICY p_hospital_doctor_modify ON hospital_doctor
FOR ALL
USING (is_hospital_member(hospital_id, current_app_user_id(), ARRAY['ADMIN']::TEXT[]));

-- 7. RLS Policies: appointment_slot
DROP POLICY IF EXISTS p_slot_select ON appointment_slot;
CREATE POLICY p_slot_select ON appointment_slot
FOR SELECT
USING (
    is_available = TRUE 
    OR EXISTS (
        SELECT 1 FROM hospital_doctor hd
        WHERE hd.id = hospital_doctor_id
          AND is_hospital_member(hd.hospital_id)
    )
);

DROP POLICY IF EXISTS p_slot_modify ON appointment_slot;
CREATE POLICY p_slot_modify ON appointment_slot
FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM hospital_doctor hd
        WHERE hd.id = hospital_doctor_id
          AND is_hospital_member(hd.hospital_id, current_app_user_id(), ARRAY['ADMIN', 'STAFF']::TEXT[])
    )
);

-- 8. RLS Policies: queue_session
DROP POLICY IF EXISTS p_queue_session_select ON queue_session;
CREATE POLICY p_queue_session_select ON queue_session
FOR SELECT
USING (
    is_active = TRUE
    OR EXISTS (
        SELECT 1 FROM hospital_doctor hd
        WHERE hd.id = hospital_doctor_id
          AND is_hospital_member(hd.hospital_id)
    )
);

DROP POLICY IF EXISTS p_queue_session_modify ON queue_session;
CREATE POLICY p_queue_session_modify ON queue_session
FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM hospital_doctor hd
        WHERE hd.id = hospital_doctor_id
          AND is_hospital_member(hd.hospital_id, current_app_user_id(), ARRAY['ADMIN', 'STAFF']::TEXT[])
    )
);

-- 9. RLS Policies: queue_token
DROP POLICY IF EXISTS p_queue_token_select ON queue_token;
CREATE POLICY p_queue_token_select ON queue_token
FOR SELECT
USING (
    -- Patient can see their own token
    EXISTS (SELECT 1 FROM patient p WHERE p.id = patient_id AND p.user_id = current_app_user_id())
    -- Hospital staff can see all tokens in their sessions
    OR EXISTS (
        SELECT 1 FROM queue_session qs
        JOIN hospital_doctor hd ON qs.hospital_doctor_id = hd.id
        WHERE qs.id = queue_session_id
          AND is_hospital_member(hd.hospital_id)
    )
);

DROP POLICY IF EXISTS p_queue_token_modify ON queue_token;
CREATE POLICY p_queue_token_modify ON queue_token
FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM queue_session qs
        JOIN hospital_doctor hd ON qs.hospital_doctor_id = hd.id
        WHERE qs.id = queue_session_id
          AND is_hospital_member(hd.hospital_id, current_app_user_id(), ARRAY['ADMIN', 'STAFF', 'RECEPTIONIST']::TEXT[])
    )
);
