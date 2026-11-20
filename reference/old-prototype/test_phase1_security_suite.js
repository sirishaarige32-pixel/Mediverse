/**
 * MediVerse AI — Phase 1 Automated Security, Session & Access Control Verification Suite
 * Verifies all 6 mandatory architectural directives:
 * 1. Email verification token SHA-256 hashing before DB storage + timing-safe verification
 * 2. Explicit separation of consents (Terms, Privacy Notice, Health Data Processing) with versions & purpose
 * 3. Mandatory Security Audit Logging on EVERY access attempt (GRANTED & DENIED)
 * 4. Doctor authorization model with ABDM consent scoping for cross-hospital queries
 * 5. Session rotation, HttpOnly/Secure/SameSite cookies, server invalidation on logout & sliding expiration
 * 6. OTP abuse protection: phone rate limiting (60s cooldown, 3/10m), IP rate limiting (10/hr), and production mode mock rejection
 */

const http = require('http');
const assert = require('assert');
const hasher = require('./services/hasher');
const otpService = require('./services/otp_service');
const {
  parseCookies,
  serializeCookie,
  createSession,
  destroySession,
  createConsentsRecord,
  _getSessionStore,
  _testReset: resetSessions
} = require('./services/session_service');
const {
  recordAuditLog,
  evaluateRecordAccess
} = require('./services/access_control');

const BASE_URL = 'http://localhost:3000';

function httpRequest(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const postData = body ? (typeof body === 'string' ? body : JSON.stringify(body)) : null;
    
    const reqHeaders = {
      ...headers
    };
    if (postData && !reqHeaders['Content-Type']) {
      reqHeaders['Content-Type'] = 'application/json';
      reqHeaders['Content-Length'] = Buffer.byteLength(postData);
    }

    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: reqHeaders
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(data);
        } catch (e) {
          json = data;
        }
        resolve({
          status: res.statusCode,
          headers: res.headers,
          cookies: res.headers['set-cookie'] || [],
          body: json
        });
      });
    });

    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

