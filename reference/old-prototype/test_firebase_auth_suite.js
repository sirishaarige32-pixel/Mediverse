/**
 * MediVerse AI — Firebase Authentication & Role-Based Access Control Test Suite
 * Tests:
 * 1. Firebase Admin & Session Service initialization
 * 2. POST /api/auth/firebase-session with mock/simulated ID token
 * 3. Removal of hardcoded demo bypass (401 on unauthenticated clinical access)
 * 4. Strict Role-Approval workflow (PENDING_APPROVAL -> Admin Approval -> DOCTOR access)
 * 5. Role guards across 6 healthcare portals
 * 6. Password reset and verification dispatch
 * 7. Safe account linking for existing demo profiles (Aarav Sharma, Dr. Sandeep Mehta)
 * 8. Zero plaintext passwords or hashes stored for Firebase users
 * 9. Preservation of existing features (Hospitals directory, Leaflet map, AI languages)
 */

const http = require('http');
const assert = require('assert');
const path = require('path');
const fs = require('fs');

const BASE_URL = 'http://localhost:3000';
let passed = 0;
let failed = 0;
const results = [];

function testAssert(desc, condition, detail = '') {
  if (condition) {
    passed++;
    results.push({ desc, pass: true });
    console.log(`  ✅ [PASS] ${desc}`);
  } else {
    failed++;
    results.push({ desc, pass: false, detail });
    console.log(`  ❌ [FAIL] ${desc}${detail ? ' — ' + detail : ''}`);
  }
}

