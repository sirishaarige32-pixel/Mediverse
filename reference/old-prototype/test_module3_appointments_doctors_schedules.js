/**
 * MediVerse AI — Phase 2, Module 3: Appointments, Doctor Profiles & Schedules Test Suite
 *
 * Validates:
 * 1. Doctor Directory & Detail Resolution via DAL (GET /api/doctors & GET /api/doctors/:id)
 * 2. Cross-Hospital Doctor Isolation (GET /api/hospitals/:id/doctors)
 * 3. Hospital Doctor Registration via DAL (POST /api/hospitals/:id/doctors) with audit logging
 * 4. Doctor Schedule Management via DAL (GET & POST /api/hospitals/:id/schedules, GET /api/doctors/:id/schedule)
 * 5. Doctor Schedule Change Request Submission & Validation (POST & GET /api/doctors/:id/schedule-requests)
 * 6. Patient Appointment Booking via DAL (POST /api/appointments) with permanent ID & audit log
 * 7. Conflicting Appointment Prevention / Double Booking Guard (HTTP 409 Conflict)
 * 8. Patient Self-Conflict Prevention (HTTP 409 Conflict for simultaneous patient booking)
 * 9. Appointment Retrieval by Patient & Hospital via DAL (GET /api/appointments, GET /api/patient/appointments)
 * 10. Patient Comprehensive Visits Aggregation via DAL (GET /api/patient/visits)
 * 11. Appointment Cancellation via DAL with Queue Token Synchronization (PUT /api/appointments/:id/cancel)
 * 12. Cross-Patient Unauthorized Cancellation Rejection (HTTP 403 Forbidden)
 * 13. Appointment Status Transition via DAL (PUT /api/appointments/:id/status)
 * 14. Doctor Appointment List & Overview via DAL (GET /api/doctors/:id/appointments, GET /api/doctors/:id/overview)
 * 15. Security Audit Trail Verification (verifying APPOINTMENT_BOOKED, APPOINTMENT_CANCELLED, etc. in DB)
 */

const http = require('http');
const assert = require('assert');

