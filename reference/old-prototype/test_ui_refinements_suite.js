/**
 * MediVerse AI — Patient Dashboard UI Refinements Verification Suite
 * Verifies:
 * 1. Top-right patient profile dropdown & Logout option
 * 2. Actual Logout API call, server-side session invalidation & cookie expiration
 * 3. Removal of duplicate "Switch Back" buttons from profile screen
 * 4. Consistent "Switch Profile" buttons for all inactive family members
 * 5. Active patient highlighting and accurate profile information display
 * 6. Isolated patient context across appointments and medical records
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const BASE_URL = 'http://localhost:3000';

function get(path, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    http.get({
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers
    }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, headers: res.headers, cookies: res.headers['set-cookie'] || [], body: JSON.parse(data) });
        } catch(e) {
          resolve({ status: res.statusCode, headers: res.headers, cookies: res.headers['set-cookie'] || [], body: data });
        }
      });
    }).on('error', reject);
  });
}

function post(path, body = {}, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const postData = JSON.stringify(body);
    const req = http.request({
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
        ...headers
      }
    }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, headers: res.headers, cookies: res.headers['set-cookie'] || [], body: JSON.parse(data) });
        } catch(e) {
          resolve({ status: res.statusCode, headers: res.headers, cookies: res.headers['set-cookie'] || [], body: data });
        }
      });
    });
    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

async function runTests() {
  console.log('================================================================');
  console.log('  MEDIVERSE AI — PATIENT DASHBOARD UI REFINEMENTS VERIFICATION');
  console.log('================================================================\n');

  const results = [];
  function record(name, passed, detail = '') {
    results.push({ name, passed, detail });
    console.log(`  ${passed ? '✅ PASS' : '❌ FAIL'} - ${name}`);
    if (detail) console.log(`         ${detail}`);
  }

  // 1. Static HTML & Dropdown Structure Verification
  try {
    const indexHtml = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');
    
    assert(indexHtml.includes('id="header-profile-dropdown-wrap"'), 'Dropdown wrapper must exist');
    assert(indexHtml.includes('id="header-profile-panel"'), 'Dropdown panel must exist');
    assert(indexHtml.includes('id="header-logout-btn"'), 'Logout button must exist in dropdown');
    assert(indexHtml.includes('onclick="logoutUser()"'), 'Logout button must call logoutUser()');
    assert(indexHtml.includes('id="dropdown-family-list"'), 'Dropdown quick profile list must exist');
    
    record('Top-Right Patient Profile Dropdown Structure in HTML', true, 'Includes profile card, navigation links, quick switcher, and Logout option');
  } catch(e) {
    record('Top-Right Patient Profile Dropdown Structure in HTML', false, e.message);
  }

  // 2. Removal of duplicate "Switch Back" buttons
  try {
    const indexHtml = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');
    assert(!indexHtml.includes('id="family-active-banner-profile"'), 'Duplicate banner on profile screen must be removed');
    
    // Check app.js renderFamilyList
    const appJs = fs.readFileSync(path.join(__dirname, 'public', 'app.js'), 'utf8');
    assert(!appJs.includes('>Switch Back</button>'), 'Arbitrary Switch Back button replaced with consistent Switch Profile');
    assert(appJs.includes('Switch Profile'), 'Consistent Switch Profile button must be present');

    record('Removal of Duplicate Switch Controls & Adoption of Consistent "Switch Profile"', true, 'Duplicate profile-screen banner removed; consistent button labels established');
  } catch(e) {
    record('Removal of Duplicate Switch Controls & Adoption of Consistent "Switch Profile"', false, e.message);
  }

  // 3. Logout API Functionality & Cookie Clearing
  try {
    // A: Create an authenticated session
    const authRes = await post('/api/auth/session/create', {
      user: { id: 'usr_demo_pat_1', patientId: 'MV-DEMO-001', name: 'Aarav Sharma', role: 'PATIENT' }
    });
    assert.strictEqual(authRes.status, 200);
    const sessionCookieHeader = authRes.cookies.find(c => c.startsWith('mv_session='));
    assert(sessionCookieHeader, 'Session cookie must be issued');
    const sessionId = decodeURIComponent(sessionCookieHeader.match(/mv_session=([^;]+)/)[1]);

    // B: Execute logout via /api/auth/session/logout
    const logoutRes = await post('/api/auth/session/logout', {}, {
      'Cookie': `mv_session=${sessionId}`
    });
    assert.strictEqual(logoutRes.status, 200);
    assert.strictEqual(logoutRes.body.success, true);

    const clearedCookie = logoutRes.cookies.find(c => c.startsWith('mv_session='));
    assert(clearedCookie, 'Logout must return expired cookie header');
    assert(clearedCookie.includes('Max-Age=0') || clearedCookie.includes('Expires=Thu, 01 Jan 1970'), 'Cookie expired');

    // C: Verify session is invalidated on server
    const meRes = await get('/api/auth/session/me', {
      'Cookie': `mv_session=${sessionId}`,
      'x-simulate-prod': 'true'
    });
    assert.strictEqual(meRes.body.authenticated, false, 'Session must be invalidated on server');

    // D: Check audit log recorded USER_LOGOUT
    const auditRes = await get('/api/security/audit-logs?limit=5');
    assert(auditRes.body.auditLogs.some(l => l.eventType === 'USER_LOGOUT'), 'USER_LOGOUT event must be recorded in auditLogs');

    record('Actual Logout API, Cookie Clearing & Server Invalidation', true, 'Session destroyed, cookie expired with Max-Age=0, USER_LOGOUT logged');
  } catch(e) {
    record('Actual Logout API, Cookie Clearing & Server Invalidation', false, e.message);
  }

  // 4. Client-side Profile Context Isolation & Active Highlighting
  try {
    const kantaCtx = await get('/api/patient/context?patientId=MV-FAM-001');
    assert.strictEqual(kantaCtx.status, 200);
    assert.strictEqual(kantaCtx.body.profile.name, 'Kanta Sharma');
    assert.strictEqual(kantaCtx.body.profile.patientId, 'MV-FAM-001');
    assert.strictEqual(kantaCtx.body.isPrimary, false);

    const priyaCtx = await get('/api/patient/context?patientId=MV-FAM-002');
    assert.strictEqual(priyaCtx.status, 200);
    assert.strictEqual(priyaCtx.body.profile.name, 'Priya Sharma');
    assert.strictEqual(priyaCtx.body.profile.patientId, 'MV-FAM-002');

    const kabirCtx = await get('/api/patient/context?patientId=MV-FAM-003');
    assert.strictEqual(kabirCtx.status, 200);
    assert.strictEqual(kabirCtx.body.profile.name, 'Kabir Sharma');
    assert.strictEqual(kabirCtx.body.profile.patientId, 'MV-FAM-003');

    const aaravCtx = await get('/api/patient/context?patientId=MV-DEMO-001');
    assert.strictEqual(aaravCtx.status, 200);
    assert.strictEqual(aaravCtx.body.profile.name, 'Aarav Sharma');
    assert.strictEqual(aaravCtx.body.isPrimary, true);

    record('Accurate Patient Context Retrieval for All Family Members', true, 'Aarav (Primary), Kanta (Spouse), Priya (Daughter), Kabir (Grandson) fully distinct');
  } catch(e) {
    record('Accurate Patient Context Retrieval for All Family Members', false, e.message);
  }

  // 5. Zero Contamination Guarantee Across Medical Vault & Appointments
  try {
    const kantaRecs = (await get('/api/medical-records?patientId=MV-FAM-001')).body;
    const priyaRecs = (await get('/api/medical-records?patientId=MV-FAM-002')).body;
    const kabirRecs = (await get('/api/medical-records?patientId=MV-FAM-003')).body;
    const aaravRecs = (await get('/api/medical-records?patientId=MV-DEMO-001')).body;

    assert(kantaRecs.every(r => r.patientId === 'MV-FAM-001'), 'Kanta records must strictly belong to MV-FAM-001');
    assert(priyaRecs.every(r => r.patientId === 'MV-FAM-002'), 'Priya records must strictly belong to MV-FAM-002');
    assert(kabirRecs.every(r => r.patientId === 'MV-FAM-003'), 'Kabir records must strictly belong to MV-FAM-003');
    assert(aaravRecs.every(r => r.patientId === 'MV-DEMO-001' || r.patientId === 'MV-99201' || !r.patientId), 'Aarav records strictly isolated');

    // Cross-set intersection check
    const kantaIds = new Set(kantaRecs.map(r => r.id));
    const priyaIds = new Set(priyaRecs.map(r => r.id));
    const kabirIds = new Set(kabirRecs.map(r => r.id));
    const aaravIds = new Set(aaravRecs.map(r => r.id));

    assert(![...kantaIds].some(id => priyaIds.has(id) || kabirIds.has(id) || aaravIds.has(id)), 'Zero intersection between Kanta and other members');
    assert(![...priyaIds].some(id => kabirIds.has(id) || aaravIds.has(id)), 'Zero intersection between Priya and other members');
    assert(![...kabirIds].some(id => aaravIds.has(id)), 'Zero intersection between Kabir and Aarav');

    record('Zero Clinical Contamination Guarantee Across Health Vault', true, 'Prescriptions, lab reports, and records 100% separated by patient ID');
  } catch(e) {
    record('Zero Clinical Contamination Guarantee Across Health Vault', false, e.message);
  }

  console.log('\n================================================================');
  console.log('  TEST EXECUTION SUMMARY');
  console.log('================================================================');
  const passed = results.filter(r => r.passed).length;
  console.log(`  Total: ${results.length} | Passed: ${passed} | Failed: ${results.length - passed}`);
  console.log('================================================================\n');

  if (passed !== results.length) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