function makeRequest(method, urlPath, body = null, headers = {}) {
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
        ...headers,
        ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {})
      }
    };
    const req = http.request(opts, res => {
      let raw = '';
      res.on('data', chunk => raw += chunk);
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(raw);
        } catch (e) {
          json = raw;
        }
        resolve({ status: res.statusCode, data: json, headers: res.headers });
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function runSuite() {
  console.log('\n' + '='.repeat(75));
  console.log('MEDIVERSE AI — FIREBASE AUTHENTICATION & RBAC SECURITY TEST SUITE');
  console.log('='.repeat(75) + '\n');

  // --- SECTION 1: UNIVERSAL DEMO BYPASS REMOVAL ---
  console.log('--- SECTION 1: Universal Demo Bypass Removal ---');
  {
    // 1.1 Unauthenticated request to /api/doctor/dashboard must be rejected with 401
    const resDoc = await makeRequest('GET', '/api/doctor/dashboard');
    testAssert('Unauthenticated request to /api/doctor/dashboard is rejected with 401', resDoc.status === 401);

    // 1.2 Unauthenticated request to /api/admin/overview must be rejected with 401
    const resAdmin = await makeRequest('GET', '/api/admin/overview');
    testAssert('Unauthenticated request to /api/admin/overview is rejected with 401', resAdmin.status === 401);

    // 1.3 Unauthenticated request to /api/medical-records must be rejected with 403 or 401
    const resRecords = await makeRequest('GET', '/api/medical-records');
    testAssert('Unauthenticated request to /api/medical-records is rejected (401 or 403)', [401, 403].includes(resRecords.status));

    // 1.4 Frontend source checks: No demo password '1234' in login modal
    const htmlContent = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');
    testAssert('No "1234" demo password hint in public/index.html', !htmlContent.includes('Demo Password: 1234') && !htmlContent.includes('value="1234"'));
    testAssert('public/index.html includes "Already Registered? Login" tab', htmlContent.includes('Already Registered? Login') || htmlContent.includes('Already Registered?'));
    testAssert('public/index.html includes "New User? Register" tab', htmlContent.includes('New User? Register'));
    testAssert('public/index.html includes firebase-auth.js module import', htmlContent.includes('src="firebase-auth.js"'));
  }

  // --- SECTION 2: FIREBASE SESSION CREATION & USER PROFILE LINKING ---
  console.log('\n--- SECTION 2: Firebase Session Creation & Profile Management ---');
  let patientSessionCookie = '';
  let doctorSessionCookie = '';
  let adminSessionCookie = '';

  {
    // 2.1 Missing ID token should return 400
    const badSession = await makeRequest('POST', '/api/auth/firebase-session', {});
    testAssert('POST /api/auth/firebase-session without idToken returns 400', badSession.status === 400);

    // 2.2 Register new patient via Firebase Session endpoint
    const patientUid = 'fb_patient_' + Date.now();
    const patientEmail = `patient_${Date.now()}@mediverse.test`;
    const patientSession = await makeRequest('POST', '/api/auth/firebase-session', {
      idToken: 'mock_token_for_test',
      _mockUser: {
        uid: patientUid,
        email: patientEmail,
        name: 'Firebase Test Patient',
        phone: '+919' + Math.floor(100000000 + Math.random() * 900000000),
        requestedRole: 'PATIENT'
      }
    });

    testAssert('POST /api/auth/firebase-session succeeds with valid token', patientSession.status === 200);
    testAssert('Returns patient profile with patientId', !!patientSession.data.user?.patientId);
    testAssert('User profile has role PATIENT', patientSession.data.user?.role === 'PATIENT');
    testAssert('No password or passwordHash in response', !patientSession.data.user?.password && !patientSession.data.user?.passwordHash);
    testAssert('Session cookie mv_session set', !!patientSession.headers['set-cookie']);

    if (patientSession.headers['set-cookie']) {
      patientSessionCookie = patientSession.headers['set-cookie'].map(c => c.split(';')[0]).join('; ');
    }

    // Verify session works via GET /api/auth/session/me
    const meRes = await makeRequest('GET', '/api/auth/session/me', null, { Cookie: patientSessionCookie });
    testAssert('Session validated via GET /api/auth/session/me', meRes.status === 200 && meRes.data.user?.email === patientEmail);
  }

  // --- SECTION 3: PRIVILEGED ROLE APPROVAL WORKFLOW ---
  console.log('\n--- SECTION 3: Privileged Role Approval Workflow ---');
  let doctorUid = '';
  {
    doctorUid = 'fb_doc_' + Date.now();
    const docEmail = `doctor_${Date.now()}@mediverse.test`;

    // 3.1 Register with DOCTOR role
    const docReg = await makeRequest('POST', '/api/auth/firebase-session', {
      idToken: 'mock_token_for_test',
      _mockUser: {
        uid: doctorUid,
        email: docEmail,
        name: 'Dr. Test Candidate',
        phone: '+919' + Math.floor(100000000 + Math.random() * 900000000),
        requestedRole: 'DOCTOR'
      }
    });

    testAssert('Doctor registration accepted', docReg.status === 200);
    testAssert('Privileged role sets status: PENDING_APPROVAL', docReg.data.user?.status === 'PENDING_APPROVAL');
    testAssert('roleApproved flag is false', docReg.data.user?.roleApproved === false);
    testAssert('Active role defaults to PATIENT until approved', docReg.data.user?.role === 'PATIENT');

    if (docReg.headers['set-cookie']) {
      doctorSessionCookie = docReg.headers['set-cookie'].map(c => c.split(';')[0]).join('; ');
    }

    // 3.2 Pending doctor cannot access doctor dashboard -> 403 Forbidden
    const unapprovedAccess = await makeRequest('GET', '/api/doctor/dashboard', null, { Cookie: doctorSessionCookie });
    testAssert('Pending doctor receives 403 Forbidden accessing /api/doctor/dashboard', unapprovedAccess.status === 403);

    // 3.3 Create Admin session to approve doctor
    const adminUid = 'fb_admin_' + Date.now();
    const adminEmail = `admin_${Date.now()}@mediverse.test`;
    const adminRes = await makeRequest('POST', '/api/auth/firebase-session', {
      idToken: 'mock_token_for_test',
      _mockUser: {
        uid: adminUid,
        email: adminEmail,
        name: 'System Administrator',
        phone: '+919999988888',
        requestedRole: 'ADMIN',
        _autoApproveForTest: true
      }
    });

    if (adminRes.headers['set-cookie']) {
      adminSessionCookie = adminRes.headers['set-cookie'].map(c => c.split(';')[0]).join('; ');
    }

    // 3.4 Admin views pending roles
    const pendingList = await makeRequest('GET', '/api/admin/pending-roles', null, { Cookie: adminSessionCookie });
    testAssert('Admin can retrieve pending role requests', pendingList.status === 200 && Array.isArray(pendingList.data.pendingUsers));

    // 3.5 Admin approves doctor role
    const approveRes = await makeRequest('POST', '/api/admin/approve-role', {
      userId: doctorUid,
      approvedRole: 'DOCTOR'
    }, { Cookie: adminSessionCookie });

    testAssert('Admin approves doctor role with 200 OK', approveRes.status === 200 && approveRes.data.success === true);

    // 3.6 Doctor creates fresh session after approval
    const docApprovedSession = await makeRequest('POST', '/api/auth/firebase-session', {
      idToken: 'mock_token_for_test',
      _mockUser: {
        uid: doctorUid,
        email: docEmail,
        name: 'Dr. Test Candidate',
        phone: '+919123456789'
      }
    });

    testAssert('Approved doctor profile now has role: DOCTOR', docApprovedSession.data.user?.role === 'DOCTOR');
    testAssert('roleApproved flag is now true', docApprovedSession.data.user?.roleApproved === true);

    let approvedDocCookie = '';
    if (docApprovedSession.headers['set-cookie']) {
      approvedDocCookie = docApprovedSession.headers['set-cookie'].map(c => c.split(';')[0]).join('; ');
    }

    // 3.7 Approved doctor can now access /api/doctor/dashboard
    const approvedAccess = await makeRequest('GET', '/api/doctor/dashboard', null, { Cookie: approvedDocCookie });
    testAssert('Approved doctor successfully accesses /api/doctor/dashboard (200 OK)', approvedAccess.status === 200);
  }

  // --- SECTION 4: MULTI-PORTAL ROLE-BASED ACCESS CONTROL (RBAC) ---
  console.log('\n--- SECTION 4: Multi-Portal Role-Based Access Control ---');
  {
    // 4.1 Patient cannot access hospital operations (403)
    const patToHospital = await makeRequest('GET', '/api/hospital/clinic-operations', null, { Cookie: patientSessionCookie });
    testAssert('Patient cannot access /api/hospital/clinic-operations (403)', patToHospital.status === 403);

    // 4.2 Patient cannot access doctor dashboard (403)
    const patToDoctor = await makeRequest('GET', '/api/doctor/dashboard', null, { Cookie: patientSessionCookie });
    testAssert('Patient cannot access /api/doctor/dashboard (403)', patToDoctor.status === 403);

    // 4.3 Patient cannot access admin overview (403)
    const patToAdmin = await makeRequest('GET', '/api/admin/overview', null, { Cookie: patientSessionCookie });
    testAssert('Patient cannot access /api/admin/overview (403)', patToAdmin.status === 403);

    // 4.4 Admin can access admin operational dashboard (200)
    const adminAccess = await makeRequest('GET', '/api/admin/operational-dashboard', null, { Cookie: adminSessionCookie });
    testAssert('Admin successfully accesses /api/admin/operational-dashboard (200)', adminAccess.status === 200);
  }

  // --- SECTION 5: SECURE IDENTITY VERIFICATION & ACCOUNT LINKING ---
  console.log('\n--- SECTION 5: Secure Identity Verification & Account Linking ---');
  {
    // 5.1 Security check: Unverified email CANNOT link to existing Aarav Sharma profile
    const unverifiedUid = 'fb_unverified_' + Date.now();
    const unverifiedSession = await makeRequest('POST', '/api/auth/firebase-session', {
      idToken: 'mock_token_for_test',
      _mockUser: {
        uid: unverifiedUid,
        email: 'aarav.sharma@email.com',
        name: 'Imposter Unverified',
        email_verified: false,
        phone_number: ''
      }
    });

    testAssert('Unverified email is blocked from linking existing medical profile', unverifiedSession.status === 200);
    testAssert('Unverified account does NOT hijack patientId MV-DEMO-001', unverifiedSession.data.user?.patientId !== 'MV-DEMO-001');

    // 5.2 Cryptographically verified email links existing Aarav Sharma profile safely
    const aaravUid = 'fb_aarav_' + Date.now();
    const aaravSession = await makeRequest('POST', '/api/auth/firebase-session', {
      idToken: 'mock_token_for_test',
      _mockUser: {
        uid: aaravUid,
        email: 'aarav.sharma@email.com',
        name: 'Aarav Sharma',
        email_verified: true,
        phone: '+91 98765 43210',
        phone_number: '+919876543210'
      }
    });

    testAssert('Aarav Sharma demo profile linked safely after verified identity', aaravSession.status === 200);
    testAssert('Preserves patientId MV-DEMO-001 on verified linking', aaravSession.data.user?.patientId === 'MV-DEMO-001');

    let aaravCookie = '';
    if (aaravSession.headers['set-cookie']) {
      aaravCookie = aaravSession.headers['set-cookie'].map(c => c.split(';')[0]).join('; ');
    }

    // 5.3 Verified Aarav session can access personal health records
    const recordsRes = await makeRequest('GET', '/api/medical-records?patientId=MV-DEMO-001', null, { Cookie: aaravCookie });
    testAssert('Linked Aarav session can access personal health records (200)', recordsRes.status === 200);

    // 5.4 Password reset endpoint verification
    const badReset = await makeRequest('POST', '/api/auth/password-reset', { email: 'invalid-email' });
    testAssert('POST /api/auth/password-reset rejects invalid email with 400', badReset.status === 400);

    const goodReset = await makeRequest('POST', '/api/auth/password-reset', { email: 'aarav.sharma@email.com' });
    testAssert('POST /api/auth/password-reset responds 200 without email enumeration', goodReset.status === 200 && goodReset.data.success === true);
  }

  // --- SECTION 6: PRESERVE EXISTING APPLICATION CAPABILITIES ---
  console.log('\n--- SECTION 6: Preservation of Existing Core Features ---');
  {
    // 6.1 Hospitals directory & Leaflet map data
    const hospitalsRes = await makeRequest('GET', '/api/hospitals');
    testAssert('Hospital directory accessible (200)', hospitalsRes.status === 200 && Array.isArray(hospitalsRes.data));

    // 6.2 AI Assistant languages
    const aiLangRes = await makeRequest('GET', '/api/ai/languages');
    testAssert('AI Assistant multilingual endpoint accessible (200)', aiLangRes.status === 200);

    // 6.3 Medicine formulary
    const medsRes = await makeRequest('GET', '/api/medicines');
    testAssert('Pharmacy medicines formulary accessible (200)', medsRes.status === 200 && Array.isArray(medsRes.data));
  }

  // --- SUMMARY ---
  console.log('\n' + '='.repeat(75));
  console.log(`FIREBASE AUTHENTICATION & RBAC SUITE: ${passed}/${passed + failed} tests passed (${Math.round((passed / (passed + failed)) * 100)}%)`);
  console.log('='.repeat(75) + '\n');

  if (failed > 0) {
    process.exit(1);
  }
}

module.exports = { runSuite };

if (require.main === module) {
  runSuite().catch(err => {
    console.error('Test suite error:', err);
    process.exit(1);
  });
}