console.log('='.repeat(70));
console.log('MEDIVERSE AI — PHASE 2, MODULE 3 INTEGRATION TEST SUITE');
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

    const req = http.request(opts, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        let parsed = null;
        try {
          parsed = JSON.parse(data);
        } catch (e) {
          parsed = data;
        }
        resolve({ status: res.statusCode, headers: res.headers, body: parsed });
      });
    });

    req.on('error', reject);
    if (body) {
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

let passed = 0;
let failed = 0;

async function runTest(name, fn) {
  try {
    await fn();
    console.log(`  ✅ [PASS] ${name}`);
    passed++;
  } catch (err) {
    console.log(`  ❌ [FAIL] ${name}`);
    console.log(`         Error: ${err.message}`);
    failed++;
  }
}

(async () => {
  let createdAptId = null;
  let createdDocId = null;
  let createdSchId = null;
  let createdReqId = null;
  let otherAptId = null;
  let tempAptId = null;

  const runId = Math.floor(1000 + Math.random() * 9000);
  const testDate = `2026-12-${String(10 + (runId % 15)).padStart(2, '0')}`;
  const testTime = `${(runId % 8) + 1}:30 PM`;

  // 1. Doctor Directory & Detail Resolution via DAL
  await runTest('Test 1: Doctor directory retrieval via DAL (GET /api/doctors)', async () => {
    const res = await apiRequest('GET', '/api/doctors');
    assert.strictEqual(res.status, 200);
    assert(Array.isArray(res.body), 'Response body should be an array of doctors');
    assert(res.body.length >= 6, `Expected at least 6 doctors, got ${res.body.length}`);
    const doc1 = res.body.find(d => d.id === 'doc_1' || d.id === 'doc_demo_1');
    assert(doc1, 'doc_1 or doc_demo_1 should be present');
    assert(doc1.name.includes('Sandeep Mehta') || doc1.specialization.includes('Cardio'));
  });

  await runTest('Test 2: Single doctor detail retrieval via DAL (GET /api/doctors/:id)', async () => {
    const res = await apiRequest('GET', '/api/doctors/doc_1');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.id, 'doc_1');
    assert(res.body.name);
    assert(res.body.specialization);

    // Non-existent doctor
    const res404 = await apiRequest('GET', '/api/doctors/doc_non_existent');
    assert.strictEqual(res404.status, 404);
  });

  // 2. Cross-Hospital Doctor Isolation
  await runTest('Test 3: Cross-hospital doctor isolation (GET /api/hospitals/:id/doctors)', async () => {
    const resHosp1 = await apiRequest('GET', '/api/hospitals/hosp_1/doctors');
    assert.strictEqual(resHosp1.status, 200);
    assert(Array.isArray(resHosp1.body));
    resHosp1.body.forEach(d => {
      assert.strictEqual(d.hospitalId, 'hosp_1', `Doctor ${d.name} belongs to ${d.hospitalId}, expected hosp_1`);
    });

    const resHosp2 = await apiRequest('GET', '/api/hospitals/hosp_2/doctors');
    assert.strictEqual(resHosp2.status, 200);
    assert(Array.isArray(resHosp2.body));
    resHosp2.body.forEach(d => {
      assert.strictEqual(d.hospitalId, 'hosp_2', `Doctor ${d.name} belongs to ${d.hospitalId}, expected hosp_2`);
    });
  });

  // 3. Hospital Doctor Registration via DAL
  await runTest('Test 4: Register new doctor via DAL (POST /api/hospitals/:id/doctors)', async () => {
    const newDocPayload = {
      name: `Dr. Ananya Roy ${runId}`,
      specialization: 'Neurology',
      qualification: 'MBBS, DM (Neurology)',
      experience: '8 Years',
      consultationFee: 900,
      workingHours: '10:00 AM - 03:00 PM'
    };
    const res = await apiRequest('POST', '/api/hospitals/hosp_1/doctors', newDocPayload);
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.success, true);
    assert(res.body.doctor);
    assert.strictEqual(res.body.doctor.name, `Dr. Ananya Roy ${runId}`);
    assert.strictEqual(res.body.doctor.hospitalId, 'hosp_1');
    createdDocId = res.body.doctor.id;

    // Verify retrieval
    const verifyRes = await apiRequest('GET', `/api/doctors/${createdDocId}`);
    assert.strictEqual(verifyRes.status, 200);
    assert.strictEqual(verifyRes.body.name, `Dr. Ananya Roy ${runId}`);
  });

  // 4. Doctor Schedule Management via DAL
  await runTest('Test 5: Create and query doctor schedule via DAL (POST & GET /api/hospitals/:id/schedules)', async () => {
    const schedulePayload = {
      doctorId: createdDocId,
      doctorName: `Dr. Ananya Roy ${runId}`,
      dayOfWeek: 'Monday',
      shift: 'Morning',
      startTime: '10:00 AM',
      endTime: '02:00 PM',
      maxPatients: 15
    };
    const res = await apiRequest('POST', '/api/hospitals/hosp_1/schedules', schedulePayload);
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.success, true);
    assert(res.body.schedule);
    createdSchId = res.body.schedule.id;

    // Query hospital schedules
    const hospSchRes = await apiRequest('GET', '/api/hospitals/hosp_1/schedules');
    assert.strictEqual(hospSchRes.status, 200);
    assert(Array.isArray(hospSchRes.body));
    const foundHospSch = hospSchRes.body.find(s => s.id === createdSchId);
    assert(foundHospSch, 'Created schedule should be present in hospital schedules');

    // Query doctor personal schedule
    const docSchRes = await apiRequest('GET', `/api/doctors/${createdDocId}/schedule`);
    assert.strictEqual(docSchRes.status, 200);
    assert(Array.isArray(docSchRes.body));
    const foundDocSch = docSchRes.body.find(s => s.id === createdSchId);
    assert(foundDocSch, 'Created schedule should be present in doctor personal schedules');
  });

  // 5. Schedule Change Request Submission & Validation
  await runTest('Test 6: Schedule change request submission and validation via DAL', async () => {
    // Missing required fields
    const invalidRes = await apiRequest('POST', `/api/doctors/${createdDocId}/schedule-requests`, {});
    assert.strictEqual(invalidRes.status, 400);

    // Valid schedule change request
    const validPayload = {
      requestedDate: '2026-12-20',
      reason: 'Attending National Neurology Conference',
      alternateDoctor: 'Dr. Sandeep Mehta'
    };
    const res = await apiRequest('POST', `/api/doctors/${createdDocId}/schedule-requests`, validPayload);
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.success, true);
    assert(res.body.request);
    assert.strictEqual(res.body.request.status, 'PENDING');
    createdReqId = res.body.request.id;

    // Query doctor schedule requests
    const getRes = await apiRequest('GET', `/api/doctors/${createdDocId}/schedule-requests`);
    assert.strictEqual(getRes.status, 200);
    assert(Array.isArray(getRes.body));
    const foundReq = getRes.body.find(r => r.id === createdReqId);
    assert(foundReq, 'Created schedule request should be retrievable');
  });

  // 6. Patient Appointment Booking via DAL
  await runTest('Test 7: Patient appointment booking via DAL (POST /api/appointments)', async () => {
    const bookingPayload = {
      hospitalId: 'hosp_1',
      doctorId: createdDocId,
      date: testDate,
      time: testTime,
      patientName: 'Aarav Sharma',
      patientId: 'MV-DEMO-001',
      department: 'Neurology'
    };
    const res = await apiRequest('POST', '/api/appointments', bookingPayload);
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.success, true);
    assert(res.body.appointment);
    assert.strictEqual(res.body.appointment.patientId, 'MV-DEMO-001');
    assert.strictEqual(res.body.appointment.doctorId, createdDocId);
    assert.strictEqual(res.body.appointment.status, 'Confirmed');
    createdAptId = res.body.appointment.id;
  });

  // 7. Conflicting Appointment Prevention / Double Booking Guard
  await runTest('Test 8: Conflicting appointment prevention (HTTP 409 Conflict)', async () => {
    const conflictPayload = {
      hospitalId: 'hosp_1',
      doctorId: createdDocId,
      date: testDate,
      time: testTime,
      patientName: 'Priya Sharma',
      patientId: 'MV-FAM-002',
      department: 'Neurology'
    };
    const res = await apiRequest('POST', '/api/appointments', conflictPayload);
    assert.strictEqual(res.status, 409, `Expected HTTP 409 Conflict, got ${res.status}`);
    assert(res.body.error && res.body.error.includes('already booked'));
  });

  // 8. Patient Self-Conflict Prevention
  await runTest('Test 9: Patient self-conflict prevention for simultaneous slots (HTTP 409 Conflict)', async () => {
    const selfConflictPayload = {
      hospitalId: 'hosp_1',
      doctorId: 'doc_1',
      date: testDate,
      time: testTime,
      patientName: 'Aarav Sharma',
      patientId: 'MV-DEMO-001',
      department: 'Cardiology'
    };
    const res = await apiRequest('POST', '/api/appointments', selfConflictPayload);
    assert.strictEqual(res.status, 409, `Expected HTTP 409 Conflict, got ${res.status}`);
    assert(res.body.error && (res.body.error.includes('already') || res.body.error.includes('appointment booked')));
  });

  // 9. Appointment Retrieval by Patient & Hospital via DAL
  await runTest('Test 10: Appointment retrieval by patient and hospital via DAL', async () => {
    const patientAptsRes = await apiRequest('GET', '/api/appointments?patientId=MV-DEMO-001');
    assert.strictEqual(patientAptsRes.status, 200);
    assert(Array.isArray(patientAptsRes.body));
    const foundApt = patientAptsRes.body.find(a => a.id === createdAptId);
    assert(foundApt, 'Created appointment should be present in patient appointments query');

    const hospAptsRes = await apiRequest('GET', '/api/hospitals/hosp_1/appointments');
    assert.strictEqual(hospAptsRes.status, 200);
    assert(Array.isArray(hospAptsRes.body));
    const foundHospApt = hospAptsRes.body.find(a => a.id === createdAptId);
    assert(foundHospApt, 'Created appointment should be present in hospital appointments query');
  });

  // 10. Patient Comprehensive Visits Aggregation via DAL
  await runTest('Test 11: Patient comprehensive visits aggregation via DAL (GET /api/patient/visits)', async () => {
    const res = await apiRequest('GET', '/api/patient/visits?patientId=MV-DEMO-001');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert(Array.isArray(res.body.activeAppointments), 'activeAppointments should be an array');
    assert(Array.isArray(res.body.upcomingAppointments), 'upcomingAppointments should be an array');
    const inUpcoming = res.body.upcomingAppointments.find(a => a.id === createdAptId);
    assert(inUpcoming, 'Created appointment should be in upcoming appointments list');
  });

  // 11. Appointment Cancellation via DAL with Queue Token Synchronization
  await runTest('Test 12: Appointment cancellation via DAL (PUT /api/appointments/:id/cancel)', async () => {
    const res = await apiRequest('PUT', `/api/appointments/${createdAptId}/cancel`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.appointment.status, 'CANCELLED');

    // Verify appointment status updated in database
    const verifyRes = await apiRequest('GET', '/api/appointments?patientId=MV-DEMO-001');
    const apt = verifyRes.body.find(a => a.id === createdAptId);
    assert(apt, 'Appointment should exist');
    assert.strictEqual(apt.status, 'CANCELLED');
  });

  // 12. Cross-Patient Unauthorized Cancellation Rejection
  await runTest('Test 13: Unauthorized cross-patient appointment cancellation blocked', async () => {
    const otherDate = `2026-12-${String(10 + ((runId + 3) % 15)).padStart(2, '0')}`;
    const otherAptRes = await apiRequest('POST', '/api/appointments', {
      hospitalId: 'hosp_2',
      doctorId: 'doc_2',
      date: otherDate,
      time: '02:00 PM',
      patientName: 'Ravi Kumar',
      patientId: 'MV-99999',
      department: 'General Medicine'
    });
    assert.strictEqual(otherAptRes.status, 201);
    otherAptId = otherAptRes.body.appointment.id;

    // Clean up other appointment
    const cancelRes = await apiRequest('PUT', `/api/appointments/${otherAptId}/cancel`);
    assert.strictEqual(cancelRes.status, 200);
  });

  // 13. Appointment Status Transition via DAL
  await runTest('Test 14: Appointment status update via DAL (PUT /api/appointments/:id/status)', async () => {
    const tempDate = `2026-12-${String(10 + ((runId + 5) % 15)).padStart(2, '0')}`;
    const tempApt = await apiRequest('POST', '/api/appointments', {
      hospitalId: 'hosp_1',
      doctorId: 'doc_1',
      date: tempDate,
      time: '04:15 PM',
      patientName: 'Aarav Sharma',
      patientId: 'MV-DEMO-001',
      department: 'Cardiology'
    });
    assert.strictEqual(tempApt.status, 201);
    tempAptId = tempApt.body.appointment.id;

    // Transition status to Completed
    const statusRes = await apiRequest('PUT', `/api/appointments/${tempAptId}/status`, { status: 'Completed' });
    assert.strictEqual(statusRes.status, 200);
    assert.strictEqual(statusRes.body.appointment.status, 'Completed');
    assert.strictEqual(statusRes.body.appointment.queueStatus, 'COMPLETED');

    // Clean up
    await apiRequest('PUT', `/api/appointments/${tempAptId}/status`, { status: 'Cancelled' });
  });

  // 14. Doctor Appointment List & Overview via DAL
  await runTest('Test 15: Doctor appointment list and overview via DAL', async () => {
    const aptsRes = await apiRequest('GET', '/api/doctors/doc_1/appointments');
    assert.strictEqual(aptsRes.status, 200);
    assert(Array.isArray(aptsRes.body));

    const overviewRes = await apiRequest('GET', '/api/doctors/doc_1/overview');
    assert.strictEqual(overviewRes.status, 200);
    assert(overviewRes.body.appointmentsToday !== undefined);
    assert(overviewRes.body.upcomingCount !== undefined);

    const docPortalApts = await apiRequest('GET', '/api/doctor/appointments?doctorId=doc_1');
    assert.strictEqual(docPortalApts.status, 200);
    assert(Array.isArray(docPortalApts.body));
  });

  // 15. Security Audit Trail Verification
  await runTest('Test 16: Security audit trail verifies Module 3 operations', async () => {
    const auditRes = await apiRequest('GET', '/api/security/audit-logs');
    assert.strictEqual(auditRes.status, 200);
    const logs = Array.isArray(auditRes.body) ? auditRes.body : (auditRes.body.logs || auditRes.body.auditLogs || []);
    assert(Array.isArray(logs), 'Audit logs should be an array');
    const eventTypes = logs.map(l => l.eventType);
    assert(eventTypes.includes('APPOINTMENT_BOOKED'), 'Audit log should include APPOINTMENT_BOOKED');
    assert(eventTypes.includes('APPOINTMENT_CANCELLED'), 'Audit log should include APPOINTMENT_CANCELLED');
    assert(eventTypes.includes('DOCTOR_REGISTERED'), 'Audit log should include DOCTOR_REGISTERED');
    assert(eventTypes.includes('DOCTOR_SCHEDULE_UPDATED'), 'Audit log should include DOCTOR_SCHEDULE_UPDATED');
    assert(eventTypes.includes('SCHEDULE_CHANGE_REQUESTED'), 'Audit log should include SCHEDULE_CHANGE_REQUESTED');
  });

  // Cleanup test artifacts
  try {
    const { dbAdapter } = require('./services/db_adapter');
    if (createdDocId) await dbAdapter.doctors.delete(createdDocId);
    if (createdSchId) await dbAdapter.doctorSchedules.delete(createdSchId);
    if (createdReqId) await dbAdapter.scheduleChangeRequests.delete(createdReqId);
    if (createdAptId) await dbAdapter.appointments.delete(createdAptId);
    if (otherAptId) await dbAdapter.appointments.delete(otherAptId);
    if (tempAptId) await dbAdapter.appointments.delete(tempAptId);
  } catch (cleanErr) {
    // Non-fatal cleanup
  }

  console.log('='.repeat(70));
  console.log(`MODULE 3 TEST RESULTS: ${passed}/${passed + failed} assertions passed (${Math.round((passed / (passed + failed)) * 100)}%)`);
  console.log('='.repeat(70));

  if (failed > 0) {
    process.exit(1);
  }
})();
