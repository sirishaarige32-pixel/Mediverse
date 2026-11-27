/**
 * MediVerse AI — Test Suite: Instant Demo Login & Data Isolation Verification
 * Validates:
 * 1. Dedicated Demo Session Creation (POST /api/auth/demo-session)
 * 2. Correct Identity ("Demo Patient", "MV-DEMO-PATIENT", never "Aarav Sharma")
 * 3. Synthetic Demonstration Data (Appointments, Family, Lab Reports, Records)
 * 4. Privileged Admin Guard (Demo users blocked with 403)
 * 5. Orders & SOS Simulation (Zero real financial or emergency dispatch)
 * 6. Clean Session Destruction on Demo Exit (POST /api/auth/demo-exit)
 * 7. Real Patient Data Isolation
 */

const http = require('http');
const { spawn } = require('child_process');
const path = require('path');

const PORT = 3000;
const BASE_URL = `http://localhost:${PORT}`;

let passedTests = 0;
let failedTests = 0;
let serverProc = null;

function assert(condition, testName) {
  if (condition) {
    console.log(`  ✅ PASS: ${testName}`);
    passedTests++;
  } else {
    console.error(`  ❌ FAIL: ${testName}`);
    failedTests++;
  }
}

function request(options, body = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = data ? JSON.parse(data) : {};
          resolve({ status: res.statusCode, headers: res.headers, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, body: data });
        }
      });
    });
    req.on('error', reject);
    if (body) {
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

function waitForServer(retries = 30) {
  return new Promise((resolve, reject) => {
    const check = (remaining) => {
      const req = http.get(`${BASE_URL}/api/health`, (res) => {
        resolve();
      });
      req.on('error', () => {
        if (remaining <= 0) return reject(new Error('Server failed to start'));
        setTimeout(() => check(remaining - 1), 300);
      });
    };
    check(retries);
  });
}

async function runDemoSuite() {
  console.log('\n======================================================');
  console.log('🧪 MediVerse AI: Instant Demo Login & Isolation Test Suite');
  console.log('======================================================\n');

  try {
    let alreadyRunning = false;
    try {
      await waitForServer(2);
      alreadyRunning = true;
      console.log('Detected existing server on port 3000.');
    } catch (_) {
      console.log('Starting MediVerse server process...');
      serverProc = spawn('node', ['server.js'], {
        cwd: __dirname,
        stdio: 'pipe'
      });
      await waitForServer();
    }
    console.log('Server is ready. Running tests...\n');
    // TEST 1: Establish Demo Session
    console.log('--- Test 1: POST /api/auth/demo-session ---');
    const demoRes = await request({
      hostname: 'localhost',
      port: PORT,
      path: '/api/auth/demo-session',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });

    assert(demoRes.status === 200, 'Demo session endpoint returns HTTP 200');
    assert(demoRes.body.success === true, 'Response indicates success: true');
    assert(demoRes.body.isDemo === true, 'Response flags isDemo: true');
    assert(demoRes.body.user && demoRes.body.user.name === 'Demo Patient', 'User name is "Demo Patient"');
    assert(demoRes.body.user && demoRes.body.user.patientId === 'MV-DEMO-PATIENT', 'Patient ID is "MV-DEMO-PATIENT"');

    // Extract Session & CSRF cookies
    const setCookieHeaders = demoRes.headers['set-cookie'] || [];
    const cookies = setCookieHeaders.map(c => c.split(';')[0]).join('; ');
    assert(cookies.includes('mv_session='), 'HttpOnly mv_session cookie is attached');
    assert(cookies.includes('XSRF-TOKEN='), 'CSRF cookie is attached');

    const authHeaders = {
      'Cookie': cookies,
      'Content-Type': 'application/json',
      'X-CSRF-Token': demoRes.body.csrfToken
    };

    // TEST 2: Patient Identity for Demo User
    console.log('\n--- Test 2: GET /api/patient/identity ---');
    const identityRes = await request({
      hostname: 'localhost',
      port: PORT,
      path: '/api/patient/identity',
      method: 'GET',
      headers: authHeaders
    });

    assert(identityRes.status === 200, 'Identity returns HTTP 200');
    assert(identityRes.body.patient.name === 'Demo Patient', 'Patient name is "Demo Patient"');
    assert(identityRes.body.patient.patientId === 'MV-DEMO-PATIENT', 'Patient ID is "MV-DEMO-PATIENT"');
    assert(identityRes.body.patient.name !== 'Aarav Sharma', 'Patient name is NOT Aarav Sharma');
    assert(identityRes.body.patient.isDemo === true, 'Profile indicates isDemo: true');

    // TEST 3: Patient Dashboard Data for Demo User
    console.log('\n--- Test 3: GET /api/patient/dashboard-data ---');
    const dashRes = await request({
      hostname: 'localhost',
      port: PORT,
      path: '/api/patient/dashboard-data',
      method: 'GET',
      headers: authHeaders
    });

    assert(dashRes.status === 200, 'Dashboard data returns HTTP 200');
    assert(dashRes.body.activeAppointment !== null, 'Synthetic active appointment is returned');
    assert(dashRes.body.activeAppointment.doctorName === 'Dr. Sandeep Mehta', 'Active appointment has Dr. Sandeep Mehta');
    assert(dashRes.body.activeAppointment.token === 'OPD-07', 'Active appointment token is OPD-07');
    assert(Array.isArray(dashRes.body.notifications) && dashRes.body.notifications.length > 0, 'Synthetic notifications populated');
    assert(Array.isArray(dashRes.body.recentLabReports) && dashRes.body.recentLabReports.length > 0, 'Synthetic lab reports populated');

    // TEST 4: Family Members for Demo User
    console.log('\n--- Test 4: GET /api/family ---');
    const famRes = await request({
      hostname: 'localhost',
      port: PORT,
      path: '/api/family',
      method: 'GET',
      headers: authHeaders
    });

    assert(famRes.status === 200, 'Family endpoint returns HTTP 200');
    assert(Array.isArray(famRes.body) && famRes.body.length >= 2, 'Returns synthetic family members');
    assert(famRes.body.some(f => f.name.includes('Priya')), 'Includes Priya (Spouse)');
    assert(famRes.body.some(f => f.name.includes('Kabir')), 'Includes Kabir (Child)');

    // TEST 5: Medical Records for Demo User
    console.log('\n--- Test 5: GET /api/medical-records ---');
    const recRes = await request({
      hostname: 'localhost',
      port: PORT,
      path: '/api/medical-records?patientId=MV-DEMO-PATIENT',
      method: 'GET',
      headers: authHeaders
    });

    assert(recRes.status === 200, 'Medical records return HTTP 200');
    assert(Array.isArray(recRes.body) && recRes.body.length >= 3, 'Returns synthetic medical records');
    assert(recRes.body.some(r => r.title.includes('CBC') || r.title.includes('Blood Count')), 'Contains CBC lab report');

    // TEST 6: Security Guard — Admin Routes Blocked (403)
    console.log('\n--- Test 6: Admin Protection for Demo User ---');
    const adminRes = await request({
      hostname: 'localhost',
      port: PORT,
      path: '/api/admin/operational-dashboard',
      method: 'GET',
      headers: authHeaders
    });

    assert(adminRes.status === 403, 'Admin operational-dashboard blocked with HTTP 403');

    // TEST 7: Demo Order Placement Simulation (No real charges)
    console.log('\n--- Test 7: Simulated Orders in Demo Mode ---');
    const orderRes = await request({
      hostname: 'localhost',
      port: PORT,
      path: '/api/orders',
      method: 'POST',
      headers: authHeaders
    }, {
      items: [{ medicineId: 'med_1', name: 'Paracetamol 650mg', quantity: 2 }],
      totalPrice: 120
    });

    assert(orderRes.status === 200, 'Order endpoint returns HTTP 200');
    assert(orderRes.body.simulated === true, 'Order indicates simulated: true');
    assert(orderRes.body.isDemo === true, 'Order indicates isDemo: true');

    // TEST 8: Demo SOS Simulation
    console.log('\n--- Test 8: Simulated SOS in Demo Mode ---');
    const sosRes = await request({
      hostname: 'localhost',
      port: PORT,
      path: '/api/sos',
      method: 'POST',
      headers: authHeaders
    }, { note: 'Evaluation Test SOS' });

    assert(sosRes.status === 201, 'SOS endpoint returns HTTP 201');
    assert(sosRes.body.simulated === true, 'SOS indicates simulated: true');

    // TEST 9: Demo Exit & Session Destruction
    console.log('\n--- Test 9: POST /api/auth/demo-exit ---');
    const exitRes = await request({
      hostname: 'localhost',
      port: PORT,
      path: '/api/auth/demo-exit',
      method: 'POST',
      headers: authHeaders
    });

    assert(exitRes.status === 200, 'Demo exit endpoint returns HTTP 200');
    assert(exitRes.body.success === true, 'Demo exit indicates success: true');

    // Verify session is invalidated
    const verifyMeRes = await request({
      hostname: 'localhost',
      port: PORT,
      path: '/api/auth/session/me',
      method: 'GET',
      headers: { 'Cookie': cookies }
    });

    assert(!verifyMeRes.body.authenticated, 'Subsequent request confirms session invalidated (authenticated: false)');

    console.log('\n======================================================');
    console.log(`📊 Demo Test Results: ${passedTests} Passed, ${failedTests} Failed`);
    console.log('======================================================\n');

    if (serverProc) {
      serverProc.kill();
    }
    process.exit(failedTests > 0 ? 1 : 0);
  } catch (err) {
    console.error('Unexpected test error:', err);
    if (serverProc) {
      serverProc.kill();
    }
    process.exit(1);
  }
}

runDemoSuite();
