-- MediVerse AI - Schema Migration 0004: Transactional Notification Outbox & Worker Readiness
-- Reliable, Idempotent SMS & WhatsApp Multi-Channel Dispatch Architecture

CREATE TABLE IF NOT EXISTS notification_outbox (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    idempotency_key VARCHAR(255) UNIQUE NOT NULL,
    recipient_user_id UUID REFERENCES app_user(id) ON DELETE SET NULL,
    recipient_phone VARCHAR(20),
    recipient_email VARCHAR(255),
    channel VARCHAR(30) NOT NULL DEFAULT 'SMS', -- 'SMS', 'WHATSAPP', 'EMAIL', 'IN_APP'
    template_code VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING', -- 'PENDING', 'PROCESSING', 'SENT', 'FAILED', 'PERMANENTLY_FAILED'
    attempts_count INT NOT NULL DEFAULT 0,
    max_attempts INT NOT NULL DEFAULT 5,
    next_retry_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    provider_reference VARCHAR(255),
    last_error TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_outbox_worker_queue 
ON notification_outbox(status, next_retry_at) 
WHERE status IN ('PENDING', 'FAILED');

-- Function to safely enqueue a notification with idempotency guarantees
CREATE OR REPLACE FUNCTION enqueue_notification(
    p_idempotency_key VARCHAR,
    p_recipient_user_id UUID,
    p_recipient_phone VARCHAR,
    p_channel VARCHAR,
    p_template_code VARCHAR,
    p_payload JSONB
)
RETURNS JSONB AS $$
DECLARE
    v_outbox_id UUID;
BEGIN
    INSERT INTO notification_outbox (
        idempotency_key,
        recipient_user_id,
        recipient_phone,
        channel,
        template_code,
        payload,
        status,
        attempts_count
    )
    VALUES (
        p_idempotency_key,
        p_recipient_user_id,
        p_recipient_phone,
        p_channel,
        p_template_code,
        p_payload,
        'PENDING',
        0
    )
    ON CONFLICT (idempotency_key) DO NOTHING
    RETURNING id INTO v_outbox_id;

    IF v_outbox_id IS NULL THEN
        -- Existing notification returned
        SELECT id INTO v_outbox_id FROM notification_outbox WHERE idempotency_key = p_idempotency_key;
        RETURN jsonb_build_object(
            'success', true,
            'outbox_id', v_outbox_id,
            'is_duplicate', true
        );
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'outbox_id', v_outbox_id,
        'is_duplicate', false
    );
END;
$$ LANGUAGE plpgsql;

-- Function for the worker to claim pending notifications using SKIP LOCKED
CREATE OR REPLACE FUNCTION claim_pending_notifications(p_batch_size INT DEFAULT 10)
RETURNS SETOF notification_outbox AS $$
BEGIN
    RETURN QUERY
    UPDATE notification_outbox
    SET status = 'PROCESSING',
        attempts_count = attempts_count + 1,
        updated_at = CURRENT_TIMESTAMP
    WHERE id IN (
        SELECT id
        FROM notification_outbox
        WHERE status IN ('PENDING', 'FAILED')
          AND next_retry_at <= CURRENT_TIMESTAMP
          AND attempts_count < max_attempts
        ORDER BY created_at ASC
        LIMIT p_batch_size
        FOR UPDATE SKIP LOCKED
    )
    RETURNING *;
END;
$$ LANGUAGE plpgsql;

-- Function to record dispatch outcome and schedule backoff
CREATE OR REPLACE FUNCTION record_notification_result(
    p_outbox_id UUID,
    p_success BOOLEAN,
    p_provider_reference VARCHAR DEFAULT NULL,
    p_error_message TEXT DEFAULT NULL
)
RETURNS VOID AS $$
DECLARE
    v_attempts INT;
    v_max INT;
BEGIN
    SELECT attempts_count, max_attempts INTO v_attempts, v_max
    FROM notification_outbox
    WHERE id = p_outbox_id;

    IF p_success THEN
        UPDATE notification_outbox
        SET status = 'SENT',
            provider_reference = p_provider_reference,
            last_error = NULL,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = p_outbox_id;
    ELSE
        -- Exponential backoff (2^attempts * 1 minute)
        IF v_attempts >= v_max THEN
            UPDATE notification_outbox
            SET status = 'PERMANENTLY_FAILED',
                last_error = p_error_message,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = p_outbox_id;
        ELSE
            UPDATE notification_outbox
            SET status = 'FAILED',
                last_error = p_error_message,
                next_retry_at = CURRENT_TIMESTAMP + (power(2, v_attempts) || ' minutes')::INTERVAL,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = p_outbox_id;
        END IF;
    END IF;
END;
$$ LANGUAGE plpgsql;
