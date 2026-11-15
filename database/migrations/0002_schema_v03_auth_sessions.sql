-- MediVerse AI - Schema Migration 0002: Schema v0.3 Authentication, Secure Sessions & Context
-- High-Security Passwordless Authentication, Non-Plaintext OTP, and Transaction-Scoped Identity

-- 1. OTP Challenge Table (Never stores plaintext OTP values)
CREATE TABLE IF NOT EXISTS otp_challenge (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone VARCHAR(20) NOT NULL,
    otp_hash VARCHAR(255) NOT NULL,
    salt VARCHAR(64) NOT NULL,
    purpose VARCHAR(50) NOT NULL DEFAULT 'LOGIN', -- 'LOGIN', 'VERIFY_PHONE', 'CONSENT_CONFIRM'
    attempts_count INT NOT NULL DEFAULT 0,
    max_attempts INT NOT NULL DEFAULT 3,
    resend_count INT NOT NULL DEFAULT 0,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    verified_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_otp_challenge_phone ON otp_challenge(phone, is_verified, expires_at);

-- 2. User Session Store (Hashed Session Tokens)
CREATE TABLE IF NOT EXISTS user_session (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES app_user(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    device_info TEXT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    is_revoked BOOLEAN NOT NULL DEFAULT FALSE,
    revoked_at TIMESTAMP WITH TIME ZONE,
    revocation_reason VARCHAR(100),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    last_active_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_user_session_token ON user_session(token_hash, is_revoked, expires_at);
CREATE INDEX IF NOT EXISTS idx_user_session_user ON user_session(user_id);

-- 3. Transaction-Scoped Context Accessors
CREATE OR REPLACE FUNCTION current_app_user_id()
RETURNS UUID AS $$
BEGIN
    RETURN NULLIF(current_setting('app.user_id', true), '')::UUID;
EXCEPTION
    WHEN OTHERS THEN
        RETURN NULL;
END;
$$ LANGUAGE plpgsql STABLE;

CREATE OR REPLACE FUNCTION current_app_actor()
RETURNS VARCHAR AS $$
BEGIN
    RETURN NULLIF(current_setting('app.actor', true), '');
EXCEPTION
    WHEN OTHERS THEN
        RETURN NULL;
END;
$$ LANGUAGE plpgsql STABLE;

-- 4. Atomic OTP Verification Function
CREATE OR REPLACE FUNCTION verify_otp(
    p_phone VARCHAR,
    p_entered_otp VARCHAR,
    p_purpose VARCHAR DEFAULT 'LOGIN'
)
RETURNS JSONB AS $$
DECLARE
    v_challenge RECORD;
    v_computed_hash VARCHAR;
    v_user RECORD;
BEGIN
    -- Select the most recent active challenge with row-level lock
    SELECT * INTO v_challenge
    FROM otp_challenge
    WHERE phone = p_phone
      AND purpose = p_purpose
      AND is_verified = FALSE
    ORDER BY created_at DESC
    LIMIT 1
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'NO_ACTIVE_CHALLENGE',
            'message', 'No active OTP verification found for this number.'
        );
    END IF;

    -- Check expiration
    IF v_challenge.expires_at <= CURRENT_TIMESTAMP THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'OTP_EXPIRED',
            'message', 'Verification code has expired. Please request a new one.'
        );
    END IF;

    -- Check attempt limits
    IF v_challenge.attempts_count >= v_challenge.max_attempts THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'MAX_ATTEMPTS_EXCEEDED',
            'message', 'Maximum verification attempts exceeded. Please generate a new code.'
        );
    END IF;

    -- Increment attempt count
    UPDATE otp_challenge
    SET attempts_count = attempts_count + 1
    WHERE id = v_challenge.id;

    -- Compute SHA-256 hash with salt
    v_computed_hash := encode(digest(p_entered_otp || v_challenge.salt, 'sha256'), 'hex');

    -- Verify hash match
    IF v_computed_hash = v_challenge.otp_hash THEN
        -- Mark challenge verified atomically (prevent reuse)
        UPDATE otp_challenge
        SET is_verified = TRUE,
            verified_at = CURRENT_TIMESTAMP
        WHERE id = v_challenge.id;

        -- Find or fetch user
        SELECT * INTO v_user FROM app_user WHERE phone = p_phone LIMIT 1;

        RETURN jsonb_build_object(
            'success', true,
            'challenge_id', v_challenge.id,
            'user_id', v_user.id,
            'role', v_user.role,
            'is_new_user', (v_user.id IS NULL)
        );
    ELSE
        RETURN jsonb_build_object(
            'success', false,
            'error', 'INVALID_OTP',
            'remaining_attempts', (v_challenge.max_attempts - (v_challenge.attempts_count + 1))
        );
    END IF;
END;
$$ LANGUAGE plpgsql;

-- 5. Session Validation Function
CREATE OR REPLACE FUNCTION validate_session(p_token_hash VARCHAR)
RETURNS JSONB AS $$
DECLARE
    v_session RECORD;
    v_user RECORD;
BEGIN
    SELECT * INTO v_session
    FROM user_session
    WHERE token_hash = p_token_hash
      AND is_revoked = FALSE
      AND expires_at > CURRENT_TIMESTAMP;

    IF NOT FOUND THEN
        RETURN jsonb_build_object(
            'valid', false,
            'error', 'SESSION_INVALID_OR_EXPIRED'
        );
    END IF;

    -- Update last active timestamp
    UPDATE user_session
    SET last_active_at = CURRENT_TIMESTAMP
    WHERE id = v_session.id;

    -- Get user context
    SELECT id, phone, email, full_name, role, is_active
    INTO v_user
    FROM app_user
    WHERE id = v_session.user_id;

    RETURN jsonb_build_object(
        'valid', true,
        'session_id', v_session.id,
        'user_id', v_user.id,
        'role', v_user.role,
        'full_name', v_user.full_name,
        'phone', v_user.phone
    );
END;
$$ LANGUAGE plpgsql;

-- 6. Session Revocation Function
CREATE OR REPLACE FUNCTION revoke_session(
    p_token_hash VARCHAR,
    p_reason VARCHAR DEFAULT 'USER_LOGOUT'
)
RETURNS BOOLEAN AS $$
DECLARE
    v_updated INT;
BEGIN
    UPDATE user_session
    SET is_revoked = TRUE,
        revoked_at = CURRENT_TIMESTAMP,
        revocation_reason = p_reason
    WHERE token_hash = p_token_hash
      AND is_revoked = FALSE;
      
    GET DIAGNOSTICS v_updated = ROW_COUNT;
    RETURN (v_updated > 0);
END;
$$ LANGUAGE plpgsql;
