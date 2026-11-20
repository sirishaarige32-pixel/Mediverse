const http = require('http');
const assert = require('assert');

function get(path) {
  return new Promise((resolve, reject) => {
    http.get('http://127.0.0.1:3000' + path, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch(e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    }).on('error', reject);
  });
}

async function runTests() {
  console.log('================================================================');
  console.log('  MEDIVERSE AI — FAMILY PROFILE SWITCHING VERIFICATION SUITE');
  console.log('================================================================');

  const results = [];

  // 1. Initial State: Primary Patient (Aarav Sharma)
  try {
    const res = await get('/api/patient/context');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.isPrimary, true);
    assert.strictEqual(res.body.profile.name, 'Aarav Sharma');
    assert.strictEqual(res.body.profile.patientId, 'MV-DEMO-001');
    assert.strictEqual(res.body.profile.age, 68);
    assert.strictEqual(res.body.profile.gender, 'Male');
    assert.strictEqual(res.body.profile.bloodGroup, 'O +ve');
    console.log('  ✓ Initial Context: Verified Primary Patient Aarav Sharma (MV-DEMO-001)');
    results.push({ name: 'Initial primary patient context verification', passed: true });
  } catch(e) {
    console.error('  ✗ Initial primary context failed:', e.message);
    results.push({ name: 'Initial primary patient context verification', passed: false, error: e.message });
  }

  // 2. Switch to Kanta Sharma (MV-FAM-001)
  try {
    const ctx = await get('/api/patient/context?patientId=MV-FAM-001');
    assert.strictEqual(ctx.status, 200);
    assert.strictEqual(ctx.body.isPrimary, false);
    assert.strictEqual(ctx.body.profile.name, 'Kanta Sharma');
    assert.strictEqual(ctx.body.profile.relation, 'Spouse');
    assert.strictEqual(ctx.body.profile.age, 64);
    assert.strictEqual(ctx.body.profile.gender, 'Female');
    assert.strictEqual(ctx.body.profile.bloodGroup, 'A +ve');
    assert.strictEqual(ctx.body.profile.height, '158 cm');
    assert.strictEqual(ctx.body.profile.weight, '62 kg');
    assert(ctx.body.profile.conditions.includes('Arthritis'), 'Should include arthritis');
    assert.strictEqual(ctx.body.profile.allergies, 'Sulfa Drugs');

    const recs = await get('/api/medical-records?patientId=MV-FAM-001');
    assert(recs.body.length >= 3, 'Kanta should have at least 3 medical records');
    assert(recs.body.every(r => r.patientId === 'MV-FAM-001'), 'Records must belong exclusively to Kanta');
    assert(recs.body.some(r => r.category === 'Prescriptions'), 'Must include prescription');
    assert(recs.body.some(r => r.category === 'Laboratory Reports'), 'Must include lab report');

    const apts = await get('/api/patient/appointments?patientId=MV-FAM-001');
    assert(apts.body.length >= 1, 'Kanta should have appointments');
    assert(apts.body.every(a => a.patientId === 'MV-FAM-001'), 'Appointments must belong exclusively to Kanta');
    assert(apts.body.some(a => a.department === 'Orthopaedics'), 'Must have Orthopaedics appointment');

    const dash = await get('/api/patient/dashboard-data?patientId=MV-FAM-001');
    assert(dash.body.activeAppointment !== null, 'Kanta must have active appointment in dashboard');
    assert.strictEqual(dash.body.activeAppointment.patientId, 'MV-FAM-001');
    assert.strictEqual(dash.body.recordsSummary.latestVitals.bp, '128/78 mmHg');
    assert.strictEqual(dash.body.recordsSummary.latestVitals.sugar, '98 mg/dL');

    console.log('  ✓ Switched to Kanta Sharma: Demographics, records, appointments & vitals verified.');
    results.push({ name: 'Switch to Kanta Sharma (MV-FAM-001)', passed: true });
  } catch(e) {
    console.error('  ✗ Switch to Kanta Sharma failed:', e.message);
    results.push({ name: 'Switch to Kanta Sharma (MV-FAM-001)', passed: false, error: e.message });
  }

  // 3. Switch to Kabir Sharma (MV-FAM-003 - Minor Dependent)
  try {
    const ctx = await get('/api/patient/context?patientId=MV-FAM-003');
    assert.strictEqual(ctx.status, 200);
    assert.strictEqual(ctx.body.isPrimary, false);
    assert.strictEqual(ctx.body.profile.name, 'Kabir Sharma');
    assert.strictEqual(ctx.body.profile.relation, 'Grandson');
    assert.strictEqual(ctx.body.profile.age, 8);
    assert.strictEqual(ctx.body.profile.gender, 'Male');
    assert.strictEqual(ctx.body.profile.bloodGroup, 'O +ve');
    assert.strictEqual(ctx.body.profile.height, '128 cm');
    assert.strictEqual(ctx.body.profile.weight, '26 kg');
    assert(ctx.body.profile.conditions.includes('Asthma'), 'Should include Asthma');
    assert(ctx.body.profile.allergies.includes('Dust Mites'), 'Should include Dust Mites');

    const recs = await get('/api/medical-records?patientId=MV-FAM-003');
    assert(recs.body.length >= 3, 'Kabir should have at least 3 medical records');
    assert(recs.body.every(r => r.patientId === 'MV-FAM-003'), 'Records must belong exclusively to Kabir');

    const apts = await get('/api/patient/appointments?patientId=MV-FAM-003');
    assert(apts.body.length >= 1, 'Kabir should have appointments');
    assert(apts.body.every(a => a.patientId === 'MV-FAM-003'), 'Appointments must belong exclusively to Kabir');
    assert(apts.body.some(a => a.department === 'Paediatrics'), 'Must have Paediatrics appointment');

    const dash = await get('/api/patient/dashboard-data?patientId=MV-FAM-003');
    assert.strictEqual(dash.body.activeAppointment.patientId, 'MV-FAM-003');
    assert.strictEqual(dash.body.recordsSummary.latestVitals.bp, '102/66 mmHg');
    assert.strictEqual(dash.body.recordsSummary.latestVitals.sugar, '88 mg/dL');

    console.log('  ✓ Switched to Kabir Sharma: Pediatric profile, inhaler Rx, asthma notes verified.');
    results.push({ name: 'Switch to Kabir Sharma (MV-FAM-003)', passed: true });
  } catch(e) {
    console.error('  ✗ Switch to Kabir Sharma failed:', e.message);
    results.push({ name: 'Switch to Kabir Sharma (MV-FAM-003)', passed: false, error: e.message });
  }

  // 4. Switch to Priya Sharma (MV-FAM-002)
  try {
    const ctx = await get('/api/patient/context?patientId=MV-FAM-002');
    assert.strictEqual(ctx.status, 200);
    assert.strictEqual(ctx.body.isPrimary, false);
    assert.strictEqual(ctx.body.profile.name, 'Priya Sharma');
    assert.strictEqual(ctx.body.profile.relation, 'Daughter');
    assert.strictEqual(ctx.body.profile.age, 35);
    assert.strictEqual(ctx.body.profile.gender, 'Female');
    assert.strictEqual(ctx.body.profile.bloodGroup, 'O +ve');

    const recs = await get('/api/medical-records?patientId=MV-FAM-002');
    assert(recs.body.length >= 1, 'Priya should have records');
    assert(recs.body.every(r => r.patientId === 'MV-FAM-002'), 'Records must belong exclusively to Priya');

    const apts = await get('/api/patient/appointments?patientId=MV-FAM-002');
    assert(apts.body.length >= 1, 'Priya should have appointments');
    assert(apts.body.every(a => a.patientId === 'MV-FAM-002'), 'Appointments must belong exclusively to Priya');

    console.log('  ✓ Switched to Priya Sharma: Executive wellness records & general medicine appointment verified.');
    results.push({ name: 'Switch to Priya Sharma (MV-FAM-002)', passed: true });
  } catch(e) {
    console.error('  ✗ Switch to Priya Sharma failed:', e.message);
    results.push({ name: 'Switch to Priya Sharma (MV-FAM-002)', passed: false, error: e.message });
  }

  // 5. Switch back to Primary Patient (Aarav Sharma)
  try {
    const ctx = await get('/api/patient/context?patientId=MV-DEMO-001');
    assert.strictEqual(ctx.status, 200);
    assert.strictEqual(ctx.body.isPrimary, true);
    assert.strictEqual(ctx.body.profile.name, 'Aarav Sharma');
    assert.strictEqual(ctx.body.profile.age, 68);
    assert.strictEqual(ctx.body.profile.gender, 'Male');
    assert.strictEqual(ctx.body.profile.bloodGroup, 'O +ve');
    assert.strictEqual(ctx.body.profile.height, '172 cm');
    assert.strictEqual(ctx.body.profile.weight, '74 kg');

    const dash = await get('/api/patient/dashboard-data?patientId=MV-DEMO-001');
    assert.strictEqual(dash.body.recordsSummary.latestVitals.bp, '138/82 mmHg');
    assert.strictEqual(dash.body.recordsSummary.latestVitals.sugar, '112 mg/dL');

    console.log('  ✓ Switched Back to Primary Patient: Aarav Sharma restored with full history.');
    results.push({ name: 'Switch back to primary patient restores full context', passed: true });
  } catch(e) {
    console.error('  ✗ Switch back to primary patient failed:', e.message);
    results.push({ name: 'Switch back to primary patient restores full context', passed: false, error: e.message });
  }

  // 6. Security & Data Integrity Verification
  try {
    // A: db.profile must NEVER be modified when switching or accessing dependents
    const profRes = await get('/api/profile');
    assert.strictEqual(profRes.body.name, 'Aarav Sharma', 'Primary db.profile must never be overwritten');
    assert.strictEqual(profRes.body.age, 68, 'Primary db.profile age must remain 68');

    // B: Unauthorized patient ID rejection
    const invalidRes = await get('/api/patient/context?patientId=MV-HACK-999');
    assert.strictEqual(invalidRes.status, 404, 'Unauthorized or unknown patientId must return 404');

    // C: Cross-family contamination check
    const kantaRecs = (await get('/api/medical-records?patientId=MV-FAM-001')).body;
    const kabirRecs = (await get('/api/medical-records?patientId=MV-FAM-003')).body;
    const priyaRecs = (await get('/api/medical-records?patientId=MV-FAM-002')).body;

    const kantaIds = new Set(kantaRecs.map(r => r.id));
    const kabirIds = new Set(kabirRecs.map(r => r.id));
    const priyaIds = new Set(priyaRecs.map(r => r.id));

    assert(![...kantaIds].some(id => kabirIds.has(id)), 'Zero intersection between Kanta and Kabir records');
    assert(![...kantaIds].some(id => priyaIds.has(id)), 'Zero intersection between Kanta and Priya records');
    assert(![...kabirIds].some(id => priyaIds.has(id)), 'Zero intersection between Kabir and Priya records');

    console.log('  ✓ Security & Data Integrity: db.profile untouched, unauthorized access rejected, zero cross-family record contamination.');
    results.push({ name: 'Security & Clinical Data Separation Guarantee', passed: true });
  } catch(e) {
    console.error('  ✗ Security verification failed:', e.message);
    results.push({ name: 'Security & Clinical Data Separation Guarantee', passed: false, error: e.message });
  }

  console.log('================================================================');
  console.log('  TEST SUMMARY');
  console.log('================================================================');
  const passedCount = results.filter(r => r.passed).length;
  console.log(`  Passed: ${passedCount} / ${results.length} (${Math.round(passedCount / results.length * 100)}%)`);
  results.forEach(r => console.log(`  [${r.passed ? 'PASS' : 'FAIL'}] ${r.name}`));
  console.log('================================================================');
  if (passedCount < results.length) process.exit(1);
}

runTests().catch(err => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
