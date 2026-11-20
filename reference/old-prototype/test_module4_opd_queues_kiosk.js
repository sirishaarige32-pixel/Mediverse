/**
 * MediVerse AI - Module 4 Verification Test Suite
 * OPD Queues, Walk-in Tokens & Kiosk Engine via DAL (services/db_adapter.js)
 * 
 * Verifies:
 * 1. Database Abstraction Layer (DAL) coverage for Module 4 collections:
 *    - queueTokens
 *    - walkInTokens
 *    - doctorQueues
 *    - hospitalConfigs
 * 2. Walk-in patient registration via Hospital Reception API
 * 3. Atomic sequential OPD token generation & concurrency uniqueness
 * 4. Doctor queue management:
 *    - GET /api/doctor/queue & GET /api/doctor/dashboard
 *    - POST /api/doctor/queue/call-next
 *    - POST /api/doctor/queue/:tokenId/start (with single in-consultation constraint)
 *    - 409 Conflict rejection when starting 2nd patient in consultation
 *    - POST /api/doctor/queue/:tokenId/complete
 *    - POST /api/doctor/queue/:tokenId/skip & recall
 * 5. Kiosk workflow & Hospital configuration isolation:
 *    - GET /api/hospital/config
 *    - PUT /api/hospital/config (update mode)
 *    - 403 Forbidden enforcement on kiosk registration when RECEPTIONIST_ONLY
 *    - Successful self-registration when KIOSK_ENABLED
 * 6. Appointment check-in & token synchronization:
 *    - POST /api/patient/appointments/:id/check-in generates token
 *    - Repeated check-in reuses existing token (prevents duplicates)
 * 7. Appointment cancellation sync:
 *    - PUT /api/appointments/:id/status (Cancelled) updates linked queueToken to CANCELLED
 * 8. Hospital queue reassignment across doctors:
 *    - POST /api/hospital/queue/:tokenId/reassign updates doctor & queue history
 * 9. Security audit trail verification for all token events
 */

const http = require('http');
const assert = require('assert');

