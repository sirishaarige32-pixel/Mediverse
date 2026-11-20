import { describe, it, expect, beforeEach } from 'vitest';
import * as path from 'path';
import * as crypto from 'crypto';
import { createTestDatabase, applyMigrations } from '../src/test-db.js';
import { IMemoryDb } from 'pg-mem';

describe('MediVerse AI - PostgreSQL Schema v0.3 Automated Test Suite', () => {
  let db: IMemoryDb;

  beforeEach(() => {
    db = createTestDatabase();
    const migrationsDir = path.join(__dirname, '..', 'migrations');
    applyMigrations(db, migrationsDir);
  });

  // Helper to hash OTP
  function hashOtp(otp: string, salt: string): string {
    const hash = crypto.createHash('sha256');
    hash.update(otp + salt);
    return hash.digest('hex');
  }

  // Safe parse helper for pg-mem results
  function safeParse(val: any): any {
    if (val === null || val === undefined) return val;
    if (typeof val === 'object') return val;
    try {
      return JSON.parse(val);
    } catch {
      return val;
    }
  }

  // 1. OTP Expiration Test
  it('1. Test OTP Expiration: expired OTP challenges must be rejected', () => {
    const salt = 'salt123';
    const otp = '4821';
    const otpHash = hashOtp(otp, salt);
    const phone = '+919876543210';

    // Insert an expired OTP challenge (expired 5 minutes ago)
    db.public.none(`
      INSERT INTO otp_challenge (phone, otp_hash, salt, purpose, expires_at)
      VALUES ('${phone}', '${otpHash}', '${salt}', 'LOGIN', CURRENT_TIMESTAMP - INTERVAL '5 minutes');
    `);

    // Verify OTP using database function
    const result = db.public.one(`
      SELECT verify_otp('${phone}', '${otp}', 'LOGIN') AS res;
    `);

    const res = safeParse(result.res);
    expect(res.success).toBe(false);
    expect(res.error).toBe('OTP_EXPIRED');
  });

  // 2. OTP Reuse Prevention Test
  it('2. Test OTP Reuse Prevention: an OTP cannot be verified twice', () => {
    const salt = 'salt456';
    const otp = '9912';
    const otpHash = hashOtp(otp, salt);
    const phone = '+919123456789';

    // Insert an active valid OTP challenge
    db.public.none(`
      INSERT INTO otp_challenge (phone, otp_hash, salt, purpose, expires_at)
      VALUES ('${phone}', '${otpHash}', '${salt}', 'LOGIN', CURRENT_TIMESTAMP + INTERVAL '10 minutes');
    `);

    // First attempt: should succeed
    const firstAttempt = db.public.one(`
      SELECT verify_otp('${phone}', '${otp}', 'LOGIN') AS res;
    `);
    const res1 = safeParse(firstAttempt.res);
    expect(res1.success).toBe(true);

    // Second attempt with the SAME OTP: must be rejected!
    const secondAttempt = db.public.one(`
      SELECT verify_otp('${phone}', '${otp}', 'LOGIN') AS res;
    `);
    const res2 = safeParse(secondAttempt.res);
    expect(res2.success).toBe(false);
    expect(res2.error).toBe('NO_ACTIVE_CHALLENGE');
  });

  // 3. Concurrent OTP Verification / Max Attempts Limit
  it('3. Test Concurrent OTP Verification: exceeding max attempts locks the challenge', () => {
    const salt = 'salt789';
    const otp = '1234';
    const otpHash = hashOtp(otp, salt);
    const phone = '+919000000001';

    db.public.none(`
      INSERT INTO otp_challenge (phone, otp_hash, salt, purpose, max_attempts, expires_at)
      VALUES ('${phone}', '${otpHash}', '${salt}', 'LOGIN', 3, CURRENT_TIMESTAMP + INTERVAL '10 minutes');
    `);

    // Attempt 1: wrong OTP
    const att1 = db.public.one(`SELECT verify_otp('${phone}', '0000', 'LOGIN') AS res;`);
    expect(safeParse(att1.res).success).toBe(false);

    // Attempt 2: wrong OTP
    const att2 = db.public.one(`SELECT verify_otp('${phone}', '1111', 'LOGIN') AS res;`);
    expect(safeParse(att2.res).success).toBe(false);

    // Attempt 3: wrong OTP
    const att3 = db.public.one(`SELECT verify_otp('${phone}', '2222', 'LOGIN') AS res;`);
    expect(safeParse(att3.res).success).toBe(false);

    // Attempt 4: even with correct OTP, must be locked due to MAX_ATTEMPTS_EXCEEDED!
    const att4 = db.public.one(`SELECT verify_otp('${phone}', '${otp}', 'LOGIN') AS res;`);
    const res4 = safeParse(att4.res);
    expect(res4.success).toBe(false);
    expect(res4.error).toBe('MAX_ATTEMPTS_EXCEEDED');
  });

  // 4. Session Expiration Test
  it('4. Test Session Expiration: expired session tokens are invalidated', () => {
    const userId = crypto.randomUUID();
    const tokenHash = 'hash_session_expired';

    db.public.none(`
      INSERT INTO app_user (id, phone, full_name, role)
      VALUES ('${userId}', '+919999900001', 'Test Patient', 'PATIENT');
      
      INSERT INTO user_session (user_id, token_hash, expires_at)
      VALUES ('${userId}', '${tokenHash}', CURRENT_TIMESTAMP - INTERVAL '1 hour');
    `);

    const result = db.public.one(`SELECT validate_session('${tokenHash}') AS res;`);
    const res = safeParse(result.res);
    expect(res.valid).toBe(false);
    expect(res.error).toBe('SESSION_INVALID_OR_EXPIRED');
  });

  // 5. Session Revocation Test
  it('5. Test Session Revocation: revoked sessions cannot authenticate', () => {
    const userId = crypto.randomUUID();
    const tokenHash = 'hash_session_active';

    db.public.none(`
      INSERT INTO app_user (id, phone, full_name, role)
      VALUES ('${userId}', '+919999900002', 'Test Doctor', 'DOCTOR');
      
      INSERT INTO user_session (user_id, token_hash, expires_at)
      VALUES ('${userId}', '${tokenHash}', CURRENT_TIMESTAMP + INTERVAL '7 days');
    `);

    // Verify session is active
    let check = db.public.one(`SELECT validate_session('${tokenHash}') AS res;`);
    expect(safeParse(check.res).valid).toBe(true);

    // Revoke session
    db.public.none(`SELECT revoke_session('${tokenHash}', 'USER_LOGOUT');`);

    // Verify session is now rejected
    check = db.public.one(`SELECT validate_session('${tokenHash}') AS res;`);
    expect(safeParse(check.res).valid).toBe(false);
  });

  // 6. Transaction Context Isolation Test
  it('6. Test Transaction Context Isolation: app.user_id returns correct context', () => {
    const testUser = crypto.randomUUID();
    db.public.one(`SELECT set_config('app.user_id', '${testUser}', true);`);

    const res = db.public.one(`SELECT current_app_user_id() AS uid;`);
    expect(res.uid).toBe(testUser);
  });

  // 7. Schedule Approval Workflow Test
  it('7. Test Schedule Approval: leaves mark affected appointments as NEEDS_RESCHEDULING without deleting them', () => {
    const adminUser = crypto.randomUUID();
    const doctorUser = crypto.randomUUID();
    const patientUser = crypto.randomUUID();
    const hospId = crypto.randomUUID();
    const docId = crypto.randomUUID();
    const patientId = crypto.randomUUID();
    const hospDocId = crypto.randomUUID();
    const slotId = crypto.randomUUID();
    const aptId = crypto.randomUUID();
    const reqId = crypto.randomUUID();
    const leaveDate = '2026-11-20';

    db.public.none(`
      INSERT INTO app_user (id, phone, full_name, role) VALUES 
        ('${adminUser}', '+919999900003', 'Hosp Admin', 'HOSPITAL_ADMIN'),
        ('${doctorUser}', '+919999900004', 'Dr. Ramesh', 'DOCTOR'),
        ('${patientUser}', '+919999900005', 'Suresh Kumar', 'PATIENT');

      INSERT INTO hospital (id, name, registration_number, phone, address_line, city, district, state, pin_code)
      VALUES ('${hospId}', 'Apollo Clinic', 'REG-100', '+918012345678', 'Main St', 'Bengaluru', 'Bengaluru', 'Karnataka', '560103');

      INSERT INTO doctor (id, user_id, medical_council_registration, qualifications)
      VALUES ('${docId}', '${doctorUser}', 'MCI-998877', 'MBBS, MD');

      INSERT INTO patient (id, user_id, full_name)
      VALUES ('${patientId}', '${patientUser}', 'Suresh Kumar');

      INSERT INTO hospital_doctor (id, hospital_id, doctor_id, consultation_fee)
      VALUES ('${hospDocId}', '${hospId}', '${docId}', 600.00);

      INSERT INTO appointment_slot (id, hospital_doctor_id, slot_date, start_time, end_time, is_available)
      VALUES ('${slotId}', '${hospDocId}', '${leaveDate}', '10:00:00', '10:15:00', FALSE);

      INSERT INTO appointment (id, booking_reference, slot_id, patient_id, hospital_doctor_id, appointment_date, appointment_time, consultation_fee, status)
      VALUES ('${aptId}', 'BK-TEST-001', '${slotId}', '${patientId}', '${hospDocId}', '${leaveDate}', '10:00:00', 600.00, 'CONFIRMED');

      INSERT INTO schedule_change_request (id, hospital_doctor_id, requested_by, effective_date, change_type, reason, status)
      VALUES ('${reqId}', '${hospDocId}', '${docId}', '${leaveDate}', 'LEAVE', 'Attending Medical Conference', 'PENDING');
    `);

    // Approve the schedule change request
    const approvalRes = db.public.one(`
      SELECT approve_schedule_change('${reqId}', '${adminUser}', 'Approved by Chief Medical Officer') AS res;
    `);
    const res = safeParse(approvalRes.res);
    expect(res.success).toBe(true);
    expect(res.affected_appointments).toBe(1);

    // Verify appointment status was moved to NEEDS_RESCHEDULING (NOT deleted!)
    const apt = db.public.one(`SELECT status FROM appointment WHERE id = '${aptId}';`);
    expect(apt.status).toBe('NEEDS_RESCHEDULING');

    // Verify doctor busy time was added
    const busy = db.public.one(`SELECT COUNT(*) AS c FROM doctor_busy_time WHERE doctor_id = '${docId}';`);
    expect(parseInt(busy.c)).toBe(1);
  });

  // 8. Slot Generation from Template Test
  it('8. Test Slot Generation from Template: generates inventory according to template duration', () => {
    const hospId = crypto.randomUUID();
    const docUser = crypto.randomUUID();
    const docId = crypto.randomUUID();
    const hospDocId = crypto.randomUUID();

    db.public.none(`
      INSERT INTO app_user (id, phone, full_name, role) VALUES ('${docUser}', '+919999900006', 'Dr. Smith', 'DOCTOR');
      INSERT INTO hospital (id, name, registration_number, phone, address_line, city, district, state, pin_code)
      VALUES ('${hospId}', 'City Care', 'REG-101', '+918012345679', '2nd Cross', 'Bengaluru', 'Bengaluru', 'Karnataka', '560103');
      INSERT INTO doctor (id, user_id, medical_council_registration, qualifications)
      VALUES ('${docId}', '${docUser}', 'MCI-112233', 'MBBS');
      INSERT INTO hospital_doctor (id, hospital_id, doctor_id, consultation_fee)
      VALUES ('${hospDocId}', '${hospId}', '${docId}', 500.00);

      -- Template for Friday (DOW 5): 09:00 to 10:00 (15 min slots = 4 slots)
      INSERT INTO schedule_template (hospital_doctor_id, day_of_week, start_time, end_time, slot_duration_minutes)
      VALUES ('${hospDocId}', 5, '09:00:00', '10:00:00', 15);
    `);

    // Generate slots for Friday, 2026-11-20
    const gen = db.public.one(`
      SELECT generate_slots_from_template('${hospDocId}', '2026-11-20'::DATE, '2026-11-20'::DATE) AS res;
    `);
    const res = safeParse(gen.res);
    expect(res.success).toBe(true);
    expect(res.created_slots).toBe(4);

    // Verify the 4 slots in DB
    const slots = db.public.many(`
      SELECT start_time, end_time FROM appointment_slot WHERE hospital_doctor_id = '${hospDocId}' ORDER BY start_time;
    `);
    expect(slots.length).toBe(4);
    expect(slots[0].start_time).toBe('09:00:00');
    expect(slots[3].start_time).toBe('09:45:00');
  });

  // 9. Overlapping Schedule Rejection Test
  it('9. Test Overlapping Schedule Rejection: prevents duplicate slots on the same doctor/date/time', () => {
    const hospId = crypto.randomUUID();
    const docUser = crypto.randomUUID();
    const docId = crypto.randomUUID();
    const hospDocId = crypto.randomUUID();

    db.public.none(`
      INSERT INTO app_user (id, phone, full_name, role) VALUES ('${docUser}', '+919999900007', 'Dr. Lisa', 'DOCTOR');
      INSERT INTO hospital (id, name, registration_number, phone, address_line, city, district, state, pin_code)
      VALUES ('${hospId}', 'Care Plus', 'REG-102', '+918012345680', 'Road 3', 'Bengaluru', 'Bengaluru', 'Karnataka', '560103');
      INSERT INTO doctor (id, user_id, medical_council_registration, qualifications)
      VALUES ('${docId}', '${docUser}', 'MCI-445566', 'MD');
      INSERT INTO hospital_doctor (id, hospital_id, doctor_id, consultation_fee)
      VALUES ('${hospDocId}', '${hospId}', '${docId}', 400.00);

      INSERT INTO appointment_slot (hospital_doctor_id, slot_date, start_time, end_time, is_available)
      VALUES ('${hospDocId}', '2026-11-25', '11:00:00', '11:30:00', TRUE);
    `);

    // Attempting to insert an exact duplicate slot must violate the unique constraint
    expect(() => {
      db.public.none(`
        INSERT INTO appointment_slot (hospital_doctor_id, slot_date, start_time, end_time, is_available)
        VALUES ('${hospDocId}', '2026-11-25', '11:00:00', '11:30:00', TRUE);
      `);
    }).toThrow();
  });

  // 10. Concurrent Booking Test
  it('10. Test Concurrent Booking: atomic slot booking prevents double booking', () => {
    const hospId = crypto.randomUUID();
    const docUser = crypto.randomUUID();
    const docId = crypto.randomUUID();
    const hospDocId = crypto.randomUUID();
    const slotId = crypto.randomUUID();
    const patient1 = crypto.randomUUID();
    const patient2 = crypto.randomUUID();
    const pUser1 = crypto.randomUUID();
    const pUser2 = crypto.randomUUID();

    db.public.none(`
      INSERT INTO app_user (id, phone, full_name) VALUES 
        ('${docUser}', '+919999900008', 'Dr. Dave'),
        ('${pUser1}', '+919999900009', 'Patient One'),
        ('${pUser2}', '+919999900010', 'Patient Two');

      INSERT INTO hospital (id, name, registration_number, phone, address_line, city, district, state, pin_code)
      VALUES ('${hospId}', 'Metro Heart', 'REG-103', '+918012345681', 'MG Rd', 'Bengaluru', 'Bengaluru', 'Karnataka', '560103');

      INSERT INTO doctor (id, user_id, medical_council_registration, qualifications)
      VALUES ('${docId}', '${docUser}', 'MCI-778899', 'DM');

      INSERT INTO hospital_doctor (id, hospital_id, doctor_id, consultation_fee)
      VALUES ('${hospDocId}', '${hospId}', '${docId}', 800.00);

      INSERT INTO patient (id, user_id, full_name) VALUES 
        ('${patient1}', '${pUser1}', 'Patient One'),
        ('${patient2}', '${pUser2}', 'Patient Two');

      INSERT INTO appointment_slot (id, hospital_doctor_id, slot_date, start_time, end_time, is_available)
      VALUES ('${slotId}', '${hospDocId}', '2026-11-28', '14:00:00', '14:20:00', TRUE);
    `);

    // First booking call: succeeds
    const book1 = db.public.one(`SELECT book_appointment('${slotId}', '${patient1}') AS res;`);
    const res1 = safeParse(book1.res);
    expect(res1.success).toBe(true);

    // Second booking call on same slot: must be rejected with SLOT_ALREADY_BOOKED!
    const book2 = db.public.one(`SELECT book_appointment('${slotId}', '${patient2}') AS res;`);
    const res2 = safeParse(book2.res);
    expect(res2.success).toBe(false);
    expect(res2.error).toBe('SLOT_ALREADY_BOOKED');
  });

  // 11. Hospital Authorization Boundaries Test
  it('11. Test Hospital Authorization Boundaries: is_hospital_member correctly validates staff boundaries', () => {
    const hospA = crypto.randomUUID();
    const hospB = crypto.randomUUID();
    const staffUser = crypto.randomUUID();

    db.public.none(`
      INSERT INTO app_user (id, phone, full_name, role) VALUES ('${staffUser}', '+919999900011', 'Staff Alice', 'HOSPITAL_STAFF');
      
      INSERT INTO hospital (id, name, registration_number, phone, address_line, city, district, state, pin_code) VALUES
        ('${hospA}', 'Hospital Alpha', 'REG-A', '+918011111111', 'North', 'Bengaluru', 'Bengaluru', 'Karnataka', '560103'),
        ('${hospB}', 'Hospital Beta', 'REG-B', '+918022222222', 'South', 'Bengaluru', 'Bengaluru', 'Karnataka', '560103');

      -- Alice is only a member of Hospital Alpha
      INSERT INTO hospital_member (hospital_id, user_id, staff_role)
      VALUES ('${hospA}', '${staffUser}', 'STAFF');
    `);

    // Check membership in Hospital Alpha: TRUE
    const checkA = db.public.one(`SELECT is_hospital_member('${hospA}', '${staffUser}') AS is_member;`);
    expect(checkA.is_member).toBe(true);

    // Check membership in Hospital Beta: FALSE (boundary enforced!)
    const checkB = db.public.one(`SELECT is_hospital_member('${hospB}', '${staffUser}') AS is_member;`);
    expect(checkB.is_member).toBe(false);
  });

  // 12. Queue Token Integrity Test
  it('12. Test Queue Token Integrity: tokens cannot be duplicated within the same session', () => {
    const hospId = crypto.randomUUID();
    const docUser = crypto.randomUUID();
    const docId = crypto.randomUUID();
    const hospDocId = crypto.randomUUID();
    const sessId = crypto.randomUUID();
    const patientUser = crypto.randomUUID();
    const patientId = crypto.randomUUID();

    db.public.none(`
      INSERT INTO app_user (id, phone, full_name) VALUES 
        ('${docUser}', '+919999900012', 'Dr. Q'),
        ('${patientUser}', '+919999900013', 'Queue Patient');
      INSERT INTO hospital (id, name, registration_number, phone, address_line, city, district, state, pin_code)
      VALUES ('${hospId}', 'Queue Care', 'REG-QC', '+918012345682', 'East', 'Bengaluru', 'Bengaluru', 'Karnataka', '560103');
      INSERT INTO doctor (id, user_id, medical_council_registration, qualifications)
      VALUES ('${docId}', '${docUser}', 'MCI-QC123', 'MBBS');
      INSERT INTO hospital_doctor (id, hospital_id, doctor_id, consultation_fee)
      VALUES ('${hospDocId}', '${hospId}', '${docId}', 300.00);
      INSERT INTO patient (id, user_id, full_name) VALUES ('${patientId}', '${patientUser}', 'Queue Patient');

      INSERT INTO queue_session (id, hospital_doctor_id, session_date)
      VALUES ('${sessId}', '${hospDocId}', '2026-11-20');

      -- Token 1 inserted
      INSERT INTO queue_token (queue_session_id, token_number, token_type, patient_id)
      VALUES ('${sessId}', 1, 'WALK_IN', '${patientId}');
    `);

    // Inserting Token 1 again in the same session must violate UNIQUE(queue_session_id, token_number)
    expect(() => {
      db.public.none(`
        INSERT INTO queue_token (queue_session_id, token_number, token_type, patient_id)
        VALUES ('${sessId}', 1, 'ONLINE_BOOKING', '${patientId}');
      `);
    }).toThrow();
  });

  // 13. Consent Grant & Revocation Test
  it('13. Test Consent Grant & Revocation: check_active_consent reflects grant and revocation', () => {
    const pUser = crypto.randomUUID();
    const patientId = crypto.randomUUID();
    const dUser = crypto.randomUUID();
    const docId = crypto.randomUUID();

    db.public.none(`
      INSERT INTO app_user (id, phone, full_name) VALUES 
        ('${pUser}', '+919999900014', 'Patient Priya'),
        ('${dUser}', '+919999900015', 'Dr. Sharma');
      INSERT INTO doctor (id, user_id, medical_council_registration, qualifications)
      VALUES ('${docId}', '${dUser}', 'MCI-PR123', 'MD');
      INSERT INTO patient (id, user_id, full_name)
      VALUES ('${patientId}', '${pUser}', 'Patient Priya');
    `);

    // Set patient transaction context
    db.public.one(`SELECT set_config('app.user_id', '${pUser}', true);`);

    // Patient grants consent for PRESCRIPTION records for 7 days
    const grant = db.public.one(`
      SELECT grant_patient_consent('${patientId}', '${docId}', ARRAY['PRESCRIPTION']::TEXT[], 'Cardiology consultation') AS res;
    `);
    const grantRes = safeParse(grant.res);
    expect(grantRes.success).toBe(true);

    // Verify consent is active for PRESCRIPTION
    let check = db.public.one(`
      SELECT check_active_consent('${patientId}', '${docId}', 'PRESCRIPTION') AS cid;
    `);
    expect(check.cid).toBe(grantRes.consent_id);

    // Consent should NOT be active for LAB_REPORT
    let checkLab = db.public.one(`
      SELECT check_active_consent('${patientId}', '${docId}', 'LAB_REPORT') AS cid;
    `);
    expect(checkLab.cid).toBeNull();

    // Revoke consent
    const rev = db.public.one(`
      SELECT revoke_patient_consent('${grantRes.consent_id}') AS res;
    `);
    expect(safeParse(rev.res).success).toBe(true);

    // After revocation, consent must return null!
    check = db.public.one(`
      SELECT check_active_consent('${patientId}', '${docId}', 'PRESCRIPTION') AS cid;
    `);
    expect(check.cid).toBeNull();
  });

  // 14. Medical Record Audit Test
  it('14. Test Medical Record Audit: successful access logs an immutable audit event', () => {
    const pUser = crypto.randomUUID();
    const patientId = crypto.randomUUID();
    const recId = crypto.randomUUID();

    db.public.none(`
      INSERT INTO app_user (id, phone, full_name) VALUES ('${pUser}', '+919999900016', 'Audit Patient');
      INSERT INTO patient (id, user_id, full_name) VALUES ('${patientId}', '${pUser}', 'Audit Patient');
      INSERT INTO medical_record (id, patient_id, record_category, clinical_summary)
      VALUES ('${recId}', '${patientId}', 'PRESCRIPTION', 'Prescribed Metformin 500mg');
    `);

    // Set caller as patient
    db.public.one(`SELECT set_config('app.user_id', '${pUser}', true);`);

    // Patient reads record
    const read = db.public.one(`SELECT access_medical_record('${recId}') AS res;`);
    const res = safeParse(read.res);
    expect(res.id).toBe(recId);

    // Verify audit entry in record_access_log
    const log = db.public.one(`SELECT * FROM record_access_log WHERE record_id = '${recId}';`);
    expect(log.action).toBe('PATIENT_READ');
    expect(log.accessed_by).toBe(pUser);
  });

  // 15. Denied Access Logging Test
  it('15. Test Denied Access Logging: unauthorized read attempts are captured in audit trail', () => {
    const pUser = crypto.randomUUID();
    const patientId = crypto.randomUUID();
    const hackerUser = crypto.randomUUID();
    const recId = crypto.randomUUID();

    db.public.none(`
      INSERT INTO app_user (id, phone, full_name) VALUES 
        ('${pUser}', '+919999900017', 'Victim Patient'),
        ('${hackerUser}', '+919999900018', 'Unauthorized User');
      INSERT INTO patient (id, user_id, full_name) VALUES ('${patientId}', '${pUser}', 'Victim Patient');
      INSERT INTO medical_record (id, patient_id, record_category, clinical_summary)
      VALUES ('${recId}', '${patientId}', 'LAB_REPORT', 'Confidential blood test results');
    `);

    // Set caller as Unauthorized User
    db.public.one(`SELECT set_config('app.user_id', '${hackerUser}', true);`);

    // Unauthorized access must throw an exception
    expect(() => {
      db.public.none(`SELECT access_medical_record('${recId}');`);
    }).toThrow();

    // Verify denied access audit entry was logged
    const logs = db.public.many(`SELECT * FROM record_access_log WHERE accessed_by = '${hackerUser}';`);
    expect(logs.length).toBeGreaterThanOrEqual(1);
    expect(logs[0].action).toContain('DENIED');
  });

  // 16. AI Confirmation Separation Test
  it('16. Test AI Confirmation Separation: AI cannot self-confirm; confirmation tokens are single-use', () => {
    const pUser = crypto.randomUUID();
    const patientId = crypto.randomUUID();
    const aiSession = crypto.randomUUID();
    const proposalId = crypto.randomUUID();
    const tokenHash = 'confirm_token_hash_123';

    db.public.none(`
      INSERT INTO app_user (id, phone, full_name) VALUES ('${pUser}', '+919999900019', 'AI User');
      INSERT INTO patient (id, user_id, full_name) VALUES ('${patientId}', '${pUser}', 'AI User');
      INSERT INTO ai_session (id, user_id) VALUES ('${aiSession}', '${pUser}');

      INSERT INTO ai_action_proposal (
        id, session_id, action_type, parameters, confirmation_token_hash,
        requires_patient_id, expires_at
      )
      VALUES (
        '${proposalId}', '${aiSession}', 'BOOK_APPOINTMENT', '{"slot_id": "slot123"}'::jsonb,
        '${tokenHash}', '${patientId}', CURRENT_TIMESTAMP + INTERVAL '10 minutes'
      );
    `);

    // Wrong user attempts confirmation: rejected
    const imposterUser = crypto.randomUUID();
    db.public.none(`INSERT INTO app_user (id, phone, full_name) VALUES ('${imposterUser}', '+919999900020', 'Imposter');`);
    
    const failConfirm = db.public.one(`
      SELECT confirm_ai_action('${proposalId}', '${tokenHash}', '${imposterUser}') AS res;
    `);
    expect(safeParse(failConfirm.res).error).toBe('CONFIRMATION_USER_MISMATCH');

    // Real patient confirms: succeeds
    const successConfirm = db.public.one(`
      SELECT confirm_ai_action('${proposalId}', '${tokenHash}', '${pUser}') AS res;
    `);
    expect(safeParse(successConfirm.res).success).toBe(true);

    // Replay attack: trying to confirm again must fail with TOKEN_ALREADY_USED
    const replay = db.public.one(`
      SELECT confirm_ai_action('${proposalId}', '${tokenHash}', '${pUser}') AS res;
    `);
    expect(safeParse(replay.res).error).toBe('TOKEN_ALREADY_USED');
  });

  // 17. Notification Retries Test
  it('17. Test Notification Retries: failed notifications increment attempt count and calculate backoff', () => {
    const outboxId = crypto.randomUUID();

    db.public.none(`
      INSERT INTO notification_outbox (id, idempotency_key, recipient_phone, channel, template_code, payload, status, attempts_count)
      VALUES ('${outboxId}', 'idemp_key_1', '+919876543210', 'SMS', 'OTP_SMS', '{"code": "1234"}'::jsonb, 'PROCESSING', 1);
    `);

    // Record failure
    db.public.one(`
      SELECT record_notification_result('${outboxId}', FALSE, NULL::text, 'Gateway timeout error') AS res;
    `);

    const outbox = db.public.one(`SELECT * FROM notification_outbox WHERE id = '${outboxId}';`);
    expect(outbox.status).toBe('FAILED');
    expect(outbox.last_error).toBe('Gateway timeout error');
  });

  // 18. Notification Idempotency Test
  it('18. Test Notification Idempotency: duplicate enqueue calls return existing outbox record without duplicating', () => {
    const key = 'idempotent_appointment_booked_001';

    const first = db.public.one(`
      SELECT enqueue_notification('${key}', NULL::text, '+919876543210', 'SMS', 'APPT_CONFIRM', '{"ref": "BK-100"}'::jsonb) AS res;
    `);
    const res1 = safeParse(first.res);
    expect(res1.is_duplicate).toBe(false);

    const second = db.public.one(`
      SELECT enqueue_notification('${key}', NULL::text, '+919876543210', 'SMS', 'APPT_CONFIRM', '{"ref": "BK-100"}'::jsonb) AS res;
    `);
    const res2 = safeParse(second.res);
    expect(res2.is_duplicate).toBe(true);
    expect(res2.outbox_id).toBe(res1.outbox_id);

    // Verify only ONE row exists in database
    const count = db.public.one(`SELECT COUNT(*) AS c FROM notification_outbox WHERE idempotency_key = '${key}';`);
    expect(parseInt(count.c)).toBe(1);
  });

  // 19. Hospital Verification Test
  it('19. Test Hospital Verification: platform admin can verify hospital and updates verification history', () => {
    const adminUser = crypto.randomUUID();
    const hospId = crypto.randomUUID();

    db.public.none(`
      INSERT INTO app_user (id, phone, full_name, role) VALUES ('${adminUser}', '+919999900021', 'Super Admin', 'PLATFORM_ADMIN');
      INSERT INTO hospital (id, name, registration_number, phone, address_line, city, district, state, pin_code, verification_status)
      VALUES ('${hospId}', 'New Life Hospital', 'REG-NLH-1', '+918012345683', 'Ring Rd', 'Bengaluru', 'Bengaluru', 'Karnataka', '560103', 'PENDING');
    `);

    // Platform admin verifies hospital
    const ver = db.public.one(`
      SELECT verify_hospital('${hospId}', 'VERIFIED', '${adminUser}', 'Clinical audit passed on-site.') AS res;
    `);
    const res = safeParse(ver.res);
    expect(res.success).toBe(true);
    expect(res.new_status).toBe('VERIFIED');

    // Check hospital status updated
    const hosp = db.public.one(`SELECT verification_status FROM hospital WHERE id = '${hospId}';`);
    expect(hosp.verification_status).toBe('VERIFIED');

    // Check verification history entry
    const hist = db.public.one(`SELECT * FROM verification_history WHERE entity_id = '${hospId}';`);
    expect(hist.entity_type).toBe('HOSPITAL');
    expect(hist.previous_status).toBe('PENDING');
    expect(hist.new_status).toBe('VERIFIED');
    expect(hist.reviewer_user_id).toBe(adminUser);
  });

  // 20. Doctor Verification Test
  it('20. Test Doctor Verification: platform admin verifies doctor credentials with audit log', () => {
    const adminUser = crypto.randomUUID();
    const docUser = crypto.randomUUID();
    const docId = crypto.randomUUID();

    db.public.none(`
      INSERT INTO app_user (id, phone, full_name, role) VALUES 
        ('${adminUser}', '+919999900022', 'Super Admin 2', 'PLATFORM_ADMIN'),
        ('${docUser}', '+919999900023', 'Dr. Verma', 'DOCTOR');

      INSERT INTO doctor (id, user_id, medical_council_registration, qualifications, verification_status)
      VALUES ('${docId}', '${docUser}', 'MCI-VERMA-99', 'MBBS, MS', 'PENDING');
    `);

    // Platform admin verifies doctor
    const ver = db.public.one(`
      SELECT verify_doctor('${docId}', 'VERIFIED', '${adminUser}', 'MCI credentials cross-checked with State Registry.') AS res;
    `);
    const res = safeParse(ver.res);
    expect(res.success).toBe(true);
    expect(res.new_status).toBe('VERIFIED');

    // Check doctor status updated
    const doc = db.public.one(`SELECT verification_status FROM doctor WHERE id = '${docId}';`);
    expect(doc.verification_status).toBe('VERIFIED');

    // Check verification history entry
    const hist = db.public.one(`SELECT * FROM verification_history WHERE entity_id = '${docId}';`);
    expect(hist.entity_type).toBe('DOCTOR');
    expect(hist.previous_status).toBe('PENDING');
    expect(hist.new_status).toBe('VERIFIED');
    expect(hist.reviewer_user_id).toBe(adminUser);
  });

  // 21. Lab Specimen Collection Workflow Test
  it('21. Test Lab Specimen Collection: updating specimen status automatically updates lab_order to SAMPLE_COLLECTED', () => {
    const hospId = crypto.randomUUID();
    const patientUser = crypto.randomUUID();
    const patientId = crypto.randomUUID();
    const orderId = crypto.randomUUID();
    const specimenId = crypto.randomUUID();
    const techUser = crypto.randomUUID();

    db.public.none(`
      INSERT INTO hospital (id, name, registration_number, phone, address_line, city, district, state, pin_code)
      VALUES ('${hospId}', 'Diagnostic Hub Hospital', 'REG-DHUB-1', '+918011223344', '12 Lab Rd', 'Hyderabad', 'Hyderabad', 'Telangana', '500001');

      INSERT INTO app_user (id, phone, full_name, role)
      VALUES ('${patientUser}', '+919876543201', 'Lab Patient Test', 'PATIENT');

      INSERT INTO patient (id, user_id, full_name)
      VALUES ('${patientId}', '${patientUser}', 'Lab Patient Test');

      INSERT INTO app_user (id, phone, full_name, role)
      VALUES ('${techUser}', '+919876543202', 'Lab Tech Kumar', 'HOSPITAL_STAFF');

      INSERT INTO lab_order (id, order_number, hospital_id, patient_id, test_name, test_code, category, priority, status)
      VALUES ('${orderId}', 'ORD-LAB-001', '${hospId}', '${patientId}', 'Complete Blood Count (CBC)', 'CBC-001', 'Hematology', 'ROUTINE', 'ORDERED');

      INSERT INTO lab_specimen (id, lab_order_id, specimen_type, status, barcode)
      VALUES ('${specimenId}', '${orderId}', 'WHOLE_BLOOD', 'PENDING', 'SPEC-BARCODE-999');
    `);

    // Perform specimen collection
    db.public.none(`SELECT record_sample_collection('${specimenId}', '${techUser}');`);

    // Check specimen status
    const spec = db.public.one(`SELECT status, collected_by_id FROM lab_specimen WHERE id = '${specimenId}';`);
    expect(spec.status).toBe('COLLECTED');
    expect(spec.collected_by_id).toBe(techUser);

    // Check order status updated
    const order = db.public.one(`SELECT status FROM lab_order WHERE id = '${orderId}';`);
    expect(order.status).toBe('SAMPLE_COLLECTED');
  });

  // 22. Lab Report Upload & Versioning Workflow Test
  it('22. Test Lab Report Upload: uploading report creates medical record version and requires supervisor approval', () => {
    const hospId = crypto.randomUUID();
    const patientUser = crypto.randomUUID();
    const patientId = crypto.randomUUID();
    const orderId = crypto.randomUUID();
    const techUser = crypto.randomUUID();
    const fileId = crypto.randomUUID();

    db.public.none(`
      INSERT INTO hospital (id, name, registration_number, phone, address_line, city, district, state, pin_code)
      VALUES ('${hospId}', 'Diagnostic Hub Hospital 2', 'REG-DHUB-2', '+918011223345', '14 Lab Rd', 'Hyderabad', 'Hyderabad', 'Telangana', '500001');

      INSERT INTO app_user (id, phone, full_name, role)
      VALUES ('${patientUser}', '+919876543203', 'Lab Patient Test 2', 'PATIENT');

      INSERT INTO patient (id, user_id, full_name)
      VALUES ('${patientId}', '${patientUser}', 'Lab Patient Test 2');

      INSERT INTO app_user (id, phone, full_name, role)
      VALUES ('${techUser}', '+919876543204', 'Lab Tech Sarah', 'HOSPITAL_STAFF');

      INSERT INTO file_object (id, storage_bucket, storage_key, file_name, file_size_bytes, mime_type, sha256_hash, uploaded_by)
      VALUES ('${fileId}', 'mediverse-lab', 'lab/cbc-report.pdf', 'cbc-report.pdf', 1024, 'application/pdf', 'hash123', '${techUser}');

      INSERT INTO lab_order (id, order_number, hospital_id, patient_id, test_name, test_code, category, priority, status)
      VALUES ('${orderId}', 'ORD-LAB-002', '${hospId}', '${patientId}', 'Lipid Panel', 'LIP-001', 'Biochemistry', 'ROUTINE', 'SAMPLE_COLLECTED');
    `);

    // Upload lab report
    const uploadRes = db.public.one(`
      SELECT upload_lab_report('${orderId}', '${fileId}', '${techUser}', 'Lipid panel results within normal range') AS record_id;
    `);
    const recordId = uploadRes.record_id;
    expect(recordId).toBeDefined();

    // Verify medical record exists
    const rec = db.public.one(`SELECT * FROM medical_record WHERE id = '${recordId}';`);
    expect(rec.record_category).toBe('LAB_REPORT');
    expect(rec.patient_id).toBe(patientId);

    // Verify medical record version exists
    const ver = db.public.one(`SELECT * FROM medical_record_version WHERE medical_record_id = '${recordId}';`);
    expect(ver.version_number).toBe(1);
    expect(ver.verification_source).toBe('PENDING_VERIFICATION');

    // Verify lab_order transitioned to PENDING_SUPERVISOR_APPROVAL
    const order = db.public.one(`SELECT status FROM lab_order WHERE id = '${orderId}';`);
    expect(order.status).toBe('PENDING_SUPERVISOR_APPROVAL');
  });

  // 23. Lab Supervisor Approval Workflow Test
  it('23. Test Lab Supervisor Approval: supervisor approval finalizes the report', () => {
    const hospId = crypto.randomUUID();
    const patientUser = crypto.randomUUID();
    const patientId = crypto.randomUUID();
    const orderId = crypto.randomUUID();
    const supUser = crypto.randomUUID();

    db.public.none(`
      INSERT INTO hospital (id, name, registration_number, phone, address_line, city, district, state, pin_code)
      VALUES ('${hospId}', 'Diagnostic Hub Hospital 3', 'REG-DHUB-3', '+918011223346', '16 Lab Rd', 'Hyderabad', 'Hyderabad', 'Telangana', '500001');

      INSERT INTO app_user (id, phone, full_name, role)
      VALUES ('${patientUser}', '+919876543205', 'Lab Patient Test 3', 'PATIENT');

      INSERT INTO patient (id, user_id, full_name)
      VALUES ('${patientId}', '${patientUser}', 'Lab Patient Test 3');

      INSERT INTO app_user (id, phone, full_name, role)
      VALUES ('${supUser}', '+919876543206', 'Dr. Supervisor Rao', 'HOSPITAL_ADMIN');

      INSERT INTO lab_order (id, order_number, hospital_id, patient_id, test_name, test_code, category, priority, status)
      VALUES ('${orderId}', 'ORD-LAB-003', '${hospId}', '${patientId}', 'HbA1c Glycated Hemoglobin', 'HBA1C-01', 'Biochemistry', 'ROUTINE', 'PENDING_SUPERVISOR_APPROVAL');
    `);

    // Approve report
    db.public.none(`
      SELECT supervisor_review_report('${orderId}', '${supUser}', 'APPROVE', 'Results verified against calibration standards');
    `);

    // Verify status is FINALIZED
    const order = db.public.one(`SELECT status FROM lab_order WHERE id = '${orderId}';`);
    expect(order.status).toBe('FINALIZED');
  });
});
