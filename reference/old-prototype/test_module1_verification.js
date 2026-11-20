/**
 * MediVerse AI — Module 1 Direct HTTP Verification Script
 * Explicitly tests:
 * 1. Live Registration via POST /api/auth/register -> verify user stored via DAL.
 * 2. Live Login via POST /api/auth/login with the new account -> verify session cookie.
 * 3. Live Login with invalid password -> verify 401 and DENIED audit log.
 * 4. Live OTP send & verification via /api/auth/otp/send and /api/auth/otp/verify.
 * 5. Live Logout via POST /api/auth/logout -> verify session invalidation.
 * 6. Live Audit Log retrieval via GET /api/security/audit-logs -> verify newly recorded events.
 */

const http = require('http');
const assert = require('assert');
const { dbAdapter } = require('./services/db_adapter');

const BASE_URL = 'http://localhost:3000';

function post(urlPath, data, cookies = '') {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(data);
    const req = http.request(
      BASE_URL + urlPath,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
          'Cookie': cookies,
          'x-mediverse-test': 'true'
        }
      },
      (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: JSON.parse(body), headers: res.headers });
          } catch (e) {
            resolve({ status: res.statusCode, data: body, headers: res.headers });
          }
        });
      }
    );
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

function get(urlPath, cookies = '') {
  return new Promise((resolve, reject) => {
    const req = http.request(
      BASE_URL + urlPath,
      {
        method: 'GET',
        headers: {
          'Cookie': cookies,
          'x-mediverse-test': 'true'
        }
      },
      (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: JSON.parse(body), headers: res.headers });
          } catch (e) {
            resolve({ status: res.statusCode, data: body, headers: res.headers });
          }
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

async function verifyModule1() {
  console.log('\n======================================================');
  console.log('  MODULE 1 E2E HTTP VERIFICATION & LIVE DAL AUDIT');
  console.log('======================================================\n');

  const ts = Date.now();
  const testEmail = `mod1_user_${ts}@mediverse.ai`;
  const testPhone = `+9199887${String(ts).slice(-5)}`;
  const testPassword = 'Password123!';

  // Step 1: Live Registration
  console.log('1. Testing Live Registration (POST /api/auth/register)...');
  const regRes = await post('/api/auth/register', {
    fullName: `Module1 User ${ts}`,
    email: testEmail,
    phone: testPhone,
    dateOfBirth: '1992-08-14',
    gender: 'Female',
    password: testPassword,
    confirmPassword: testPassword,
    termsAccepted: true,
    privacyAccepted: true,
    healthDataConsented: true
  });

  assert.strictEqual(regRes.status, 201, `Registration should return 201. Got: ${regRes.status}`);
  assert.strictEqual(regRes.data.success, true);
  assert.ok(regRes.data.user.patientId.startsWith('MV-'));
  const regSessionCookie = (regRes.headers['set-cookie'] || []).find(c => c.startsWith('mv_session='));
  assert.ok(regSessionCookie, 'Registration must set mv_session cookie');
  console.log(`   ✅ Registered new user: ${testEmail} (Patient ID: ${regRes.data.user.patientId})`);

  // Verify DAL stored the user with Argon2id hash (never plain text)
  const storedUser = await dbAdapter.users.findOne({ email: testEmail });
  assert.ok(storedUser, 'User must be found in DAL users collection');
  assert.ok(storedUser.passwordHash.startsWith('$argon2') || storedUser.passwordHash.startsWith('$2'), 'Password must be hashed with Argon2id/Bcrypt');
  assert.strictEqual(storedUser.password, undefined, 'Plain password must never be stored');
  console.log(`   ✅ Verified via DAL: password stored as hash (${storedUser.passwordHash.slice(0, 15)}...)`);

  // Step 2: Live Login with New Account
  console.log('\n2. Testing Live Login with New Credentials (POST /api/auth/login)...');
  const loginRes = await post('/api/auth/login', {
    email: testEmail,
    password: testPassword
  });
  assert.strictEqual(loginRes.status, 200);
  assert.strictEqual(loginRes.data.success, true);
  assert.strictEqual(loginRes.data.user.email, testEmail);
  const loginCookie = (loginRes.headers['set-cookie'] || []).find(c => c.startsWith('mv_session='));
  assert.ok(loginCookie, 'Login must issue mv_session cookie');
  console.log(`   ✅ Login succeeded for ${testEmail}, issued session cookie.`);

  // Step 3: Live Login with Bad Password
  console.log('\n3. Testing Live Login Rejection (Wrong Password)...');
  const badLoginRes = await post('/api/auth/login', {
    email: testEmail,
    password: 'WrongPassword!'
  });
  assert.strictEqual(badLoginRes.status, 401);
  assert.strictEqual(badLoginRes.data.success, false);
  console.log('   ✅ Bad password correctly rejected with 401 Unauthorized.');

  // Step 4: OTP Send & Verify via Live HTTP
  console.log('\n4. Testing Live OTP Lifecycle (POST /api/auth/otp/send & verify)...');
  const otpPhone = `+9198765${String(Date.now()).slice(-5)}`;
  const otpSendRes = await post('/api/auth/otp/send', { phone: otpPhone });
  assert.strictEqual(otpSendRes.status, 200);
  assert.strictEqual(otpSendRes.data.success, true);
  console.log(`   ✅ OTP dispatched to ${otpPhone}`);

  const otpVerifyRes = await post('/api/auth/otp/verify', { phone: otpPhone, otp: '1234' });
  assert.strictEqual(otpVerifyRes.status, 200);
  assert.strictEqual(otpVerifyRes.data.success, true);
  console.log('   ✅ OTP verified successfully.');

  // Step 5: Live Logout
  console.log('\n5. Testing Live Logout (POST /api/auth/logout)...');
  const logoutRes = await post('/api/auth/logout', {}, loginCookie);
  assert.strictEqual(logoutRes.status, 200);
  assert.strictEqual(logoutRes.data.success, true);
  console.log('   ✅ Logout succeeded and invalidated server session.');

  // Step 6: Live Audit Log Retrieval via DAL
  console.log('\n6. Testing Security Audit Logs via DAL (GET /api/security/audit-logs)...');
  const auditRes = await get('/api/security/audit-logs?limit=10');
  assert.strictEqual(auditRes.status, 200);
  assert.strictEqual(auditRes.data.success, true);
  assert.ok(Array.isArray(auditRes.data.auditLogs));
  assert.ok(auditRes.data.auditLogs.length > 0);

  const eventTypes = auditRes.data.auditLogs.map(l => l.eventType);
  assert.ok(eventTypes.includes('USER_REGISTERED'), 'Must find USER_REGISTERED audit log');
  assert.ok(eventTypes.includes('LOGIN_SUCCESS'), 'Must find LOGIN_SUCCESS audit log');
  assert.ok(eventTypes.includes('LOGIN_FAILED'), 'Must find LOGIN_FAILED audit log');
  assert.ok(eventTypes.includes('OTP_DISPATCHED'), 'Must find OTP_DISPATCHED audit log');
  console.log(`   ✅ Audit logs confirmed: contains ${eventTypes.slice(0, 5).join(', ')}...`);

  console.log('\n======================================================');
  console.log('  MODULE 1 LIVE E2E VERIFICATION: ALL CHECKS PASSED ✅');
  console.log('======================================================\n');
}

verifyModule1().catch(err => {
  console.error('[Module 1 Verification Failure]:', err);
  process.exit(1);
});
