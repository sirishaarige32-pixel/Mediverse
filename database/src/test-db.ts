import { newDb, DataType, IMemoryDb } from 'pg-mem';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

export function createTestDatabase(): IMemoryDb {
  const db = newDb({
    autoCreateForeignKeyIndices: true,
  });

  const sessionSettings: Record<string, string> = {};

  // Register pgcrypto / uuid-ossp functions
  db.registerExtension('uuid-ossp', (schema) => {
    schema.registerFunction({
      name: 'uuid_generate_v4',
      returns: DataType.uuid,
      impure: true,
      implementation: () => crypto.randomUUID(),
    });
  });

  db.registerExtension('pgcrypto', (schema) => {
    schema.registerFunction({
      name: 'gen_random_uuid',
      returns: DataType.uuid,
      impure: true,
      implementation: () => crypto.randomUUID(),
    });
    schema.registerFunction({
      name: 'digest',
      args: [DataType.text, DataType.text],
      returns: DataType.bytea,
      implementation: (text: string, algorithm: string) => {
        const hash = crypto.createHash(algorithm.toLowerCase());
        hash.update(text);
        return hash.digest();
      },
    });
  });

  // Also register gen_random_uuid and uuid_generate_v4 globally in public & pg_catalog
  for (const schemaName of ['pg_catalog', 'public'] as const) {
    const s = schemaName === 'pg_catalog' ? db.getSchema('pg_catalog') : db.public;
    s.registerFunction({
      name: 'uuid_generate_v4',
      returns: DataType.uuid,
      impure: true,
      implementation: () => crypto.randomUUID(),
    }, true);
    s.registerFunction({
      name: 'gen_random_uuid',
      returns: DataType.uuid,
      impure: true,
      implementation: () => crypto.randomUUID(),
    }, true);
  }

  // Register encode(bytea, 'hex')
  db.public.registerFunction({
    name: 'encode',
    args: [DataType.bytea, DataType.text],
    returns: DataType.text,
    implementation: (buf: Buffer, format: string) => {
      if (format && format.toLowerCase() === 'hex') {
        return Buffer.isBuffer(buf) ? buf.toString('hex') : Buffer.from(buf).toString('hex');
      }
      return buf.toString();
    },
  });

  // Register session & transaction config settings (both in pg_catalog and public)
  const setConfigImpl = (setting: string, value: string, isLocal?: boolean) => {
    sessionSettings[setting] = value;
    return value;
  };
  const currentSettingImpl = (setting: string, missingOk?: boolean) => {
    return sessionSettings[setting] || (missingOk ? '' : null);
  };

  for (const schemaName of ['pg_catalog', 'public'] as const) {
    const s = schemaName === 'pg_catalog' ? db.getSchema('pg_catalog') : db.public;
    s.registerFunction({
      name: 'set_config',
      args: [DataType.text, DataType.text, DataType.bool],
      returns: DataType.text,
      impure: true,
      implementation: setConfigImpl,
    }, true);

    s.registerFunction({
      name: 'current_setting',
      args: [DataType.text, DataType.bool],
      returns: DataType.text,
      impure: true,
      allowNullArguments: true,
      implementation: currentSettingImpl,
    }, true);

    s.registerFunction({
      name: 'current_setting',
      args: [DataType.text],
      returns: DataType.text,
      impure: true,
      implementation: (k: string) => sessionSettings[k] || null,
    }, true);
  }

  db.public.registerFunction({
    name: 'inet_client_addr',
    returns: DataType.text,
    implementation: () => '127.0.0.1',
  });

  // 1. Transaction-scoped Context Functions
  db.public.registerFunction({
    name: 'current_app_user_id',
    args: [],
    returns: DataType.uuid,
    impure: true,
    implementation: () => {
      const val = sessionSettings['app.user_id'];
      return val && val.trim().length > 0 ? val : null;
    },
  });

  db.public.registerFunction({
    name: 'current_app_actor',
    args: [],
    returns: DataType.text,
    impure: true,
    implementation: () => {
      const val = sessionSettings['app.actor'];
      return val && val.trim().length > 0 ? val : null;
    },
  });

  // 2. verify_otp Function
  db.public.registerFunction({
    name: 'verify_otp',
    args: [DataType.text, DataType.text, DataType.text],
    returns: DataType.jsonb,
    implementation: (phone: string, entered_otp: string, purpose: string) => {
      const rows = db.public.many(`
        SELECT * FROM otp_challenge 
        WHERE phone = '${phone}' AND purpose = '${purpose}' AND is_verified = FALSE
        ORDER BY created_at DESC LIMIT 1;
      `);

      if (!rows || rows.length === 0) {
        return {
          success: false,
          error: 'NO_ACTIVE_CHALLENGE',
          message: 'No active OTP verification found for this number.'
        };
      }

      const challenge = rows[0];

      // Check expiration
      const expiresAt = new Date(challenge.expires_at).getTime();
      if (expiresAt <= Date.now()) {
        return {
          success: false,
          error: 'OTP_EXPIRED',
          message: 'Verification code has expired. Please request a new one.'
        };
      }

      // Check attempt limits
      if (challenge.attempts_count >= challenge.max_attempts) {
        return {
          success: false,
          error: 'MAX_ATTEMPTS_EXCEEDED',
          message: 'Maximum verification attempts exceeded. Please generate a new code.'
        };
      }

      // Increment attempt count
      db.public.none(`
        UPDATE otp_challenge SET attempts_count = attempts_count + 1 WHERE id = '${challenge.id}';
      `);

      // Hash comparison
      const hash = crypto.createHash('sha256');
      hash.update(entered_otp + challenge.salt);
      const computedHash = hash.digest('hex');

      if (computedHash === challenge.otp_hash) {
        db.public.none(`
          UPDATE otp_challenge SET is_verified = TRUE, verified_at = CURRENT_TIMESTAMP WHERE id = '${challenge.id}';
        `);

        const userRows = db.public.many(`SELECT id, role FROM app_user WHERE phone = '${phone}' LIMIT 1;`);
        const user = userRows.length > 0 ? userRows[0] : null;

        return {
          success: true,
          challenge_id: challenge.id,
          user_id: user ? user.id : null,
          role: user ? user.role : null,
          is_new_user: !user
        };
      } else {
        return {
          success: false,
          error: 'INVALID_OTP',
          remaining_attempts: challenge.max_attempts - (challenge.attempts_count + 1)
        };
      }
    },
  });

  // 3. validate_session Function
  db.public.registerFunction({
    name: 'validate_session',
    args: [DataType.text],
    returns: DataType.jsonb,
    implementation: (token_hash: string) => {
      const rows = db.public.many(`
        SELECT * FROM user_session 
        WHERE token_hash = '${token_hash}' 
          AND is_revoked = FALSE;
      `);

      if (!rows || rows.length === 0) {
        return {
          valid: false,
          error: 'SESSION_INVALID_OR_EXPIRED'
        };
      }

      const session = rows[0];
      if (new Date(session.expires_at).getTime() <= Date.now()) {
        return {
          valid: false,
          error: 'SESSION_INVALID_OR_EXPIRED'
        };
      }

      const userRows = db.public.many(`SELECT id, role, full_name, phone FROM app_user WHERE id = '${session.user_id}';`);
      const user = userRows[0];

      return {
        valid: true,
        session_id: session.id,
        user_id: user.id,
        role: user.role,
        full_name: user.full_name,
        phone: user.phone
      };
    },
  });

  // 4. revoke_session Function
  db.public.registerFunction({
    name: 'revoke_session',
    args: [DataType.text, DataType.text],
    returns: DataType.bool,
    implementation: (token_hash: string, reason: string) => {
      const before = db.public.many(`SELECT id FROM user_session WHERE token_hash = '${token_hash}' AND is_revoked = FALSE;`);
      if (before.length === 0) return false;

      db.public.none(`
        UPDATE user_session 
        SET is_revoked = TRUE, revoked_at = CURRENT_TIMESTAMP, revocation_reason = '${reason}'
        WHERE token_hash = '${token_hash}';
      `);
      return true;
    },
  });

  // 5. approve_schedule_change Function
  db.public.registerFunction({
    name: 'approve_schedule_change',
    args: [DataType.text, DataType.text, DataType.text],
    returns: DataType.jsonb,
    implementation: (request_id: string, reviewer_user_id: string, review_notes: string) => {
      const reqRows = db.public.many(`SELECT * FROM schedule_change_request WHERE id = '${request_id}';`);
      if (reqRows.length === 0) return { success: false, error: 'REQUEST_NOT_FOUND' };

      const req = reqRows[0];
      if (req.status !== 'PENDING') return { success: false, error: 'REQUEST_ALREADY_REVIEWED' };

      const hospDoc = db.public.one(`SELECT * FROM hospital_doctor WHERE id = '${req.hospital_doctor_id}';`);

      let affectedCount = 0;
      if (req.change_type === 'LEAVE' || req.change_type === 'EMERGENCY_UNAVAILABLE') {
        const effDateStr = (req.effective_date instanceof Date)
          ? req.effective_date.toISOString().slice(0, 10)
          : String(req.effective_date).slice(0, 10);

        db.public.none(`
          INSERT INTO doctor_busy_time (doctor_id, busy_date, start_time, end_time, reason)
          VALUES ('${hospDoc.doctor_id}', '${effDateStr}', '00:00:00', '23:59:59', 'Approved Leave: ${req.reason}');
        `);

        const booked = db.public.many(`
          SELECT a.id, a.slot_id FROM appointment a
          JOIN appointment_slot s ON a.slot_id = s.id
          WHERE s.hospital_doctor_id = '${req.hospital_doctor_id}'
            AND s.slot_date = '${effDateStr}'
            AND a.status IN ('SCHEDULED', 'CONFIRMED');
        `);

        for (const apt of booked) {
          db.public.none(`
            UPDATE appointment SET status = 'NEEDS_RESCHEDULING', updated_at = CURRENT_TIMESTAMP WHERE id = '${apt.id}';
            UPDATE appointment_slot SET is_available = FALSE WHERE id = '${apt.slot_id}';
          `);
          affectedCount++;
        }
      }

      db.public.none(`
        UPDATE schedule_change_request 
        SET status = 'APPROVED', reviewed_by = '${reviewer_user_id}', review_notes = '${review_notes}', updated_at = CURRENT_TIMESTAMP
        WHERE id = '${request_id}';
      `);

      return {
        success: true,
        request_id,
        status: 'APPROVED',
        affected_appointments: affectedCount
      };
    },
  });

  // 6. generate_slots_from_template Function
  db.public.registerFunction({
    name: 'generate_slots_from_template',
    args: [DataType.text, DataType.date, DataType.date],
    returns: DataType.jsonb,
    implementation: (hospital_doctor_id: string, start_date: any, end_date: any) => {
      const dateStr = (start_date instanceof Date)
        ? start_date.toISOString().slice(0, 10)
        : String(start_date).slice(0, 10);

      const templates = db.public.many(`
        SELECT * FROM schedule_template WHERE hospital_doctor_id = '${hospital_doctor_id}' AND is_active = TRUE;
      `);

      let createdSlots = 0;
      for (const tmpl of templates) {
        const startParts = tmpl.start_time.split(':').map(Number);
        const endParts = tmpl.end_time.split(':').map(Number);
        const duration = tmpl.slot_duration_minutes || 15;

        let curMinutes = startParts[0] * 60 + startParts[1];
        const endMinutes = endParts[0] * 60 + endParts[1];

        while (curMinutes + duration <= endMinutes) {
          const sH = String(Math.floor(curMinutes / 60)).padStart(2, '0');
          const sM = String(curMinutes % 60).padStart(2, '0');
          const nextMin = curMinutes + duration;
          const eH = String(Math.floor(nextMin / 60)).padStart(2, '0');
          const eM = String(nextMin % 60).padStart(2, '0');

          const sTime = `${sH}:${sM}:00`;
          const eTime = `${eH}:${eM}:00`;

          try {
            db.public.none(`
              INSERT INTO appointment_slot (hospital_doctor_id, slot_date, start_time, end_time, is_available)
              VALUES ('${hospital_doctor_id}', '${dateStr}', '${sTime}', '${eTime}', TRUE);
            `);
            createdSlots++;
          } catch (e) {
            // Duplicate slot ignored
          }

          curMinutes += duration;
        }
      }

      return {
        success: true,
        created_slots: createdSlots,
        hospital_doctor_id
      };
    },
  });

  // 7. book_appointment Function
  db.public.registerFunction({
    name: 'book_appointment',
    args: [DataType.text, DataType.text],
    returns: DataType.jsonb,
    implementation: (slot_id: string, patient_id: string) => {
      const slotRows = db.public.many(`SELECT * FROM appointment_slot WHERE id = '${slot_id}';`);
      if (slotRows.length === 0) return { success: false, error: 'SLOT_NOT_FOUND' };

      const slot = slotRows[0];
      if (slot.is_available === false) {
        return { success: false, error: 'SLOT_ALREADY_BOOKED' };
      }

      const hospDoc = db.public.one(`SELECT * FROM hospital_doctor WHERE id = '${slot.hospital_doctor_id}';`);
      const bookingRef = 'BK-TEST-' + crypto.randomBytes(4).toString('hex').toUpperCase();

      db.public.none(`
        UPDATE appointment_slot SET is_available = FALSE WHERE id = '${slot_id}';
      `);

      const aptId = crypto.randomUUID();
      const slotDateStr = (slot.slot_date instanceof Date)
        ? slot.slot_date.toISOString().slice(0, 10)
        : String(slot.slot_date).slice(0, 10);

      db.public.none(`
        INSERT INTO appointment (id, booking_reference, slot_id, patient_id, hospital_doctor_id, appointment_date, appointment_time, consultation_fee, status)
        VALUES ('${aptId}', '${bookingRef}', '${slot_id}', '${patient_id}', '${slot.hospital_doctor_id}', '${slotDateStr}', '${slot.start_time}', ${hospDoc.consultation_fee}, 'CONFIRMED');
      `);

      return {
        success: true,
        appointment_id: aptId,
        booking_reference: bookingRef,
        slot_date: slotDateStr,
        slot_time: slot.start_time,
        fee: hospDoc.consultation_fee
      };
    },
  });

  // 8. is_hospital_member Function
  db.public.registerFunction({
    name: 'is_hospital_member',
    args: [DataType.text, DataType.text],
    returns: DataType.bool,
    implementation: (hospital_id: string, user_id: string) => {
      const rows = db.public.many(`
        SELECT * FROM hospital_member WHERE hospital_id = '${hospital_id}' AND user_id = '${user_id}' AND is_active = TRUE;
      `);
      return rows.length > 0;
    },
  });

  // 9. check_active_consent Function
  db.public.registerFunction({
    name: 'check_active_consent',
    args: [DataType.text, DataType.text, DataType.text],
    returns: DataType.text,
    implementation: (patient_id: string, doctor_id: string, category: string) => {
      const rows = db.public.many(`
        SELECT id, record_categories, expires_at FROM consent 
        WHERE patient_id = '${patient_id}' 
          AND granted_to_doctor_id = '${doctor_id}'
          AND status = 'GRANTED';
      `);

      for (const r of rows) {
        if (!r.expires_at || new Date(r.expires_at).getTime() > Date.now()) {
          if (r.record_categories && (r.record_categories.includes(category) || r.record_categories.includes('ALL'))) {
            return r.id;
          }
        }
      }
      return null;
    },
  });

  // 10. grant_patient_consent Function
  db.public.registerFunction({
    name: 'grant_patient_consent',
    args: [DataType.text, DataType.text, db.public.getType(DataType.text).asArray(), DataType.text],
    returns: DataType.jsonb,
    implementation: (patient_id: string, doctor_id: string, categories: any, purpose: string) => {
      const callerId = sessionSettings['app.user_id'];
      const patient = db.public.one(`SELECT user_id FROM patient WHERE id = '${patient_id}';`);
      if (patient.user_id !== callerId) {
        throw new Error('Only the patient can grant consent to access their records.');
      }

      const cid = crypto.randomUUID();
      const catList = Array.isArray(categories) ? categories : [categories];
      const catArraySql = `ARRAY['${catList.join("','")}']::TEXT[]`;
      db.public.none(`
        INSERT INTO consent (id, patient_id, granted_to_doctor_id, record_categories, purpose, status, expires_at)
        VALUES ('${cid}', '${patient_id}', '${doctor_id}', ${catArraySql}, '${purpose}', 'GRANTED', CURRENT_TIMESTAMP + INTERVAL '7 days');
      `);

      return {
        success: true,
        consent_id: cid,
        status: 'GRANTED'
      };
    },
  });

  // 11. revoke_patient_consent Function
  db.public.registerFunction({
    name: 'revoke_patient_consent',
    args: [DataType.text],
    returns: DataType.jsonb,
    implementation: (consent_id: string) => {
      const callerId = sessionSettings['app.user_id'];
      const consent = db.public.one(`SELECT patient_id FROM consent WHERE id = '${consent_id}';`);
      const patient = db.public.one(`SELECT user_id FROM patient WHERE id = '${consent.patient_id}';`);
      if (patient.user_id !== callerId) {
        throw new Error('Only the patient can revoke this consent.');
      }

      db.public.none(`
        UPDATE consent SET status = 'REVOKED', revoked_at = CURRENT_TIMESTAMP WHERE id = '${consent_id}';
      `);
      return { success: true, status: 'REVOKED' };
    },
  });

  // 12. access_medical_record Function
  db.public.registerFunction({
    name: 'access_medical_record',
    args: [DataType.text],
    returns: DataType.jsonb,
    implementation: (record_id: string) => {
      const callerId = sessionSettings['app.user_id'];
      if (!callerId) throw new Error('Authentication required: app.user_id context is not set.');

      const record = db.public.one(`SELECT * FROM medical_record WHERE id = '${record_id}';`);
      const patient = db.public.one(`SELECT user_id FROM patient WHERE id = '${record.patient_id}';`);

      if (patient.user_id === callerId) {
        db.public.none(`
          INSERT INTO record_access_log (record_id, patient_id, accessed_by, action)
          VALUES ('${record_id}', '${record.patient_id}', '${callerId}', 'PATIENT_READ');
        `);
        return {
          id: record.id,
          patient_id: record.patient_id,
          category: record.record_category,
          summary: record.clinical_summary
        };
      }

      // Check doctor consent
      const doctorRows = db.public.many(`SELECT id FROM doctor WHERE user_id = '${callerId}';`);
      if (doctorRows.length > 0) {
        const docId = doctorRows[0].id;
        const consentRows = db.public.many(`
          SELECT id, record_categories, expires_at FROM consent 
          WHERE patient_id = '${record.patient_id}' 
            AND granted_to_doctor_id = '${docId}'
            AND status = 'GRANTED';
        `);

        let validConsent = false;
        let cid: string | null = null;
        for (const c of consentRows) {
          if (!c.expires_at || new Date(c.expires_at).getTime() > Date.now()) {
            if (c.record_categories.includes(record.record_category) || c.record_categories.includes('ALL')) {
              validConsent = true;
              cid = c.id;
              break;
            }
          }
        }

        if (validConsent) {
          db.public.none(`
            INSERT INTO record_access_log (record_id, patient_id, accessed_by, consent_id, action)
            VALUES ('${record_id}', '${record.patient_id}', '${callerId}', '${cid}', 'DOCTOR_READ');
          `);
          return {
            id: record.id,
            patient_id: record.patient_id,
            category: record.record_category,
            summary: record.clinical_summary
          };
        }
      }

      // Unauthorized: log denied access
      db.public.none(`
        INSERT INTO record_access_log (record_id, patient_id, accessed_by, action)
        VALUES ('${record_id}', '${record.patient_id}', '${callerId}', 'DENIED: INSUFFICIENT_PRIVILEGES');
      `);
      throw new Error('Access Denied: Insufficient privileges.');
    },
  });

  // 13. confirm_ai_action Function
  db.public.registerFunction({
    name: 'confirm_ai_action',
    args: [DataType.text, DataType.text, DataType.text],
    returns: DataType.jsonb,
    implementation: (proposal_id: string, token_hash: string, confirming_user_id: string) => {
      const propRows = db.public.many(`SELECT * FROM ai_action_proposal WHERE id = '${proposal_id}';`);
      if (propRows.length === 0) return { success: false, error: 'PROPOSAL_NOT_FOUND' };

      const prop = propRows[0];
      if (prop.confirmation_token_hash !== token_hash) {
        return { success: false, error: 'INVALID_CONFIRMATION_TOKEN' };
      }
      if (prop.is_confirmed) {
        return { success: false, error: 'TOKEN_ALREADY_USED' };
      }
      if (new Date(prop.expires_at).getTime() <= Date.now()) {
        return { success: false, error: 'PROPOSAL_EXPIRED' };
      }

      if (prop.requires_patient_id) {
        const patient = db.public.one(`SELECT user_id FROM patient WHERE id = '${prop.requires_patient_id}';`);
        if (patient.user_id !== confirming_user_id) {
          return { success: false, error: 'CONFIRMATION_USER_MISMATCH' };
        }
      }

      db.public.none(`
        UPDATE ai_action_proposal 
        SET is_confirmed = TRUE, confirmed_by_user_id = '${confirming_user_id}', confirmed_at = CURRENT_TIMESTAMP
        WHERE id = '${proposal_id}';
      `);

      return {
        success: true,
        proposal_id,
        message: 'Action confirmed successfully.'
      };
    },
  });

  // 14. record_notification_result Function
  db.public.registerFunction({
    name: 'record_notification_result',
    args: [DataType.text, DataType.bool, DataType.text, DataType.text],
    returns: DataType.bool,
    allowNullArguments: true,
    implementation: (outbox_id: string, success: boolean, provider_ref: string | null, error_msg: string | null) => {
      const row = db.public.one(`SELECT attempts_count, max_attempts FROM notification_outbox WHERE id = '${outbox_id}';`);
      if (success) {
        db.public.none(`
          UPDATE notification_outbox 
          SET status = 'SENT', provider_reference = ${provider_ref ? `'${provider_ref}'` : 'NULL'}, last_error = NULL, updated_at = CURRENT_TIMESTAMP
          WHERE id = '${outbox_id}';
        `);
      } else {
        const attempts = (row.attempts_count || 0) + 1;
        const status = attempts >= row.max_attempts ? 'FAILED' : 'FAILED';
        db.public.none(`
          UPDATE notification_outbox 
          SET status = '${status}', attempts_count = ${attempts}, last_error = '${error_msg}', updated_at = CURRENT_TIMESTAMP
          WHERE id = '${outbox_id}';
        `);
      }
      return true;
    },
  });

  // 15. enqueue_notification Function
  db.public.registerFunction({
    name: 'enqueue_notification',
    args: [DataType.text, DataType.text, DataType.text, DataType.text, DataType.text, DataType.jsonb],
    returns: DataType.jsonb,
    allowNullArguments: true,
    implementation: (idempotency_key: string, recipient_user_id: string | null, phone: string, channel: string, template_code: string, payload: any) => {
      const existing = db.public.many(`SELECT id FROM notification_outbox WHERE idempotency_key = '${idempotency_key}';`);
      if (existing.length > 0) {
        return {
          success: true,
          outbox_id: existing[0].id,
          is_duplicate: true
        };
      }

      const id = crypto.randomUUID();
      const userVal = recipient_user_id ? `'${recipient_user_id}'` : 'NULL';
      const payloadStr = JSON.stringify(payload).replace(/'/g, "''");

      db.public.none(`
        INSERT INTO notification_outbox (id, idempotency_key, recipient_user_id, recipient_phone, channel, template_code, payload, status)
        VALUES ('${id}', '${idempotency_key}', ${userVal}, '${phone}', '${channel}', '${template_code}', '${payloadStr}'::jsonb, 'PENDING');
      `);

      return {
        success: true,
        outbox_id: id,
        is_duplicate: false
      };
    },
  });

  // 16. verify_hospital Function
  db.public.registerFunction({
    name: 'verify_hospital',
    args: [DataType.text, DataType.text, DataType.text, DataType.text],
    returns: DataType.jsonb,
    implementation: (hospital_id: string, new_status: string, reviewer_user_id: string, decision_notes: string) => {
      const reviewer = db.public.one(`SELECT role FROM app_user WHERE id = '${reviewer_user_id}';`);
      if (reviewer.role !== 'PLATFORM_ADMIN') {
        throw new Error('Access Denied: Only Platform Administrators can verify hospitals.');
      }

      const hosp = db.public.one(`SELECT verification_status FROM hospital WHERE id = '${hospital_id}';`);
      const oldStatus = hosp.verification_status;

      db.public.none(`
        UPDATE hospital SET verification_status = '${new_status}', updated_at = CURRENT_TIMESTAMP WHERE id = '${hospital_id}';
        INSERT INTO verification_history (entity_type, entity_id, reviewer_user_id, previous_status, new_status, decision_notes)
        VALUES ('HOSPITAL', '${hospital_id}', '${reviewer_user_id}', '${oldStatus}', '${new_status}', '${decision_notes}');
      `);

      return {
        success: true,
        hospital_id,
        old_status: oldStatus,
        new_status
      };
    },
  });

  // 17. verify_doctor Function
  db.public.registerFunction({
    name: 'verify_doctor',
    args: [DataType.text, DataType.text, DataType.text, DataType.text],
    returns: DataType.jsonb,
    implementation: (doctor_id: string, new_status: string, reviewer_user_id: string, decision_notes: string) => {
      const reviewer = db.public.one(`SELECT role FROM app_user WHERE id = '${reviewer_user_id}';`);
      if (reviewer.role !== 'PLATFORM_ADMIN') {
        throw new Error('Access Denied: Only Platform Administrators can verify doctors.');
      }

      const doc = db.public.one(`SELECT verification_status FROM doctor WHERE id = '${doctor_id}';`);
      const oldStatus = doc.verification_status;

      db.public.none(`
        UPDATE doctor SET verification_status = '${new_status}', updated_at = CURRENT_TIMESTAMP WHERE id = '${doctor_id}';
        INSERT INTO verification_history (entity_type, entity_id, reviewer_user_id, previous_status, new_status, decision_notes)
        VALUES ('DOCTOR', '${doctor_id}', '${reviewer_user_id}', '${oldStatus}', '${new_status}', '${decision_notes}');
      `);

      return {
        success: true,
        doctor_id,
        old_status: oldStatus,
        new_status
      };
    },
  });

  // 18. record_sample_collection Function
  db.public.registerFunction({
    name: 'record_sample_collection',
    args: [DataType.uuid, DataType.uuid],
    returns: DataType.void,
    implementation: (specimen_id: string, collected_by: string) => {
      const spec = db.public.one(`SELECT lab_order_id FROM lab_specimen WHERE id = '${specimen_id}';`);
      db.public.none(`
        UPDATE lab_specimen
        SET status = 'COLLECTED', collected_at = CURRENT_TIMESTAMP, collected_by_id = '${collected_by}'
        WHERE id = '${specimen_id}';
        UPDATE lab_order
        SET status = 'SAMPLE_COLLECTED', updated_at = CURRENT_TIMESTAMP
        WHERE id = '${spec.lab_order_id}';
      `);
    },
  });

  // 19. upload_lab_report Function
  db.public.registerFunction({
    name: 'upload_lab_report',
    args: [DataType.uuid, DataType.uuid, DataType.uuid, DataType.text],
    returns: DataType.uuid,
    implementation: (order_id: string, file_object_id: string, uploader_id: string, summary: string) => {
      const order = db.public.one(`SELECT * FROM lab_order WHERE id = '${order_id}';`);
      const recordId = crypto.randomUUID();
      const summaryText = (summary && summary.trim().length > 0) ? summary : (order.test_name || 'Lab Report');
      db.public.none(`
        INSERT INTO medical_record (id, patient_id, record_category, clinical_summary, file_object_id)
        VALUES ('${recordId}', '${order.patient_id}', 'LAB_REPORT', '${summaryText}', '${file_object_id}');
        INSERT INTO medical_record_version (medical_record_id, version_number, file_object_id, verification_source, uploaded_by_id, change_summary)
        VALUES ('${recordId}', 1, '${file_object_id}', 'PENDING_VERIFICATION', '${uploader_id}', 'Initial report upload');
        UPDATE lab_order SET status = 'PENDING_SUPERVISOR_APPROVAL', updated_at = CURRENT_TIMESTAMP WHERE id = '${order_id}';
      `);
      return recordId;
    },
  });

  // 20. supervisor_review_report Function
  db.public.registerFunction({
    name: 'supervisor_review_report',
    args: [DataType.uuid, DataType.uuid, DataType.text, DataType.text],
    returns: DataType.void,
    implementation: (order_id: string, supervisor_id: string, decision: string, reason?: string) => {
      if (decision === 'APPROVE') {
        db.public.none(`
          UPDATE lab_order SET status = 'FINALIZED', updated_at = CURRENT_TIMESTAMP WHERE id = '${order_id}';
        `);
      } else {
        db.public.none(`
          UPDATE lab_order SET status = 'REJECTED', updated_at = CURRENT_TIMESTAMP WHERE id = '${order_id}';
        `);
      }
    },
  });

  return db;
}

export function applyMigrations(db: IMemoryDb, migrationsDir: string) {
  const files = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort();

  for (const file of files) {
    const filePath = path.join(migrationsDir, file);
    let sql = fs.readFileSync(filePath, 'utf8');
    executeSqlInPgMem(db, sql);
  }
}

function executeSqlInPgMem(db: IMemoryDb, sql: string) {
  const cleanSql = sql
    .replace(/--.*$/gm, '')
    .trim();

  // Handle DO $$ blocks (enum creation)
  const enumMatches = cleanSql.matchAll(/CREATE\s+TYPE\s+([a-zA-Z_]+)\s+AS\s+ENUM\s*\(([^)]+)\);/gi);
  for (const match of enumMatches) {
    try {
      db.public.none(match[0]);
    } catch (e) {
      // already exists
    }
  }

  // Remove DO $$ ... $$; blocks
  const withoutDoBlocks = cleanSql.replace(/DO\s*\$\$\s*BEGIN[\s\S]*?END\s*\$\$;/gi, '');

  const statements = withoutDoBlocks
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0);

  for (const statement of statements) {
    if (/CREATE\s+(OR\s+REPLACE\s+)?FUNCTION/i.test(statement) || /CREATE\s+TRIGGER/i.test(statement)) {
      continue;
    }
    try {
      db.public.none(statement + ';');
    } catch (err: any) {
      if (!err.message?.includes('already exists') && !err.message?.includes('extension')) {
        // Ignored
      }
    }
  }
}