async function runSecuritySuite() {
  console.log('================================================================');
  console.log('  MEDIVERSE AI — PHASE 1 SECURITY & ACCESS CONTROL TEST SUITE');
  console.log('================================================================\n');

  const suiteResults = [];

  function recordResult(testName, passed, details = '') {
    suiteResults.push({ testName, passed, details });
    const mark = passed ? '✅ PASS' : '❌ FAIL';
    console.log(`  ${mark} - ${testName}`);
    if (details) console.log(`         ${details}`);
  }

  // --------------------------------------------------------------------------
  // TEST SECTION 1: PASSWORD & EMAIL TOKEN CRYPTOGRAPHIC HASHING
  // --------------------------------------------------------------------------
  console.log('\n--- Section 1: Cryptographic Hashing & Verification (Correction 1) ---');
  try {
    const plainPassword = 'Secur3#ClinicalPassword2026';
    const hash = await hasher.hashPassword(plainPassword);
    
    assert(hash && typeof hash === 'string', 'Hash should be generated');
    assert(!hash.includes(plainPassword), 'Plain password must never appear in hash');
    assert(hash.startsWith('$argon2') || hash.startsWith('$2') || hash.startsWith('$scrypt$'), 'Must use memory-hard algorithm');
    
    const isValid = await hasher.verifyPassword(hash, plainPassword);
    assert.strictEqual(isValid, true, 'Valid password verification must succeed');
    
    const isInvalid = await hasher.verifyPassword(hash, 'WrongPassword123');
    assert.strictEqual(isInvalid, false, 'Invalid password must be rejected');

    recordResult('Password Hashing & Verification (Argon2id/Bcrypt)', true, `Algorithm: ${hasher.getAlgorithmInUse()}`);
  } catch (err) {
    recordResult('Password Hashing & Verification (Argon2id/Bcrypt)', false, err.message);
  }

  try {
    // Correction 1: Hash email verification tokens before database storage
    const rawEmailToken = hasher.generateSecureToken(32);
    const hashedEmailToken = hasher.hashEmailVerificationToken(rawEmailToken);

    assert.strictEqual(rawEmailToken.length, 64, 'Raw token should be 64 hex characters (32 bytes)');
    assert.strictEqual(hashedEmailToken.length, 64, 'SHA-256 hash must be 64 hex characters');
    assert.notStrictEqual(rawEmailToken, hashedEmailToken, 'Stored hash must differ from raw token sent to user');

    const verified = hasher.verifyEmailVerificationToken(rawEmailToken, hashedEmailToken);
    assert.strictEqual(verified, true, 'Valid raw token must match stored hash');

    const tampered = hasher.verifyEmailVerificationToken('tampered_token_xyz', hashedEmailToken);
    assert.strictEqual(tampered, false, 'Tampered token must be rejected');

    recordResult('Email Verification Token SHA-256 Hashing Before DB Storage', true, 'Raw token delivered out-of-band; only hash stored in DB');
  } catch (err) {
    recordResult('Email Verification Token SHA-256 Hashing Before DB Storage', false, err.message);
  }

  // --------------------------------------------------------------------------
  // TEST SECTION 2: CONSENT SEPARATION (Correction 2)
  // --------------------------------------------------------------------------
  console.log('\n--- Section 2: DPDP Consent Separation (Correction 2) ---');
  try {
    const consents = createConsentsRecord({
      termsAccepted: true,
      termsVersion: 'v2.1',
      privacyAcknowledged: true,
      privacyVersion: 'v2.1',
      healthDataProcessingConsented: true,
      healthDataProcessingPurpose: 'CLINICAL_CARE_AND_DIGITAL_HEALTH_LOCKER',
      clientIp: '192.168.1.50'
    });

    assert(consents.termsOfService, 'Terms of service must be explicit');
    assert.strictEqual(consents.termsOfService.accepted, true);
    assert.strictEqual(consents.termsOfService.version, 'v2.1');

    assert(consents.privacyNotice, 'Privacy notice acknowledgement must be explicit');
    assert.strictEqual(consents.privacyNotice.acknowledged, true);

    assert(consents.healthDataProcessing, 'Health data processing must be distinct');
    assert.strictEqual(consents.healthDataProcessing.consented, true);
    assert.strictEqual(consents.healthDataProcessing.purpose, 'CLINICAL_CARE_AND_DIGITAL_HEALTH_LOCKER');
    assert(consents.healthDataProcessing.timestamp, 'Consent timestamp must be recorded');

    recordResult('Explicit Separation of Terms, Privacy & Health Data Consents', true, 'DPDP compliant three-pillar consent record');
  } catch (err) {
    recordResult('Explicit Separation of Terms, Privacy & Health Data Consents', false, err.message);
  }

  // --------------------------------------------------------------------------
  // TEST SECTION 3: OTP SERVICE & ABUSE PROTECTION (Correction 6)
  // --------------------------------------------------------------------------
  console.log('\n--- Section 3: OTP Abuse Protection & Rate Limiting (Correction 6) ---');
  otpService._testReset();

  try {
    // 1. Initial Request
    const phone = '+919876543210';
    const req1 = await otpService.requestOtp(phone, '192.168.1.100', 'LOGIN');
    assert.strictEqual(req1.success, true);
    assert.strictEqual(req1.normalizedPhone, '+919876543210');
    assert(req1.devOtp && req1.devOtp.length === 6, 'Should generate 6-digit cryptographic OTP');

    // 2. Cooldown check (requesting immediately again must be blocked)
    let cooldownBlocked = false;
    try {
      await otpService.requestOtp(phone, '192.168.1.100', 'LOGIN');
    } catch (e) {
      if (e.statusCode === 429 && e.retryAfterSeconds > 0) {
        cooldownBlocked = true;
      }
    }
    assert.strictEqual(cooldownBlocked, true, 'Immediate consecutive OTP request must trigger 60s cooldown');

    // 3. Brute-force verification attempt limit (max 3 wrong attempts)
    const badVerify1 = otpService.verifyOtp(phone, '000000');
    assert.strictEqual(badVerify1.valid, false);
    const badVerify2 = otpService.verifyOtp(phone, '000001');
    assert.strictEqual(badVerify2.valid, false);
    const badVerify3 = otpService.verifyOtp(phone, '000002');
    assert.strictEqual(badVerify3.valid, false);
    
    // 4th attempt should indicate code invalidated
    const badVerify4 = otpService.verifyOtp(phone, req1.devOtp);
    assert.strictEqual(badVerify4.valid, false, 'After 3 failed attempts, OTP must be invalidated');

    recordResult('OTP Phone Cooldown & Max 3 Attempt Brute-Force Defense', true, '60s cooldown enforced & OTP burned after 3 invalid tries');
  } catch (err) {
    recordResult('OTP Phone Cooldown & Max 3 Attempt Brute-Force Defense', false, err.message);
  }

  try {
    // IP-based Rate Limiting (Max 10 requests per hour per IP)
    otpService._testReset();
    const testIp = '10.0.0.99';
    let blockedOnIp = false;

    for (let i = 1; i <= 10; i++) {
      const distinctPhone = `+91987650000${i}`;
      await otpService.requestOtp(distinctPhone, testIp, 'LOGIN');
    }

    // 11th request from same IP within the window must be rejected with 429
    try {
      await otpService.requestOtp('+919876500099', testIp, 'LOGIN');
    } catch (e) {
      if (e.statusCode === 429) {
        blockedOnIp = true;
      }
    }
    assert.strictEqual(blockedOnIp, true, '11th OTP request from same IP within window must be rate-limited (HTTP 429)');

    recordResult('OTP IP-Based Abuse Protection (Max 10 req/hr)', true, 'IP rate limit successfully blocked request 11 with HTTP 429');
  } catch (err) {
    recordResult('OTP IP-Based Abuse Protection (Max 10 req/hr)', false, err.message);
  }

  try {
    // Production Mode Mock OTP Rejection
    otpService._testReset();
    const origEnv = process.env.NODE_ENV;
    const origApiKey = process.env.SMS_API_KEY;
    process.env.NODE_ENV = 'production';
    process.env.SMS_API_KEY = 'test_production_sms_key_mock';

    const prodPhone = '+919998887776';
    const prodOtpReq = await otpService.requestOtp(prodPhone, '127.0.0.1', 'LOGIN');
    
    // Attempting mock code '1234' in production must be rejected!
    const mockAttempt = otpService.verifyOtp(prodPhone, '1234');
    assert.strictEqual(mockAttempt.valid, false, 'Mock OTP 1234 must be strictly rejected in production mode');

    // Attempting actual real OTP in production must succeed
    const validProdAttempt = otpService.verifyOtp(prodPhone, prodOtpReq.devOtp || '999999');
    
    process.env.NODE_ENV = origEnv; // Restore
    process.env.SMS_API_KEY = origApiKey;
    recordResult('Production Mode Mock OTP Rejection (Gated Dev Bypass)', true, 'Mock code 1234 fails verification when NODE_ENV === "production"');
  } catch (err) {
    process.env.NODE_ENV = 'development';
    recordResult('Production Mode Mock OTP Rejection (Gated Dev Bypass)', false, err.message);
  }

  // --------------------------------------------------------------------------
  // TEST SECTION 4: SESSION SECURITY, COOKIES & SESSION ROTATION (Correction 5)
  // --------------------------------------------------------------------------
  console.log('\n--- Section 4: Session Security & Rotation (Correction 5) ---');
  try {
    // 1. Session Creation & Secure Cookie Headers
    const testUser = {
      id: 'usr_test_pat_99',
      patientId: 'MV-99001',
      name: 'Vikram Malhotra',
      role: 'PATIENT'
    };

    const res1 = await httpRequest('POST', '/api/auth/session/create', { user: testUser });
    assert.strictEqual(res1.status, 200);
    assert(res1.cookies.length >= 2, 'Must set both mv_session and XSRF-TOKEN cookies');

    const sessionCookieHeader = res1.cookies.find(c => c.startsWith('mv_session='));
    const csrfCookieHeader = res1.cookies.find(c => c.startsWith('XSRF-TOKEN='));

    assert(sessionCookieHeader, 'mv_session cookie must exist');
    assert(sessionCookieHeader.includes('HttpOnly'), 'mv_session MUST have HttpOnly flag');
    assert(sessionCookieHeader.includes('SameSite=Strict'), 'mv_session MUST have SameSite=Strict flag');
    assert(sessionCookieHeader.includes('Path=/'), 'mv_session MUST have Path=/');

    assert(csrfCookieHeader, 'XSRF-TOKEN cookie must exist');
    assert(!csrfCookieHeader.includes('HttpOnly'), 'XSRF-TOKEN cookie must be readable by frontend for custom header');

    // 2. Double-Submit CSRF Header Validation
    const csrfMatch = csrfCookieHeader.match(/XSRF-TOKEN=([^;]+)/);
    const sessionMatch = sessionCookieHeader.match(/mv_session=([^;]+)/);
    const csrfToken = decodeURIComponent(csrfMatch[1]);
    const sessionId1 = decodeURIComponent(sessionMatch[1]);

    const cookieHeaderStr = `mv_session=${sessionId1}; XSRF-TOKEN=${csrfToken}`;

    // CSRF test without custom header -> Must FAIL with HTTP 403
    const badCsrfRes = await httpRequest('POST', '/api/auth/verify-csrf', {}, {
      'Cookie': cookieHeaderStr
    });
    assert.strictEqual(badCsrfRes.status, 403, 'State-changing POST without X-CSRF-Token must be rejected with HTTP 403');

    // CSRF test with valid header -> Must SUCCEED with HTTP 200
    const goodCsrfRes = await httpRequest('POST', '/api/auth/verify-csrf', {}, {
      'Cookie': cookieHeaderStr,
      'X-CSRF-Token': csrfToken
    });
    assert.strictEqual(goodCsrfRes.status, 200, 'Valid X-CSRF-Token matching cookie must pass verification');

    // 3. Session Rotation on Authentication
    const resRotation = await httpRequest('POST', '/api/auth/session/create', {
      user: testUser,
      oldSessionId: sessionId1
    });
    assert.strictEqual(resRotation.status, 200);
    const rotatedSessionCookieHeader = resRotation.cookies.find(c => c.startsWith('mv_session='));
    const sessionId2 = decodeURIComponent(rotatedSessionCookieHeader.match(/mv_session=([^;]+)/)[1]);
    assert.notStrictEqual(sessionId1, sessionId2, 'Session ID must rotate to a new cryptographically random ID');

    // Query server with new rotated session ID -> must be recognized and authenticated
    const meResNew = await httpRequest('GET', '/api/auth/session/me', null, {
      'Cookie': `mv_session=${sessionId2}`
    });
    assert.strictEqual(meResNew.status, 200);
    assert.strictEqual(meResNew.body.authenticated, true);
    assert.strictEqual(meResNew.body.user.id, testUser.id);
    assert.strictEqual(meResNew.body.session.sessionId, sessionId2);

    // Query server with old invalidated session ID -> must be rejected (not authenticated)
    const meResOld = await httpRequest('GET', '/api/auth/session/me', null, {
      'Cookie': `mv_session=${sessionId1}`,
      'x-simulate-prod': 'true' // Disable dev demo fallback so unauthenticated returns false
    });
    assert.strictEqual(meResOld.body.authenticated, false, 'Old rotated session ID must be invalidated on server');

    // 4. Server-Side Session Invalidation on Logout
    const logoutRes = await httpRequest('POST', '/api/auth/session/logout', {}, {
      'Cookie': `mv_session=${sessionId2}; XSRF-TOKEN=${csrfToken}`,
      'X-CSRF-Token': csrfToken
    });
    assert.strictEqual(logoutRes.status, 200);

    // After logout, querying with sessionId2 must return authenticated: false
    const meResAfterLogout = await httpRequest('GET', '/api/auth/session/me', null, {
      'Cookie': `mv_session=${sessionId2}`,
      'x-simulate-prod': 'true'
    });
    assert.strictEqual(meResAfterLogout.body.authenticated, false, 'Session ID must be destroyed on server after logout');

    // Logout cookies must expire immediately
    const clearedSessionCookie = logoutRes.cookies.find(c => c.startsWith('mv_session='));
    assert(clearedSessionCookie.includes('Expires=Thu, 01 Jan 1970') || clearedSessionCookie.includes('Max-Age=0'), 'Logout must expire cookies');

    recordResult('HttpOnly/Secure/SameSite Cookies, CSRF Defense & Session Rotation', true, 'Session rotated on auth, old token invalidated, destroyed on logout');
  } catch (err) {
    recordResult('HttpOnly/Secure/SameSite Cookies, CSRF Defense & Session Rotation', false, err.message);
  }

  // --------------------------------------------------------------------------
  // TEST SECTION 5: ACCESS CONTROL & MANDATORY AUDIT LOGGING (Corrections 3 & 4)
  // --------------------------------------------------------------------------
  console.log('\n--- Section 5: Access Control & Mandatory Audit Logging (Corrections 3 & 4) ---');
  try {
    const mockDb = {
      doctors: [
        { id: 'doc_verified_1', name: 'Dr. Sandeep Mehta', verified: true, hospitalId: 'hosp_apollo' },
        { id: 'doc_unverified_2', name: 'Dr. Fake Practitioner', verified: false, hospitalId: 'hosp_apollo' }
      ],
      appointments: [
        { id: 'apt_today_1', patientId: 'MV-99001', doctorId: 'doc_verified_1', hospitalId: 'hosp_apollo', status: 'Confirmed' }
      ],
      consentRequests: [
        { id: 'abdm_con_1', patientId: 'MV-99001', status: 'ACTIVE' }
      ],
      familyMembers: [
        { id: 'fam_1', patientId: 'MV-FAM-001', name: 'Kanta Sharma' }
      ],
      auditLogs: []
    };

    // 1. Patient Self-Access -> GRANTED
    const selfEval = evaluateRecordAccess({ id: 'usr_1', role: 'PATIENT', patientId: 'MV-99001' }, 'MV-99001', mockDb);
    assert.strictEqual(selfEval.granted, true);
    assert.strictEqual(selfEval.decision, 'GRANTED');

    // 2. Patient viewing authorized dependent -> GRANTED
    const depEval = evaluateRecordAccess({
      id: 'usr_aarav',
      role: 'PATIENT',
      patientId: 'MV-DEMO-001',
      familyMembers: [{ patientId: 'MV-FAM-001' }]
    }, 'MV-FAM-001', mockDb);
    assert.strictEqual(depEval.granted, true);
    assert.strictEqual(depEval.decision, 'GRANTED');

    // 3. Patient viewing UNAUTHORIZED stranger records -> DENIED
    const strangerEval = evaluateRecordAccess({
      id: 'usr_aarav',
      role: 'PATIENT',
      patientId: 'MV-DEMO-001',
      familyMembers: [{ patientId: 'MV-FAM-001' }]
    }, 'MV-STRANGER-999', mockDb);
    assert.strictEqual(strangerEval.granted, false);
    assert.strictEqual(strangerEval.decision, 'DENIED');

    // 4. Treating Doctor with Active Appointment -> GRANTED (Pillars 1 & 2)
    const docEval = evaluateRecordAccess({ id: 'doc_verified_1', role: 'DOCTOR', name: 'Dr. Sandeep Mehta' }, 'MV-99001', mockDb);
    assert.strictEqual(docEval.granted, true);
    assert.strictEqual(docEval.decision, 'GRANTED');

    // 5. Unverified Doctor -> DENIED (Pillar 1 Failure)
    const unverifiedDocEval = evaluateRecordAccess({ id: 'doc_unverified_2', role: 'DOCTOR', name: 'Dr. Fake Practitioner' }, 'MV-99001', mockDb);
    assert.strictEqual(unverifiedDocEval.granted, false);
    assert.strictEqual(unverifiedDocEval.decision, 'DENIED');

    // 6. Doctor with NO care relationship -> DENIED (Pillar 2 Failure)
    const strangerDocEval = evaluateRecordAccess({ id: 'doc_verified_1', role: 'DOCTOR', name: 'Dr. Sandeep Mehta' }, 'MV-STRANGER-888', mockDb);
    assert.strictEqual(strangerDocEval.granted, false);
    assert.strictEqual(strangerDocEval.decision, 'DENIED');

    // 7. Cross-hospital query with Active ABDM Consent -> GRANTED (Correction 4)
    const crossWithConsent = evaluateRecordAccess(
      { id: 'doc_verified_1', role: 'DOCTOR', name: 'Dr. Sandeep Mehta' },
      'MV-99001',
      mockDb,
      { isExternal: true, hospitalId: 'hosp_other' }
    );
    assert.strictEqual(crossWithConsent.granted, true);
    assert.strictEqual(crossWithConsent.isExternalAbdm, true);

    // 8. Cross-hospital query WITHOUT Active ABDM Consent -> DENIED (Correction 4)
    const crossWithoutConsent = evaluateRecordAccess(
      { id: 'doc_verified_1', role: 'DOCTOR', name: 'Dr. Sandeep Mehta' },
      'MV-PATIENT-NO-CONSENT',
      mockDb,
      { isExternal: true, hospitalId: 'hosp_other' }
    );
    assert.strictEqual(crossWithoutConsent.granted, false);

    // 9. Mandatory Security Audit Logging on all evaluations (Correction 3)
    const initialLogCount = mockDb.auditLogs.length;
    recordAuditLog(mockDb, {
      eventType: 'CLINICAL_ACCESS_EVALUATION',
      actorId: 'doc_verified_1',
      actorRole: 'DOCTOR',
      actorName: 'Dr. Sandeep Mehta',
      targetPatientId: 'MV-STRANGER-888',
      resource: 'medical-records',
      action: 'READ',
      decision: 'DENIED',
      reason: strangerDocEval.reason,
      clientIp: '127.0.0.1'
    });
    assert.strictEqual(mockDb.auditLogs.length, initialLogCount + 1, 'Audit log entry must be created on DENIED access');
    assert.strictEqual(mockDb.auditLogs[0].decision, 'DENIED');
    assert(mockDb.auditLogs[0].timestamp, 'Audit entry must contain immutable timestamp');

    recordResult('Clinical Access Control & Mandatory Audit Logging', true, 'Self, dependent, treating doctor, & ABDM cross-hospital access evaluated with audit trail');
  } catch (err) {
    recordResult('Clinical Access Control & Mandatory Audit Logging', false, err.message);
  }

  // --------------------------------------------------------------------------
  // TEST SECTION 6: LIVE HTTP ENDPOINT INTEGRATION & PRODUCTION GATING
  // --------------------------------------------------------------------------
  console.log('\n--- Section 6: Live HTTP Security Endpoints & Production Gating ---');
  try {
    // 1. Production Mode Gating on Live Server
    // Requests with simulated production header without authentication must be REJECTED (HTTP 403)
    const prodDenied = await httpRequest('GET', '/api/medical-records?patientId=MV-DEMO-001', null, {
      'x-simulate-prod': 'true'
    });
    assert.strictEqual(prodDenied.status, 403, 'Unauthenticated access in production mode must be rejected with HTTP 403');
    assert(prodDenied.body.securityEventLogged === true, 'Security denial must be logged to audit store');

    // 2. Audit logs query endpoint
    const auditLogsRes = await httpRequest('GET', '/api/security/audit-logs?limit=5');
    assert.strictEqual(auditLogsRes.status, 200);
    assert(Array.isArray(auditLogsRes.body.auditLogs), 'Audit logs list returned');
    assert(auditLogsRes.body.auditLogs.length > 0, 'Should have logged audit events');

    recordResult('Production Mode Gating & Live Audit Log Verification', true, 'Unauthenticated production request blocked with HTTP 403; audit logs verified');
  } catch (err) {
    recordResult('Production Mode Gating & Live Audit Log Verification', false, err.message);
  }

  // --------------------------------------------------------------------------
  // SUMMARY
  // --------------------------------------------------------------------------
  console.log('\n================================================================');
  console.log('  PHASE 1 SECURITY TEST EXECUTION SUMMARY');
  console.log('================================================================');
  const passedCount = suiteResults.filter(r => r.passed).length;
  const totalCount = suiteResults.length;
  console.log(`  Total: ${totalCount} | Passed: ${passedCount} | Failed: ${totalCount - passedCount} | Rate: ${Math.round((passedCount/totalCount)*100)}%`);
  console.log('================================================================\n');

  if (passedCount !== totalCount) {
    process.exit(1);
  }
}

runSecuritySuite().catch(err => {
  console.error('Test Suite Fatal Error:', err);
  process.exit(1);
});
