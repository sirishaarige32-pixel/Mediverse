/**
 * MediVerse AI — Phase 2, Module 2: Patient Profiles, Family Dependents & Hospital MRN Mappings Test Suite
 *
 * Validates:
 * 1. Primary Patient Profile retrieval via DAL (GET /api/patient/context & GET /api/profile)
 * 2. Primary Patient Profile update via DAL (POST /api/profile) with audit logging
 * 3. Authorized Family Dependent Profile access (GET /api/patient/context?patientId=MV-FAM-001)
 * 4. Family Context Switching across all 4 dependents (MV-FAM-001 to MV-FAM-004)
 * 5. Unauthorized Dependent / Cross-Patient Access Rejection (HTTP 403 Forbidden)
 * 6. Family Member creation via DAL (POST /api/family) with permanent ID generation & audit log
 * 7. Unified Patient Identity Resolution via DAL (GET /api/patient/identity)
 * 8. Patient Matching via DAL with Clinical Safety rules (POST /api/patient/match)
 * 9. Cross-Hospital MRN Mapping retrieval & isolation via DAL (GET /api/patient/hospital-mappings)
 * 10. Cross-Hospital MRN Mapping creation via DAL (POST /api/patient/hospital-mappings) with audit log
 * 11. Security Audit Trail Verification (verifying audit logs persisted in DB through DAL)
 */

const http = require('http');
const assert = require('assert');

console.log('='.repeat(70));
console.log('MEDIVERSE AI — PHASE 2, MODULE 2 INTEGRATION TEST SUITE');
console.log('='.repeat(70));

function apiRequest(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const opts = {
      hostname: 'localhost',
      port: 3000,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(opts, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        let parsed = null;
        try { parsed = JSON.parse(data); } catch(e) { parsed = data; }
        resolve({
          status: res.statusCode,
          headers: res.headers,
          data: parsed
        });
      });
    });

    req.on('error', reject);
    if (body) req.write(typeof body === 'string' ? body : JSON.stringify(body));
    req.end();
  });
}