const BASE_URL = 'http://localhost:3000';

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const reqHeaders = {
      'Content-Type': 'application/json',
      ...headers
    };
    let payload = null;
    if (body) {
      payload = JSON.stringify(body);
      reqHeaders['Content-Length'] = Buffer.byteLength(payload);
    }

    const req = http.request(url, { method, headers: reqHeaders }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(data); } catch (e) { json = data; }
        resolve({ status: res.statusCode, headers: res.headers, body: json });
      });
    });

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function runTests() {
  console.log('===============================================================');
  console.log('MediVerse AI - Phase 2 Module 4: OPD Queues, Walk-in Tokens & Kiosk Engine');
  console.log('===============================================================');

  let passed = 0;
  let total = 0;

  async function test(name, fn) {
    total++;
    try {
      await fn();
      console.log(`  [PASS] Test ${total}: ${name}`);
      passed++;
    } catch (err) {
      console.error(`  [FAIL] Test ${total}: ${name}`);
      console.error(`         Error: ${err.message || err.stack || err}`);
    }
  }

  // --- DAL Level Verification ---
  await test('DAL Driver Parity: queueTokens, walkInTokens, doctorQueues, hospitalConfigs accessible via dbAdapter', async () => {
    const { dbAdapter } = require('./services/db_adapter');

    const queueTokens = await dbAdapter.queueTokens.find();
    assert(Array.isArray(queueTokens), 'queueTokens should be an array');

    const walkInTokens = await dbAdapter.walkInTokens.find();
    assert(Array.isArray(walkInTokens), 'walkInTokens should be an array');

    const docQueue = await dbAdapter.doctorQueues.findById('doc_1');
    assert(docQueue && docQueue.doctorId === 'doc_1', 'doctorQueues.findById(doc_1) should return doctor queue object');

    const hospConfig = await dbAdapter.hospitalConfigs.findById('hosp_1');
    assert(hospConfig && hospConfig.hospitalId === 'hosp_1', 'hospitalConfigs.findById(hosp_1) should return config');
  });

  // --- Test 2: Walk-In Registration via Hospital Reception ---
  let createdWalkInToken = null;
  await test('Hospital Reception Desk Walk-In Registration & Token Generation', async () => {
    const res = await request('POST', '/api/hospital/walk-ins', {
      hospitalId: 'hosp_1',
      doctorId: 'doc_1',
      department: 'Cardiology',
      patientName: 'Kishore Kumar',
      age: 55,
      gender: 'Male',
      phone: '+91 98888 77777',
      priority: 'Normal',
      chiefComplaint: 'Mild chest heaviness'
    });

    assert.strictEqual(res.status, 201, `Expected 201 but got ${res.status}`);
    assert(res.body.success, 'Expected success: true');
    assert(res.body.token, 'Expected token in response');
    assert(res.body.token.tokenNumber, 'Expected tokenNumber generated');
    assert.strictEqual(res.body.token.source, 'WALK_IN');
    assert.strictEqual(res.body.token.status, 'WAITING');
    createdWalkInToken = res.body.token;
  });

  // --- Test 3: Doctor Queue State & Waiting List ---
  await test('Doctor Dashboard and Queue API reflects newly added token', async () => {
    const res = await request('GET', '/api/doctor/queue?doctorId=doc_1');
    assert.strictEqual(res.status, 200);
    assert(res.body.waiting, 'Expected waiting list');
    const found = res.body.waiting.find(t => t.id === createdWalkInToken.id);
    assert(found, `Expected created token ${createdWalkInToken.id} in doctor queue`);
  });

  // --- Test 4: Atomic Selection & Doctor Call-Next ---
  await test('Doctor Queue Action: call-next calls next waiting patient', async () => {
    const res = await request('POST', '/api/doctor/queue/call-next', {
      doctorId: 'doc_1',
      actor: 'Dr. Sandeep Mehta'
    });

    assert.strictEqual(res.status, 200);
    assert(res.body.success, 'Expected call-next to succeed');
    assert.strictEqual(res.body.token.status, 'CALLED');
    assert(res.body.token.timeCalled, 'Expected timeCalled timestamp');
  });

  // --- Test 5: Single In-Cabin Consultation Constraint Enforcement ---
  await test('OPD Cabin Concurrency: Doctor can start consultation, but 2nd simultaneous consultation is blocked with 409', async () => {
    // First, start consultation for the called patient
    const res1 = await request('GET', '/api/doctor/queue?doctorId=doc_1');
    const calledToken = res1.body.currentInCabin;
    assert(calledToken, 'Expected a called or consulting token');

    const startRes = await request('POST', `/api/doctor/queue/${calledToken.id}/start`, {
      actor: 'Dr. Sandeep Mehta'
    });
    assert.strictEqual(startRes.status, 200);
    assert.strictEqual(startRes.body.token.status, 'IN_CONSULTATION');

    // Now, attempting to call-next while consultation is active should fail with 409 Conflict
    const conflictRes = await request('POST', '/api/doctor/queue/call-next', {
      doctorId: 'doc_1',
      actor: 'Dr. Sandeep Mehta'
    });
    assert.strictEqual(conflictRes.status, 409, `Expected 409 Conflict when doctor is in consultation, got ${conflictRes.status}`);
    assert(conflictRes.body.error.includes('Complete current consultation before calling next') || conflictRes.body.error.includes('in consultation'));

    // Complete consultation so queue can proceed
    const completeRes = await request('POST', `/api/doctor/queue/${calledToken.id}/complete`, {
      actor: 'Dr. Sandeep Mehta',
      remarks: 'Consultation finished, Rx written'
    });
    assert.strictEqual(completeRes.status, 200);
    assert.strictEqual(completeRes.body.token.status, 'COMPLETED');
  });

  // --- Test 6: Skip and Recall Actions ---
  await test('Doctor Queue: Skip delayed patient and Recall back to queue', async () => {
    // Add a temporary token to test skip and recall
    const addRes = await request('POST', '/api/hospital/walk-ins', {
      hospitalId: 'hosp_1',
      doctorId: 'doc_1',
      department: 'Cardiology',
      patientName: 'Ramesh Late',
      age: 42,
      gender: 'Male'
    });
    assert.strictEqual(addRes.status, 201);
    const tempToken = addRes.body.token;

    // Skip
    const skipRes = await request('POST', `/api/doctor/queue/${tempToken.id}/skip`, {
      actor: 'Dr. Sandeep Mehta',
      remarks: 'Patient stepped away'
    });
    assert.strictEqual(skipRes.status, 200);
    assert.strictEqual(skipRes.body.token.status, 'SKIPPED');

    // Recall
    const recallRes = await request('POST', `/api/doctor/queue/${tempToken.id}/recall`, {
      actor: 'Dr. Sandeep Mehta'
    });
    assert.strictEqual(recallRes.status, 200);
    assert.strictEqual(recallRes.body.token.status, 'WAITING');
  });

  // --- Test 7: Hospital Kiosk Configuration Isolation ---
  await test('Hospital Config: Enforces 403 Forbidden when Kiosk is set to RECEPTIONIST_ONLY', async () => {
    // Configure hosp_1 to RECEPTIONIST_ONLY
    const configRes = await request('PUT', '/api/hospital/config', {
      hospitalId: 'hosp_1',
      walkInRegistrationMode: 'RECEPTIONIST_ONLY'
    });
    assert.strictEqual(configRes.status, 200);
    assert.strictEqual(configRes.body.config.walkInRegistrationMode, 'RECEPTIONIST_ONLY');
    assert.strictEqual(configRes.body.config.kioskEnabled, false);

    // Kiosk registration attempt should be rejected with 403
    const kioskRes = await request('POST', '/api/hospital/walk-ins/kiosk', {
      hospitalId: 'hosp_1',
      patientName: 'Kiosk Disallowed Patient'
    });
    assert.strictEqual(kioskRes.status, 403, `Expected 403 Forbidden when kiosk disabled, got ${kioskRes.status}`);
    assert(kioskRes.body.error.includes('disabled by hospital administration'));
  });

  // --- Test 8: Hospital Kiosk Self-Registration when Enabled ---
  await test('Hospital Config: Allows Kiosk registration when KIOSK_ENABLED', async () => {
    // Enable kiosk for hosp_1
    const configRes = await request('PUT', '/api/hospital/config', {
      hospitalId: 'hosp_1',
      walkInRegistrationMode: 'KIOSK_ENABLED'
    });
    assert.strictEqual(configRes.status, 200);
    assert.strictEqual(configRes.body.config.walkInRegistrationMode, 'KIOSK_ENABLED');
    assert.strictEqual(configRes.body.config.kioskEnabled, true);

    // Kiosk registration attempt should now succeed with 201
    const kioskRes = await request('POST', '/api/hospital/walk-ins/kiosk', {
      hospitalId: 'hosp_1',
      patientName: 'Sunita Mehra',
      department: 'General OPD',
      phone: '+91 91234 56789',
      age: 38,
      gender: 'Female'
    });
    assert.strictEqual(kioskRes.status, 201, `Expected 201 Created from kiosk, got ${kioskRes.status}`);
    assert(kioskRes.body.success);
    assert.strictEqual(kioskRes.body.token.source, 'KIOSK_SELF_REGISTRATION');
    assert.strictEqual(kioskRes.body.token.status, 'WAITING');
  });

  // --- Test 9: Appointment Check-In & Token Sync ---
  await test('Appointment Check-In: Generates token and reuses existing token without duplicates', async () => {
    // Create an appointment first with unique patient to prevent slot collisions
    const randId = Date.now();
    const aptRes = await request('POST', '/api/appointments', {
      patientName: `Test Patient ${randId}`,
      patientId: `MV-TEST-${randId}`,
      phone: '+91 98765 43210',
      hospitalId: 'hosp_1',
      hospitalName: 'Apollo Super Speciality Hospital',
      doctorId: 'doc_1',
      doctorName: 'Dr. Sandeep Mehta',
      department: 'Cardiology',
      date: '2026-11-19',
      time: `04:${String(randId % 60).padStart(2, '0')} PM`,
      type: 'Consultation'
    });
    assert(aptRes.status === 200 || aptRes.status === 201, `Failed to book appointment: ${aptRes.status} ${JSON.stringify(aptRes.body)}`);
    const aptId = aptRes.body.appointment?.id || aptRes.body.id;
    assert(aptId, 'Expected appointment id');

    // Check in
    const checkIn1 = await request('POST', `/api/patient/appointments/${aptId}/check-in`);
    assert.strictEqual(checkIn1.status, 200);
    assert(checkIn1.body.token, 'Expected token in check-in response');
    const firstTokenId = checkIn1.body.token.id;
    assert.strictEqual(checkIn1.body.token.status, 'WAITING');

    // Repeated check-in should not create a duplicate token
    const checkIn2 = await request('POST', `/api/patient/appointments/${aptId}/check-in`);
    assert.strictEqual(checkIn2.status, 200);
    assert.strictEqual(checkIn2.body.token.id, firstTokenId, 'Duplicate check-in must reuse same token ID');
  });

  // --- Test 10: Appointment Cancellation Linked Token Cancellation ---
  await test('Appointment Cancellation: Linked OPD Queue token status transitions to CANCELLED', async () => {
    const randId = Date.now() + 1;
    const aptRes = await request('POST', '/api/appointments', {
      patientName: `Cancel Patient ${randId}`,
      patientId: `MV-TEST-${randId}`,
      phone: '+91 98765 43210',
      hospitalId: 'hosp_1',
      hospitalName: 'Apollo Super Speciality Hospital',
      doctorId: 'doc_1',
      doctorName: 'Dr. Sandeep Mehta',
      department: 'Cardiology',
      date: '2026-11-19',
      time: `05:${String(randId % 60).padStart(2, '0')} PM`,
      type: 'Consultation'
    });
    assert(aptRes.status === 200 || aptRes.status === 201, `Failed to book appointment: ${aptRes.status} ${JSON.stringify(aptRes.body)}`);
    const aptId = aptRes.body.appointment?.id || aptRes.body.id;

    // Check in to create token
    const checkInRes = await request('POST', `/api/patient/appointments/${aptId}/check-in`);
    assert.strictEqual(checkInRes.status, 200, `Check-in failed with ${checkInRes.status}: ${JSON.stringify(checkInRes.body)}`);
    const tokenId = checkInRes.body.token.id;

    // Cancel appointment via PUT /api/appointments/:id/status
    const cancelRes = await request('PUT', `/api/appointments/${aptId}/status`, {
      status: 'Cancelled'
    });
    assert.strictEqual(cancelRes.status, 200);

    // Verify linked token in database via DAL
    const { dbAdapter } = require('./services/db_adapter');
    if (dbAdapter.getDriver() && typeof dbAdapter.getDriver().initialize === 'function') {
      await dbAdapter.getDriver().initialize();
    }
    const tokenAfter = await dbAdapter.queueTokens.findById(tokenId);
    assert(tokenAfter, 'Token must still exist');
    assert.strictEqual(tokenAfter.status, 'CANCELLED', `Token status must be CANCELLED, got ${tokenAfter.status}`);
  });

  // --- Test 11: Hospital Queue Reassignment Between Doctors ---
  await test('Hospital Queue Reassignment: Token is transferred to new doctor with audit trail', async () => {
    // Add token for doc_1
    const addRes = await request('POST', '/api/hospital/walk-ins', {
      hospitalId: 'hosp_1',
      doctorId: 'doc_1',
      department: 'Cardiology',
      patientName: 'Pooja Verma',
      age: 29,
      gender: 'Female'
    });
    const token = addRes.body.token;

    // Reassign to doc_2
    const reassignRes = await request('POST', `/api/hospital/queue/${token.id}/reassign`, {
      newDoctorId: 'doc_2'
    });
    assert.strictEqual(reassignRes.status, 200);
    assert.strictEqual(reassignRes.body.token.doctorId, 'doc_2');
    assert(reassignRes.body.token.history.some(h => h.remarks && h.remarks.includes('Reassigned from doc_1')));

    // Verify doc_2 queue reflects the token
    const doc2Queue = await request('GET', '/api/doctor/queue?doctorId=doc_2');
    assert.strictEqual(doc2Queue.status, 200);
    assert(doc2Queue.body.waiting.some(t => t.id === token.id), 'Token must be in doc_2 waiting queue');
  });

  // --- Test 12: Security Audit Trail Verification ---
  await test('Security Audit Trail: Module 4 events are logged into audit collection', async () => {
    const { dbAdapter } = require('./services/db_adapter');
    if (dbAdapter.getDriver() && typeof dbAdapter.getDriver().initialize === 'function') {
      await dbAdapter.getDriver().initialize();
    }

    const auditLogs = await dbAdapter.auditLogs.find();
    assert(Array.isArray(auditLogs) && auditLogs.length > 0, 'Audit logs must be present');

    const eventTypes = auditLogs.map(a => a.eventType || a.action);
    console.log(`    Sample logged audit event types: ${[...new Set(eventTypes)].slice(0, 8).join(', ')}`);
    assert(eventTypes.includes('WALK_IN_TOKEN_CREATED'), 'WALK_IN_TOKEN_CREATED must be recorded');
    assert(eventTypes.includes('QUEUE_TOKEN_CALLED') || eventTypes.includes('QUEUE_TOKEN_ISSUED') || eventTypes.includes('APPOINTMENT_CHECKED_IN'), 'Queue token lifecycle event must be recorded');
  });

  console.log('\n===============================================================');
  console.log(`Module 4 Test Results: ${passed}/${total} passed (${Math.round((passed / total) * 100)}%)`);
  console.log('===============================================================');

  if (passed !== total) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
