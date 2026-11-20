/**
 * MediVerse AI — Phase 2 Registration & Login Test Suite
 * Tests: POST /api/auth/register, POST /api/auth/login, HTML structure, and existing suite regression.
 */

const http = require('http');
const fs   = require('fs');
const path = require('path');

const BASE = 'http://localhost:3000';
let passed = 0;
let failed = 0;
const results = [];

// ---- Helpers ----------------------------------------------------------------

function request(method, urlPath, body, cookieHeader) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const opts = {
      method,
      hostname: 'localhost',
      port: 3000,
      path: urlPath,
      headers: {
        'Content-Type': 'application/json',
        'x-mediverse-test': 'true',
        ...(cookieHeader ? { Cookie: cookieHeader } : {}),
        ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {})
      }
    };
    const req = http.request(opts, res => {
      let raw = '';
      res.on('data', c => raw += c);
      res.on('end', () => {
        try {
          const json = JSON.parse(raw);
          resolve({ status: res.statusCode, body: json, headers: res.headers });
        } catch {
          resolve({ status: res.statusCode, body: raw, headers: res.headers });
        }
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

function assert(label, condition, detail = '') {
  if (condition) {
    passed++;
    results.push({ label, pass: true });
    console.log(`  ✅ ${label}`);
  } else {
    failed++;
    results.push({ label, pass: false, detail });
    console.log(`  ❌ ${label}${detail ? ' — ' + detail : ''}`);
  }
}

function unique() {
  const ts = Date.now();
  return {
    email: `test_${ts}@mediverse.test`,
    phone: `9${ts.toString().slice(-9)}`,
    name:  `Test User ${ts}`
  };
}

// ---- Valid registration payload ----------------------------------------------

function validPayload(overrides = {}) {
  const u = unique();
  return {
    fullName:            overrides.fullName            ?? u.name,
    email:               overrides.email               ?? u.email,
    phone:               overrides.phone               ?? `+91${u.phone}`,
    dateOfBirth:         overrides.dateOfBirth         ?? '1990-05-15',
    gender:              overrides.gender              ?? 'Male',
    password:            overrides.password            ?? 'SecurePass1!',
    confirmPassword:     overrides.confirmPassword     ?? 'SecurePass1!',
    termsAccepted:       overrides.termsAccepted       ?? true,
    privacyAccepted:     overrides.privacyAccepted     ?? true,
    healthDataConsented: overrides.healthDataConsented ?? true,
    ...( overrides.__clean ? {} : {} )
  };
}

// =============================================================================
// TESTS
// =============================================================================

async function runTests() {
  console.log('\n=== MediVerse AI — Registration & Login Test Suite ===\n');

  // ── 1. Happy path: successful registration ──────────────────────────────────
  console.log('1. Successful registration');
  {
    const payload = validPayload();
    const res = await request('POST', '/api/auth/register', payload);
    assert('Status 201 on valid registration',       res.status === 201,           `Got ${res.status}: ${JSON.stringify(res.body)}`);
    assert('success: true',                           res.body?.success === true);
    assert('Returns patientId (MV-XXXXX format)',     /^MV-\d{5}$/.test(res.body?.user?.patientId), `Got: ${res.body?.user?.patientId}`);
    assert('Returns user name',                       res.body?.user?.name === payload.fullName.trim());
    assert('Returns user email (lowercased)',          res.body?.user?.email === payload.email.toLowerCase().trim());
    assert('No passwordHash in response',             !JSON.stringify(res.body).includes('passwordHash'));
    assert('Session cookie set (mv_session)',          (res.headers['set-cookie'] || []).some(c => c.includes('mv_session')));
    assert('csrfToken returned',                      typeof res.body?.csrfToken === 'string' && res.body.csrfToken.length > 10);
    assert('Onboarding field present',                res.body?.user?.onboarding?.percentage === 25);

    // Verify user is in db.json and password is hashed
    const db = JSON.parse(fs.readFileSync(path.join(__dirname, 'db.json'), 'utf8'));
    const saved = (db.users || []).find(u => u.email === payload.email.toLowerCase().trim());
    assert('User saved to db.json',                   !!saved);
    assert('Password stored as hash (not plain text)', saved && saved.passwordHash && saved.passwordHash.length > 20 && saved.passwordHash !== payload.password);
    assert('No plain password stored',                saved && !saved.password);
    assert('consents.termsOfService.accepted = true', saved?.consents?.termsOfService?.accepted === true);
    assert('consents.privacyNotice.acknowledged = true', saved?.consents?.privacyNotice?.acknowledged === true);
    assert('consents.healthDataProcessing.consented = true', saved?.consents?.healthDataProcessing?.consented === true);
  }

  // ── 2. Duplicate email ──────────────────────────────────────────────────────
  console.log('\n2. Duplicate email prevention');
  {
    const payload = validPayload();
    await request('POST', '/api/auth/register', payload); // create first
    const res = await request('POST', '/api/auth/register', { ...validPayload(), email: payload.email }); // duplicate email
    assert('Status 409 on duplicate email',   res.status === 409, `Got ${res.status}`);
    assert('success: false',                  res.body?.success === false);
    assert('field: email in response',        res.body?.field === 'email');
  }

  // ── 3. Duplicate phone ──────────────────────────────────────────────────────
  console.log('\n3. Duplicate phone prevention');
  {
    const payload = validPayload();
    await request('POST', '/api/auth/register', payload); // create first
    const res = await request('POST', '/api/auth/register', { ...validPayload(), phone: payload.phone }); // duplicate phone
    assert('Status 409 on duplicate phone',   res.status === 409, `Got ${res.status}`);
    assert('field: phone in response',        res.body?.field === 'phone');
  }

  // ── 4. Missing required fields ──────────────────────────────────────────────
  console.log('\n4. Missing required fields');
  {
    const noName = await request('POST', '/api/auth/register', validPayload({ fullName: '' }));
    assert('400 when fullName missing',  noName.status === 400,  `Got ${noName.status}`);

    const noEmail = await request('POST', '/api/auth/register', validPayload({ email: '' }));
    assert('400 when email missing',     noEmail.status === 400, `Got ${noEmail.status}`);

    const noDob = await request('POST', '/api/auth/register', validPayload({ dateOfBirth: '' }));
    assert('400 when dateOfBirth missing', noDob.status === 400, `Got ${noDob.status}`);

    const noTerms = await request('POST', '/api/auth/register', validPayload({ termsAccepted: false }));
    assert('400 when termsAccepted false', noTerms.status === 400, `Got ${noTerms.status}`);

    const noPrivacy = await request('POST', '/api/auth/register', validPayload({ privacyAccepted: false }));
    assert('400 when privacyAccepted false', noPrivacy.status === 400, `Got ${noPrivacy.status}`);

    const noHealth = await request('POST', '/api/auth/register', validPayload({ healthDataConsented: false }));
    assert('400 when healthDataConsented false', noHealth.status === 400, `Got ${noHealth.status}`);
  }

  // ── 5. Password validation ──────────────────────────────────────────────────
  console.log('\n5. Password strength validation');
  {
    const weakPass = await request('POST', '/api/auth/register', validPayload({ password: 'short', confirmPassword: 'short' }));
    assert('400 for password < 8 chars',   weakPass.status === 400, `Got ${weakPass.status}`);

    const noUpper = await request('POST', '/api/auth/register', validPayload({ password: 'lowercase1', confirmPassword: 'lowercase1' }));
    assert('400 for no uppercase letter',  noUpper.status === 400,  `Got ${noUpper.status}`);

    const noNumber = await request('POST', '/api/auth/register', validPayload({ password: 'NoNumbers!', confirmPassword: 'NoNumbers!' }));
    assert('400 for no digit',             noNumber.status === 400, `Got ${noNumber.status}`);
  }

  // ── 6. Confirm password mismatch ───────────────────────────────────────────
  console.log('\n6. Confirm password mismatch');
  {
    const res = await request('POST', '/api/auth/register', validPayload({ confirmPassword: 'DifferentPass9!' }));
    assert('400 when passwords do not match', res.status === 400, `Got ${res.status}`);
  }

  // ── 7. Invalid email format ─────────────────────────────────────────────────
  console.log('\n7. Invalid email format');
  {
    const res = await request('POST', '/api/auth/register', validPayload({ email: 'not-an-email' }));
    assert('400 for invalid email format', res.status === 400, `Got ${res.status}`);
  }

  // ── 8. Invalid phone ───────────────────────────────────────────────────────
  console.log('\n8. Invalid phone number');
  {
    const res = await request('POST', '/api/auth/register', validPayload({ phone: 'abc' }));
    assert('400 for invalid phone', res.status === 400, `Got ${res.status}`);
  }

  // ── 9. Email+password login (new registered user) ──────────────────────────
  console.log('\n9. Email+password login for registered user');
  {
    const payload = validPayload();
    const regRes = await request('POST', '/api/auth/register', payload);
    assert('Pre-condition: registration succeeds', regRes.status === 201, `Got ${regRes.status}`);

    const loginRes = await request('POST', '/api/auth/login', { email: payload.email, password: payload.password });
    assert('Status 200 on login',               loginRes.status === 200,                   `Got ${loginRes.status}: ${JSON.stringify(loginRes.body)}`);
    assert('Login success: true',               loginRes.body?.success === true);
    assert('Login returns user name',            loginRes.body?.user?.name === payload.fullName.trim());
    assert('Login returns patientId',            typeof loginRes.body?.user?.patientId === 'string');
    assert('No passwordHash in login response', !JSON.stringify(loginRes.body).includes('passwordHash'));
    assert('Session cookie on login',           (loginRes.headers['set-cookie'] || []).some(c => c.includes('mv_session')));
  }

  // ── 10. Wrong password rejected ────────────────────────────────────────────
  console.log('\n10. Wrong password login rejected');
  {
    const payload = validPayload();
    await request('POST', '/api/auth/register', payload);
    const loginRes = await request('POST', '/api/auth/login', { email: payload.email, password: 'WrongPass9!' });
    assert('401 on wrong password', loginRes.status === 401, `Got ${loginRes.status}`);
    assert('success: false',        loginRes.body?.success === false);
  }

  // ── 11. Login for non-existent account ─────────────────────────────────────
  console.log('\n11. Login with unknown email');
  {
    const loginRes = await request('POST', '/api/auth/login', { email: 'nobody@nowhere.test', password: 'SomePass1!' });
    assert('401 for unknown email', loginRes.status === 401, `Got ${loginRes.status}`);
  }

  // ── 12. HTML structure checks ───────────────────────────────────────────────
  console.log('\n12. HTML structure');
  {
    const html = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');
    assert('#register-overlay present',              html.includes('id="register-overlay"'));
    assert('#register-form present',                 html.includes('id="register-form"'));
    assert('#reg-fullname input present',            html.includes('id="reg-fullname"'));
    assert('#reg-email input present',               html.includes('id="reg-email"'));
    assert('#reg-phone input present',               html.includes('id="reg-phone"'));
    assert('#reg-dob input present',                 html.includes('id="reg-dob"'));
    assert('#reg-password input present',            html.includes('id="reg-password"'));
    assert('#reg-confirm-password present',          html.includes('id="reg-confirm-password"'));
    assert('#reg-terms checkbox present',            html.includes('id="reg-terms"'));
    assert('#reg-privacy checkbox present',          html.includes('id="reg-privacy"'));
    assert('#reg-health-consent checkbox present',   html.includes('id="reg-health-consent"'));
    assert('#reg-submit-btn present',                html.includes('id="reg-submit-btn"'));
    assert('"Create New Account" link in login step',html.includes('openRegistrationPage()'));
    assert('"Sign In" back-link uses closeRegistrationPage()', html.includes('closeRegistrationPage()'));
    assert('register-overlay starts hidden',         html.includes('register-overlay" class="login-page-container hidden"'));
  }

  // ── 13. Regression: existing test suites ───────────────────────────────────
  console.log('\n13. Quick regression checks for existing Phase 1 routes');
  {
    const me = await request('GET', '/api/auth/session/me');
    assert('GET /api/auth/session/me responds',  me.status === 200,          `Got ${me.status}`);

    const audit = await request('GET', '/api/security/audit-logs?limit=5');
    assert('GET /api/security/audit-logs works', audit.status === 200,       `Got ${audit.status}`);
    assert('Audit log contains USER_REGISTERED',
      (audit.body?.auditLogs || []).some(l => l.eventType === 'USER_REGISTERED'),
      'USER_REGISTERED event not found in audit log');

    const profile = await request('GET', '/api/profile');
    assert('GET /api/profile responds',          profile.status === 200,     `Got ${profile.status}`);

    const hospitals = await request('GET', '/api/hospitals');
    assert('GET /api/hospitals responds',        hospitals.status === 200,   `Got ${hospitals.status}`);
  }

  // ── Summary ─────────────────────────────────────────────────────────────────
  console.log('\n' + '='.repeat(55));
  const total = passed + failed;
  console.log(`REGISTRATION TEST SUITE: ${passed}/${total} tests passed`);
  if (failed > 0) {
    console.log('\nFailed tests:');
    results.filter(r => !r.pass).forEach(r => console.log(`  ❌ ${r.label}${r.detail ? ' — ' + r.detail : ''}`));
  }
  console.log('='.repeat(55) + '\n');
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(err => {
  console.error('[Test Suite Error]', err);
  process.exit(1);
});