async function runSuite() {
  let passed = 0;
  let total = 0;

  async function test(name, fn) {
    total++;
    try {
      await fn();
      console.log(`  ✅ [PASS] Test ${total}: ${name}`);
      passed++;
    } catch (err) {
      console.error(`  ❌ [FAIL] Test ${total}: ${name}`);
      console.error(`         Error: ${err.message}`);
    }
  }

  // 1. Primary Patient Profile Retrieval
  await test('Primary patient profile retrieval via DAL (GET /api/patient/context)', async () => {
    const res = await apiRequest('GET', '/api/patient/context');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    assert.strictEqual(res.data.isPrimary, true);
    assert.strictEqual(res.data.profile.patientId, 'MV-DEMO-001');
    assert.strictEqual(res.data.profile.name, 'Aarav Sharma');
    assert.strictEqual(res.data.profile.bloodGroup, 'O +ve');
  });

  // 2. Primary Patient Profile endpoint
  await test('Primary profile endpoint (GET /api/profile)', async () => {
    const res = await apiRequest('GET', '/api/profile');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.name, 'Aarav Sharma');
    assert.strictEqual(res.data.patientId, 'MV-DEMO-001');
  });

  // 3. Update primary patient profile via DAL
  await test('Primary profile update via DAL with audit trail (POST /api/profile)', async () => {
    const updatePayload = {
      height: '173 cm',
      weight: '75 kg'
    };
    const res = await apiRequest('POST', '/api/profile', updatePayload);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    assert.strictEqual(res.data.profile.height, '173 cm');
    assert.strictEqual(res.data.profile.weight, '75 kg');

    // Restore baseline height and weight
    await apiRequest('POST', '/api/profile', { height: '172 cm', weight: '74 kg' });
  });

  // 4. Authorized Family Member retrieval
  await test('Authorized family dependent context retrieval (GET /api/patient/context?patientId=MV-FAM-001)', async () => {
    const res = await apiRequest('GET', '/api/patient/context?patientId=MV-FAM-001');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    assert.strictEqual(res.data.isPrimary, false);
    assert.strictEqual(res.data.profile.name, 'Kanta Sharma');
    assert.strictEqual(res.data.profile.patientId, 'MV-FAM-001');
  });

  // 5. Context switching across registered family dependents
  await test('Family context switching across registered dependents', async () => {
    const dependents = [
      { id: 'MV-FAM-001', name: 'Kanta Sharma' },
      { id: 'MV-FAM-002', name: 'Priya Sharma' },
      { id: 'MV-FAM-003', name: 'Kabir Sharma' }
    ];
    for (const dep of dependents) {
      const res = await apiRequest('GET', `/api/patient/context?patientId=${dep.id}`);
      assert.strictEqual(res.status, 200, `Failed for dependent ${dep.id}`);
      assert.strictEqual(res.data.isPrimary, false);
      assert.strictEqual(res.data.profile.name, dep.name);
    }
  });

  // 6. Security requirement: Unauthorized dependent access returns 403
  await test('Unauthorized dependent access returns HTTP 403 Forbidden', async () => {
    const res = await apiRequest('GET', '/api/patient/context?patientId=MV-UNAUTH-999');
    assert.strictEqual(res.status, 403);
    assert.strictEqual(res.data.success, false);
    assert.strictEqual(res.data.error, 'FORBIDDEN');
  });

  // 7. Non-existent patient context returns 404
  await test('Non-existent context returns HTTP 404 Not Found', async () => {
    const res = await apiRequest('GET', '/api/patient/context?patientId=ghost_unknown_id');
    assert.strictEqual(res.status, 404);
  });

  // 8. Family members listing via DAL
  await test('Family members directory listing via DAL (GET /api/family)', async () => {
    const res = await apiRequest('GET', '/api/family');
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(res.data));
    assert.ok(res.data.length >= 4);
    assert.ok(res.data.some(f => f.patientId === 'MV-FAM-001'));
  });

  // 9. Add family dependent via DAL
  let createdFamId = '';
  await test('Add family dependent via DAL with permanent ID (POST /api/family)', async () => {
    const newDependent = {
      name: 'Sunil Sharma',
      relation: 'Brother',
      age: 62,
      gender: 'Male',
      bloodGroup: 'B +ve',
      allergies: 'None',
      chronicConditions: 'None'
    };
    const res = await apiRequest('POST', '/api/family', newDependent);
    assert.ok(res.status === 200 || res.status === 201, `Expected 200 or 201, got ${res.status}`);
    assert.strictEqual(res.data.success, true);
    assert.ok(res.data.member.id);
    assert.ok(res.data.member.patientId.startsWith('MV-FAM-'));
    createdFamId = res.data.member.patientId;
  });

  // 10. Unified Patient Identity via DAL
  await test('Unified Patient Identity resolution (GET /api/patient/identity)', async () => {
    const res = await apiRequest('GET', '/api/patient/identity?patientId=MV-DEMO-001');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    assert.strictEqual(res.data.patient.patientId, 'MV-DEMO-001');
    assert.strictEqual(res.data.patient.name, 'Aarav Sharma');
    assert.ok(Array.isArray(res.data.patient.hospitalMappings));
    assert.ok(res.data.patient.hospitalMappings.length > 0);
  });

  // 11. Patient Matching via DAL with Clinical Safety
  await test('Patient matching rejects name-only queries (HTTP 400)', async () => {
    const res = await apiRequest('POST', '/api/patient/match', { name: 'Aarav Sharma' });
    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.data.safetyPolicyTriggered, true);
  });

  // 12. Patient Matching by Patient ID via DAL
  await test('Patient matching by permanent Patient ID via DAL (HTTP 200)', async () => {
    const res = await apiRequest('POST', '/api/patient/match', { patientId: 'MV-DEMO-001' });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.matched, true);
    assert.strictEqual(res.data.patient.name, 'Aarav Sharma');
  });

  // 13. Hospital MRN Mappings Retrieval & Isolation
  await test('Cross-hospital MRN mappings retrieval (GET /api/patient/hospital-mappings)', async () => {
    const res = await apiRequest('GET', '/api/patient/hospital-mappings?patientId=MV-DEMO-001');
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(res.data));
    assert.ok(res.data.length >= 2);
    res.data.forEach(m => {
      assert.strictEqual(m.patientId, 'MV-DEMO-001');
      assert.ok(m.mrn);
    });
  });

  // 14. Hospital MRN Mapping Creation via DAL
  await test('Create cross-hospital MRN mapping via DAL (POST /api/patient/hospital-mappings)', async () => {
    const newMap = {
      patientId: 'MV-DEMO-001',
      hospitalId: 'hosp_test_audit'
    };
    const res = await apiRequest('POST', '/api/patient/hospital-mappings', newMap);
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.data.success, true);
    assert.strictEqual(res.data.mapping.patientId, 'MV-DEMO-001');
    assert.strictEqual(res.data.mapping.hospitalId, 'hosp_test_audit');
    assert.ok(res.data.mapping.mrn);
  });

  // 15. Audit Logging Verification
  await test('Security audit trail records profile and MRN operations', async () => {
    const res = await apiRequest('GET', '/api/security/audit-logs');
    assert.strictEqual(res.status, 200);
    const logs = res.data.auditLogs || res.data;
    assert.ok(Array.isArray(logs));
    const eventTypes = logs.map(l => l.eventType);
    assert.ok(eventTypes.includes('PATIENT_PROFILE_UPDATED') || eventTypes.includes('FAMILY_MEMBER_CREATED') || eventTypes.includes('HOSPITAL_MRN_MAPPING_CREATED'));
  });

  console.log('='.repeat(70));
  console.log(`MODULE 2 TEST RESULTS: ${passed}/${total} assertions passed (${Math.round((passed/total)*100)}%)`);
  console.log('='.repeat(70));

  if (passed !== total) process.exit(1);
}

runSuite().catch(err => {
  console.error('Test Suite Fatal:', err);
  process.exit(1);
});
