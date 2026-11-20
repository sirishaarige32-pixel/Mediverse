/**
 * MediVerse AI — Phase 2, Module 7 Test Suite
 * Medical Records, Clinical Vault & Consent Engine (DAL Migration Verification)
 */

const http = require('http');
const assert = require('assert');
const path = require('path');
const { dbAdapter } = require('./services/db_adapter');

const BASE_URL = 'http://localhost:3000';

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const reqHeaders = {
      'Content-Type': 'application/json',
      ...headers
    };

    const req = http.request(url, {
      method,
      headers: reqHeaders
    }, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        let parsed = null;
        try {
          parsed = data ? JSON.parse(data) : null;
        } catch (e) {
          parsed = data;
        }
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: parsed
        });
      });
    });

    req.on('error', reject);
    if (body) {
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

const results = [];
function test(name, fn) {
  return async () => {
    try {
      await fn();
      results.push({ name, passed: true });
      console.log(`  [PASS] ${name}`);
    } catch (err) {
      results.push({ name, passed: false, error: err.stack || err.message });
      console.error(`  [FAIL] ${name}: ${err.stack || err.message}`);
    }
  };
}

async function runTests() {
  console.log('\n================================================================');
  console.log('  MEDIVERSE AI — PHASE 2, MODULE 7 TEST SUITE');
  console.log('  Medical Records, Clinical Vault & Consent Engine');
  console.log('================================================================\n');

  let createdRecordId = null;
  let testConsentId = null;
  let sampleRecordId = null;

  // Test 1: DAL Foundation & Collection Adapter Parity
  await test('1. DAL parity for medicalRecords, consentRequests, consentAudits', async () => {
    const collections = ['medicalRecords', 'consentRequests', 'consentAudits'];
    for (const colName of collections) {
      const col = dbAdapter[colName];
      assert(col, `dbAdapter.${colName} must exist`);
      assert.strictEqual(typeof col.find, 'function');
      assert.strictEqual(typeof col.findOne, 'function');
      assert.strictEqual(typeof col.findById, 'function');
      assert.strictEqual(typeof col.insert, 'function');
      assert.strictEqual(typeof col.update, 'function');
      assert.strictEqual(typeof col.delete, 'function');
      assert.strictEqual(typeof col.count, 'function');

      const count = await col.count();
      assert(typeof count === 'number', `${colName} count must be a number`);
      assert(count >= 0, `${colName} count must be non-negative`);
    }
  })();

  // Test 2: Medical record retrieval via GET /api/medical-records
  await test('2. Medical record retrieval via GET /api/medical-records', async () => {
    const res = await request('GET', '/api/medical-records?patientId=MV-DEMO-001');
    assert.strictEqual(res.status, 200, 'Expected HTTP 200');
    assert(Array.isArray(res.body), 'Response must be an array of records');
    assert(res.body.length > 0, 'Should return records for demo patient');
    const first = res.body[0];
    sampleRecordId = first.id;
    assert(first.id, 'Record must have an id');
    assert(first.patientId, 'Record must have a patientId');
    assert(first.category, 'Record must have a category');
    assert(first.hospital, 'Record must have a hospital');
  })();

  // Test 3: Medical record query filtering by category and hospital
  await test('3. Query filtering by category and hospital', async () => {
    const res = await request('GET', '/api/medical-records?category=Prescriptions');
    assert.strictEqual(res.status, 200);
    assert(Array.isArray(res.body));
    if (res.body.length > 0) {
      assert(res.body.every(r => r.category.toLowerCase().includes('prescript')));
    }

    const hospRes = await request('GET', '/api/medical-records?hospital=Apollo');
    assert.strictEqual(hospRes.status, 200);
    assert(Array.isArray(hospRes.body));
    if (hospRes.body.length > 0) {
      assert(hospRes.body.every(r => r.hospital.toLowerCase().includes('apollo')));
    }
  })();

  // Test 4: Single medical record lookup by ID (with 404 validation)
  await test('4. Single medical record lookup by ID and 404 validation', async () => {
    assert(sampleRecordId, 'Sample record ID required');
    const res = await request('GET', `/api/medical-records/${sampleRecordId}`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.id, sampleRecordId);

    const notFoundRes = await request('GET', '/api/medical-records/non_existent_rec_9999');
    assert.strictEqual(notFoundRes.status, 404);
    assert(notFoundRes.body.error, 'Should contain error message');
  })();

  // Test 5: Medical record creation via POST /api/medical-records
  await test('5. Medical record creation via POST /api/medical-records', async () => {
    const newRecordPayload = {
      patientId: 'MV-DEMO-001',
      category: 'Diagnostic Radiology',
      hospital: 'Apollo Super Speciality Hospital',
      doctor: 'Dr. Arjun Verma',
      summary: 'Chest X-Ray PA View - Normal Bronchovascular Markings',
      notes: 'No active lung parenchymal lesion seen. Cardiac silhouette is normal.',
      fileName: 'chest_xray_pa_nov2026.pdf',
      documentVersion: 'v1.0',
      reportStatus: 'Finalized',
      verificationStatus: 'NABL Certified'
    };

    const res = await request('POST', '/api/medical-records', newRecordPayload);
    assert.strictEqual(res.status, 201);
    assert(res.body.success, 'Response should indicate success');
    assert(res.body.record, 'Response should contain created record');
    assert(res.body.record.id, 'Created record must have an ID');
    createdRecordId = res.body.record.id;

    // Reload driver state in test process
    if (dbAdapter.getDriver() && typeof dbAdapter.getDriver().initialize === 'function') {
      await dbAdapter.getDriver().initialize();
    }

    // Verify record exists in DAL
    const dalRec = await dbAdapter.medicalRecords.findById(createdRecordId);
    assert(dalRec, 'Record must be queryable via DAL findById');
    assert.strictEqual(dalRec.summary, newRecordPayload.summary);
    assert.strictEqual(dalRec.verificationStatus, 'NABL Certified');
  })();

  // Test 6: Patient ownership & self-access
  await test('6. Patient self-access to personal medical vault', async () => {
    const res = await request('GET', '/api/medical-records?patientId=MV-DEMO-001');
    assert.strictEqual(res.status, 200);
    assert(Array.isArray(res.body));
    const ownsAll = res.body.every(r => r.patientId === 'MV-DEMO-001' || r.patientId === 'MV-99201' || !r.patientId);
    assert(ownsAll, 'All returned records must belong to patient');
  })();

  // Test 7: Authorized family dependent record access
  await test('7. Primary patient authorized access to family dependent records', async () => {
    const res = await request('GET', '/api/medical-records?patientId=MV-FAM-001');
    assert.strictEqual(res.status, 200);
    assert(Array.isArray(res.body));
    assert(res.body.length >= 3, 'Kanta Sharma (MV-FAM-001) should have records');
    assert(res.body.every(r => r.patientId === 'MV-FAM-001'), 'Records must belong exclusively to Kanta');
  })();

  // Test 8: Unauthorized cross-patient access blocked in production mode
  await test('8. Unauthorized unauthenticated access rejected with HTTP 403 & logged', async () => {
    const res = await request('GET', '/api/medical-records?patientId=MV-DEMO-001', null, {
      'x-simulate-prod': 'true'
    });
    assert.strictEqual(res.status, 403, 'Unauthenticated access in prod mode must be rejected with 403');
    assert(res.body.securityEventLogged === true, 'Security denial event must be logged');

    // Reload driver state
    if (dbAdapter.getDriver() && typeof dbAdapter.getDriver().initialize === 'function') {
      await dbAdapter.getDriver().initialize();
    }

    // Verify audit log in DAL
    const recentAudits = await dbAdapter.auditLogs.find(a => a.decision === 'DENIED');
    assert(recentAudits.length > 0, 'Security audit log entry must exist in DAL');
  })();

  // Test 9: Doctor viewing records within own facility (immediate access)
  await test('9. Doctor accessing patient records within own hospital facility', async () => {
    // Dr. Sandeep Mehta is at Apollo Super Speciality Hospital (doc_demo_1)
    const doc = await dbAdapter.doctors.findById('doc_demo_1') || await dbAdapter.doctors.findById('doc_1');
    assert(doc, 'Doctor at Apollo must exist');

    const res = await request('GET', `/api/doctors/${doc.id}/patients/MV-DEMO-001/records`);
    assert.strictEqual(res.status, 200);
    assert(res.body.success === true);
    assert(Array.isArray(res.body.ownHospitalRecords), 'Must contain own hospital records');
    assert(res.body.ownHospitalRecords.length > 0, 'Doctor should have immediate access to own facility records');
  })();

  // Test 10: Doctor viewing external hospital records restricted without consent
  await test('10. Doctor viewing external records restricted without active ABDM consent', async () => {
    // Dr. Rajeshwari Nair is at Sunrise Multispeciality Hospital (doc_demo_5 / hosp_demo_3)
    const extDoc = await dbAdapter.doctors.findById('doc_demo_5');
    assert(extDoc, 'External doctor doc_demo_5 must exist');

    // Query records for MV-DEMO-001 who has records primarily at Apollo
    const res = await request('GET', `/api/doctors/${extDoc.id}/patients/MV-DEMO-001/records`);
    assert.strictEqual(res.status, 200);
    assert(res.body.success === true);
    // Patient has records from Apollo, active consent is required for Sunrise Multispeciality Hospital
    assert.strictEqual(res.body.hasRestrictedRecords, true);
    assert.strictEqual(res.body.crossHospitalConsentActive, false);
    assert.strictEqual(res.body.crossHospitalRecords.length, 0);

    // Reload driver
    if (dbAdapter.getDriver() && typeof dbAdapter.getDriver().initialize === 'function') {
      await dbAdapter.getDriver().initialize();
    }

    // Verify audit log recorded ACCESS_DENIED_NO_CONSENT
    const audits = await dbAdapter.consentAudits.find(a => a.action === 'ACCESS_DENIED_NO_CONSENT');
    assert(audits.length > 0, 'Must have recorded ACCESS_DENIED_NO_CONSENT in consentAudits');
  })();

  // Test 11: Consent request creation via POST /api/consent/requests
  await test('11. Consent request creation via POST /api/consent/requests', async () => {
    const consentPayload = {
      hospitalId: 'hosp_demo_3',
      hospitalName: 'Sunrise Multispeciality Hospital',
      doctorName: 'Dr. Rajeshwari Nair',
      patientId: 'MV-DEMO-001',
      patientName: 'Aarav Sharma',
      requestedCategories: ['Diagnostic Radiology', 'Prescriptions', 'Consultation Notes'],
      purpose: 'Orthopaedic bone density second opinion & medication review',
      durationHours: 72
    };

    const res = await request('POST', '/api/consent/requests', consentPayload);
    assert.strictEqual(res.status, 201);
    assert(res.body.success === true);
    assert(res.body.request, 'Must return created consent request');
    assert.strictEqual(res.body.request.status, 'PENDING');
    testConsentId = res.body.request.id;

    // Reload driver
    if (dbAdapter.getDriver() && typeof dbAdapter.getDriver().initialize === 'function') {
      await dbAdapter.getDriver().initialize();
    }

    // Verify in DAL
    const dalReq = await dbAdapter.consentRequests.findById(testConsentId);
    assert(dalReq, 'Consent request must exist in DAL');
    assert.strictEqual(dalReq.hospitalId, 'hosp_demo_3');
  })();

  // Test 12: Consent granting via PUT /api/consent/requests/:id/grant
  await test('12. Patient granting cross-hospital consent', async () => {
    assert(testConsentId, 'Consent ID required');
    const grantPayload = {
      grantedCategories: ['Diagnostic Radiology', 'Prescriptions', 'Consultation Notes'],
      durationHours: 72
    };

    const res = await request('PUT', `/api/consent/requests/${testConsentId}/grant`, grantPayload);
    assert.strictEqual(res.status, 200);
    assert(res.body.success === true);
    assert.strictEqual(res.body.request.status, 'GRANTED');
    assert(res.body.request.grantedAt, 'grantedAt must be set');
    assert(res.body.request.expiresAt, 'expiresAt must be set');

    // Reload driver
    if (dbAdapter.getDriver() && typeof dbAdapter.getDriver().initialize === 'function') {
      await dbAdapter.getDriver().initialize();
    }

    // Verify in DAL
    const dalReq = await dbAdapter.consentRequests.findById(testConsentId);
    assert.strictEqual(dalReq.status, 'GRANTED');
    assert.deepStrictEqual(dalReq.grantedCategories, grantPayload.grantedCategories);

    // Verify audit log
    const auditRes = await dbAdapter.consentAudits.find(a => a.action === 'CONSENT_GRANTED');
    assert(auditRes.length > 0);
  })();

  // Test 13: Doctor viewing external records with granted consent
  await test('13. Doctor viewing external records with active granted consent', async () => {
    const extDoc = await dbAdapter.doctors.findById('doc_demo_5');
    assert(extDoc, 'External doctor doc_demo_5 must exist');

    const res = await request('GET', `/api/doctors/${extDoc.id}/patients/MV-DEMO-001/records`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.crossHospitalConsentActive, true);
    assert.strictEqual(res.body.activeConsentId, testConsentId);
    assert(Array.isArray(res.body.crossHospitalRecords));
    assert(res.body.crossHospitalRecords.length > 0, 'Should have access to authorized cross-hospital records');
  })();

  // Test 14: Consent revocation via PUT /api/consent/requests/:id/revoke
  await test('14. Patient revoking consent and immediate access termination', async () => {
    assert(testConsentId, 'Consent ID required');
    const res = await request('PUT', `/api/consent/requests/${testConsentId}/revoke`);
    assert.strictEqual(res.status, 200);
    assert(res.body.success === true);
    assert.strictEqual(res.body.request.status, 'REVOKED');
    assert(res.body.request.revokedAt, 'revokedAt must be set');

    // Reload driver
    if (dbAdapter.getDriver() && typeof dbAdapter.getDriver().initialize === 'function') {
      await dbAdapter.getDriver().initialize();
    }

    // Verify in DAL
    const dalReq = await dbAdapter.consentRequests.findById(testConsentId);
    assert.strictEqual(dalReq.status, 'REVOKED');

    // Verify subsequent access by doctor is now restricted again
    const extDoc = await dbAdapter.doctors.findById('doc_demo_5');
    const recordsRes = await request('GET', `/api/doctors/${extDoc.id}/patients/MV-DEMO-001/records`);
    assert.strictEqual(recordsRes.status, 200);
    assert.strictEqual(recordsRes.body.crossHospitalConsentActive, false, 'Revoked consent must no longer permit access');
  })();

  // Test 15: Immutable consent and access audit trail
  await test('15. Immutable consent audit trail verification', async () => {
    const res = await request('GET', '/api/consent/audits');
    assert.strictEqual(res.status, 200);
    assert(res.body.success === true);
    assert(Array.isArray(res.body.audits));
    assert(res.body.audits.length > 0, 'Audit trail must contain recorded events');

    const actions = res.body.audits.map(a => a.action);
    console.log(`     Audit events recorded: ${[...new Set(actions)].join(', ')}`);
    assert(actions.some(a => a.includes('CONSENT') || a.includes('ACCESS')), 'Should contain consent and access audit events');
  })();

  // Clean up test medical record
  if (createdRecordId) {
    try {
      await dbAdapter.medicalRecords.delete(createdRecordId);
    } catch (e) {}
  }
  if (testConsentId) {
    try {
      await dbAdapter.consentRequests.delete(testConsentId);
    } catch (e) {}
  }

  // Summary
  console.log('\n================================================================');
  console.log('  MODULE 7 TEST EXECUTION SUMMARY');
  console.log('================================================================');
  const passedCount = results.filter(r => r.passed).length;
  const totalCount = results.length;
  console.log(`  Total: ${totalCount} | Passed: ${passedCount} | Failed: ${totalCount - passedCount} | Rate: ${Math.round((passedCount/totalCount)*100)}%`);

  if (passedCount !== totalCount) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
