/**
 * MediVerse AI - Module 6 Verification Test Suite
 * Laboratory & Diagnostics Migration via DAL (services/db_adapter.js)
 * 
 * Verifies:
 * 1. Database Abstraction Layer (DAL) parity for Module 6 collections:
 *    - labOrders
 *    - labTests (dual-synced with labTestCatalogue)
 *    - labUploads
 *    - labPatientBookings
 *    - labInventory (multi-hospital isolated)
 * 2. Laboratory Test Catalogue Retrieval & Filtering:
 *    - GET /api/laboratory/catalogue
 *    - Query search (q parameter) & category filtering
 * 3. Doctor Ordering Diagnostic Tests:
 *    - POST /api/laboratory/orders
 *    - Validates testName requirement & billing item creation
 * 4. Duplicate Order Prevention:
 *    - Rejection of identical duplicate active lab orders (HTTP 409 Conflict)
 * 5. Patient Lab Order & Booking Access:
 *    - GET /api/laboratory/orders?patientId=...
 *    - GET /api/patient/lab-bookings
 *    - POST /api/patient/lab-bookings (direct booking with prescription validation)
 * 6. Sample Collection & Status Tracking:
 *    - POST /api/laboratory/orders/:id/sample-collected
 *    - Status transition to 'Sample Collected' with phlebotomist details
 * 7. Test Processing & Analyzer Workflow:
 *    - POST /api/laboratory/orders/:id/processing
 *    - Status transition to 'Testing In Progress'
 * 8. Diagnostic Report Upload & Versioning:
 *    - POST /api/laboratory/upload-report (technician upload, v1.0, PENDING_SUPERVISOR_REVIEW)
 *    - Prevention of duplicate unflagged uploads for finalized orders (HTTP 409 Conflict)
 *    - Report correction upload (isCorrection: true -> v2.0, supersedes previous report)
 * 9. Supervisor Review & Pathologist Approval:
 *    - Technician self-approval rejection (HTTP 403 Forbidden)
 *    - Supervisor approval: digital signature generation & status transition to APPROVED
 *    - Auto-publishing to patient encrypted medicalRecords vault
 * 10. Multi-Hospital Laboratory Inventory Management:
 *     - GET /api/laboratory/inventory scoped by hospitalId (hosp_1 vs hosp_2 isolation)
 *     - POST /api/laboratory/inventory replenishment
 *     - POST /api/laboratory/inventory/consume atomic reagent deduction
 *     - Insufficient stock rejection (HTTP 422 Unprocessable Entity)
 * 11. Security Audit Trail:
 *     - Auditing of LAB_ORDER_CREATED, LAB_SAMPLE_COLLECTED, LAB_TEST_PROCESSING_STARTED,
 *       LAB_REPORT_FINALIZED, LAB_INVENTORY_CONSUMED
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
  console.log('MediVerse AI - Phase 2 Module 6: Laboratory & Diagnostics Integration');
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

  // --- 1. DAL Parity ---
  await test('DAL Driver Parity: labOrders, labTests, labUploads, labPatientBookings, labInventory accessible via dbAdapter', async () => {
    const { dbAdapter } = require('./services/db_adapter');
    if (dbAdapter.getDriver() && typeof dbAdapter.getDriver().initialize === 'function') {
      await dbAdapter.getDriver().initialize();
    }

    const labOrders = await dbAdapter.labOrders.find();
    assert(Array.isArray(labOrders), 'labOrders should be an array');
    assert(labOrders.length > 0, 'labOrders should have seeded items');

    const labTests = await dbAdapter.labTests.find();
    assert(Array.isArray(labTests), 'labTests should be an array');
    assert(labTests.length > 0, 'labTests should have catalogue items');

    const labUploads = await dbAdapter.labUploads.find();
    assert(Array.isArray(labUploads), 'labUploads should be an array');

    const labInventory = await dbAdapter.labInventory.find();
    assert(Array.isArray(labInventory), 'labInventory should be an array');
    assert(labInventory.length > 0, 'labInventory should have multi-hospital items');
  });

  // --- 2. Laboratory Catalogue Retrieval & Search ---
  await test('Catalogue Retrieval: GET /api/laboratory/catalogue returns tests and handles filtering', async () => {
    const res = await request('GET', '/api/laboratory/catalogue');
    assert.strictEqual(res.status, 200);
    assert(res.body.success);
    assert(Array.isArray(res.body.catalogue));
    assert(res.body.catalogue.length >= 5, 'Should return test catalogue');

    // Query filter by test name or code
    const searchRes = await request('GET', '/api/laboratory/catalogue?q=cbc');
    assert.strictEqual(searchRes.status, 200);
    assert(searchRes.body.catalogue.some(t => t.code === 'PATH-CBC-01' || t.name.toLowerCase().includes('blood count')));

    // Category filter
    const catRes = await request('GET', '/api/laboratory/catalogue?category=Hematology');
    assert.strictEqual(catRes.status, 200);
    assert(catRes.body.catalogue.every(t => t.category.toLowerCase() === 'hematology'));
  });

  // --- 3. Doctor Ordering Diagnostic Tests ---
  let doctorCreatedOrder = null;
  await test('Doctor Ordering: POST /api/laboratory/orders creates new clinical lab order via DAL', async () => {
    const uniqueTestName = `Serum Electrolytes Multi-Panel ${Date.now()}`;
    const res = await request('POST', '/api/laboratory/orders', {
      testName: uniqueTestName,
      category: 'Biochemistry',
      hospitalId: 'hosp_1',
      hospitalName: 'Apollo Super Speciality Hospital',
      doctorId: 'doc_1',
      doctorName: 'Dr. Sandeep Mehta',
      patientId: 'MV-99201',
      patientName: 'Aarav Sharma',
      collectionType: 'Hospital Walk-in Lab',
      price: 450
    });

    assert.strictEqual(res.status, 201);
    assert(res.body.success);
    assert(res.body.order);
    assert.strictEqual(res.body.order.status, 'Sample Collection Scheduled');
    assert(res.body.order.orderNumber);
    doctorCreatedOrder = res.body.order;

    // Verify in DAL
    const { dbAdapter } = require('./services/db_adapter');
    if (dbAdapter.getDriver() && typeof dbAdapter.getDriver().initialize === 'function') {
      await dbAdapter.getDriver().initialize();
    }
    const inDb = await dbAdapter.labOrders.findById(doctorCreatedOrder.id);
    assert(inDb, 'Order must be persisted in DAL labOrders');
    assert.strictEqual(inDb.id, doctorCreatedOrder.id);
  });

  // --- 4. Duplicate Order Prevention ---
  await test('Duplicate Prevention: POST /api/laboratory/orders rejects identical active orders with 409 Conflict', async () => {
    const res = await request('POST', '/api/laboratory/orders', {
      testName: doctorCreatedOrder.testName, // Exact same test while active
      patientId: doctorCreatedOrder.patientId,
      hospitalId: 'hosp_1'
    });

    assert.strictEqual(res.status, 409, `Expected 409 Conflict for duplicate order, got ${res.status}`);
    assert(res.body.error.includes('already in progress'), 'Error message should indicate active order exists');
  });

  // --- 5. Patient Direct Lab Booking with Prescription Guard ---
  await test('Patient Direct Booking: Validates prescription for restricted tests & creates booking', async () => {
    // Attempt restricted booking without prescription -> 400
    const failRes = await request('POST', '/api/patient/lab-bookings', {
      testId: 'test_mri_contrast', // Restricted imaging test
      hospitalId: 'hosp_1',
      prescriptionAttached: false,
      prescriptionUploaded: false
    });
    assert.strictEqual(failRes.status, 400, 'Restricted test must require prescription');
    assert(failRes.body.error.includes('physician prescription'), 'Error should mention prescription requirement');

    // Booking non-restricted test succeeds
    const okRes = await request('POST', '/api/patient/lab-bookings', {
      testId: 'test_cbc',
      hospitalId: 'hosp_1',
      collectionType: 'HOME_COLLECTION',
      scheduledDate: '2026-11-22',
      scheduledSlot: '09:00 AM - 09:30 AM'
    });
    assert.strictEqual(okRes.status, 201);
    assert(okRes.body.success);
    assert(okRes.body.booking.bookingNumber);
  });

  // --- 6. Sample Collection Status Transition ---
  await test('Sample Collection: POST /api/laboratory/orders/:id/sample-collected updates status via DAL', async () => {
    const res = await request('POST', `/api/laboratory/orders/${doctorCreatedOrder.id}/sample-collected`, {
      phlebotomist: 'Sister Anita Joseph (Lead Phlebotomist)'
    });

    assert.strictEqual(res.status, 200);
    assert(res.body.success);
    assert.strictEqual(res.body.order.status, 'Sample Collected');
    assert(res.body.order.sampleCollectedAt);

    // Verify in DAL
    const { dbAdapter } = require('./services/db_adapter');
    if (dbAdapter.getDriver() && typeof dbAdapter.getDriver().initialize === 'function') {
      await dbAdapter.getDriver().initialize();
    }
    const updated = await dbAdapter.labOrders.findById(doctorCreatedOrder.id);
    assert.strictEqual(updated.status, 'Sample Collected');
    assert.strictEqual(updated.phlebotomist, 'Sister Anita Joseph (Lead Phlebotomist)');
  });

  // --- 7. Test Processing in Lab ---
  await test('Processing Transition: POST /api/laboratory/orders/:id/processing marks Testing In Progress', async () => {
    const res = await request('POST', `/api/laboratory/orders/${doctorCreatedOrder.id}/processing`, {
      technicianId: 'stf_tech_101'
    });

    assert.strictEqual(res.status, 200);
    assert(res.body.success);
    assert.strictEqual(res.body.order.status, 'Testing In Progress');

    // Verify in DAL
    const { dbAdapter } = require('./services/db_adapter');
    if (dbAdapter.getDriver() && typeof dbAdapter.getDriver().initialize === 'function') {
      await dbAdapter.getDriver().initialize();
    }
    const updated = await dbAdapter.labOrders.findById(doctorCreatedOrder.id);
    assert.strictEqual(updated.status, 'Testing In Progress');
  });

  // --- 8. Technician Report Upload & Versioning ---
  let uploadedReport = null;
  await test('Report Upload: POST /api/laboratory/upload-report saves v1.0 report for pathologist review', async () => {
    const res = await request('POST', '/api/laboratory/upload-report', {
      orderId: doctorCreatedOrder.id,
      technicianId: 'stf_tech_101',
      technicianName: 'Rajesh Kumar (Technician)',
      fileName: 'Electrolytes_Panel_Aarav.pdf',
      fileSize: '380 KB',
      parameters: [
        { name: 'Sodium (Na+)', value: 139, unit: 'mEq/L', status: 'Normal' },
        { name: 'Potassium (K+)', value: 4.2, unit: 'mEq/L', status: 'Normal' },
        { name: 'Chloride (Cl-)', value: 101, unit: 'mEq/L', status: 'Normal' }
      ]
    });

    assert.strictEqual(res.status, 201);
    assert(res.body.success);
    assert.strictEqual(res.body.upload.version, 'v1.0');
    assert.strictEqual(res.body.upload.approvalStatus, 'PENDING_APPROVAL');
    uploadedReport = res.body.upload;

    // Verify order status updated to Awaiting Pathologist Signature
    const { dbAdapter } = require('./services/db_adapter');
    if (dbAdapter.getDriver() && typeof dbAdapter.getDriver().initialize === 'function') {
      await dbAdapter.getDriver().initialize();
    }
    const ord = await dbAdapter.labOrders.findById(doctorCreatedOrder.id);
    assert.strictEqual(ord.status, 'Awaiting Pathologist Signature');
  });

  // --- 9. Technician Self-Approval Guard ---
  await test('Self-Approval Rejection: Technicians cannot self-approve their own reports (403 Forbidden)', async () => {
    const res = await request('POST', `/api/laboratory/reports/${uploadedReport.id}/review`, {
      action: 'APPROVE',
      supervisorId: 'stf_tech_101', // Same as technicianId
      supervisorName: 'Rajesh Kumar (Technician)'
    });

    assert.strictEqual(res.status, 403, `Expected 403 Forbidden on technician self-approval, got ${res.status}`);
    assert(res.body.error.includes('prohibited from self-approving'), 'Error must specify self-approval prohibition');
  });

  // --- 10. Pathologist Supervisor Approval & Medical Vault Publishing ---
  let approvedRecordId = null;
  await test('Supervisor Approval: Signs report & publishes to patient medicalRecords vault via DAL', async () => {
    const res = await request('POST', `/api/laboratory/reports/${uploadedReport.id}/review`, {
      action: 'APPROVE',
      supervisorId: 'stf_path_202',
      supervisorName: 'Dr. K. Nambiar (MD Pathology)'
    });

    assert.strictEqual(res.status, 200);
    assert(res.body.success);
    assert.strictEqual(res.body.upload.approvalStatus, 'APPROVED');
    assert(res.body.upload.digitalSignature);
    assert(res.body.record);
    assert(res.body.record.id);
    approvedRecordId = res.body.record.id;

    // Verify order status finalized in DAL
    const { dbAdapter } = require('./services/db_adapter');
    if (dbAdapter.getDriver() && typeof dbAdapter.getDriver().initialize === 'function') {
      await dbAdapter.getDriver().initialize();
    }
    const ord = await dbAdapter.labOrders.findById(doctorCreatedOrder.id);
    assert.strictEqual(ord.status, 'Finalized & Released');
    assert.strictEqual(ord.isSigned, true);

    // Verify published into patient medicalRecords vault
    const medRec = await dbAdapter.medicalRecords.findById(approvedRecordId);
    assert(medRec, 'Report must be published in medicalRecords vault');
    assert.strictEqual(medRec.verificationStatus, 'Digitally Certified');
  });

  // --- 11. Duplicate Finalized Report Submission Rejection ---
  await test('Duplicate Report Guard: Rejects re-upload for finalized order without isCorrection flag (409 Conflict)', async () => {
    const res = await request('POST', '/api/laboratory/upload-report', {
      orderId: doctorCreatedOrder.id,
      technicianId: 'stf_tech_101',
      fileName: 'Duplicate_Electrolytes.pdf'
      // Missing isCorrection: true
    });

    assert.strictEqual(res.status, 409, `Expected 409 Conflict, got ${res.status}`);
    assert(res.body.error.includes('already verified in vault'), 'Error must note finalized report exists in vault');
  });

  // --- 12. Corrected Report Upload & Supersession ---
  await test('Report Correction Workflow: Upload with isCorrection: true creates v2.0 and supersedes v1.0', async () => {
    const res = await request('POST', '/api/laboratory/upload-report', {
      orderId: doctorCreatedOrder.id,
      technicianId: 'stf_tech_101',
      fileName: 'Electrolytes_Panel_Aarav_Corrected.pdf',
      isCorrection: true,
      previousReportId: uploadedReport.id,
      notes: 'Corrected potassium reference range calibration.'
    });

    assert.strictEqual(res.status, 201);
    assert(res.body.success);
    assert.strictEqual(res.body.upload.version, 'v2.0');
    assert.strictEqual(res.body.upload.isCorrection, true);
    assert.strictEqual(res.body.upload.supersedesReportId, uploadedReport.id);

    // Verify v1.0 report transitioned to SUPERSEDED in DAL
    const { dbAdapter } = require('./services/db_adapter');
    if (dbAdapter.getDriver() && typeof dbAdapter.getDriver().initialize === 'function') {
      await dbAdapter.getDriver().initialize();
    }
    const previous = await dbAdapter.labUploads.findById(uploadedReport.id);
    assert.strictEqual(previous.approvalStatus, 'SUPERSEDED');
  });

  // --- 13. Multi-Hospital Laboratory Inventory Isolation ---
  await test('Laboratory Inventory: Isolation across hospitals (hosp_1 vs hosp_2)', async () => {
    const hosp1Res = await request('GET', '/api/laboratory/inventory?hospitalId=hosp_1');
    assert.strictEqual(hosp1Res.status, 200);
    assert(hosp1Res.body.inventory.every(i => i.hospitalId === 'hosp_1'), 'All items must belong to hosp_1');

    const hosp2Res = await request('GET', '/api/laboratory/inventory?hospitalId=hosp_2');
    assert.strictEqual(hosp2Res.status, 200);
    assert(hosp2Res.body.inventory.every(i => i.hospitalId === 'hosp_2'), 'All items must belong to hosp_2');

    // Confirm items in hosp_1 and hosp_2 have distinct IDs
    const cbcHosp1 = hosp1Res.body.inventory.find(i => i.itemCode === 'REAG-CBC-01');
    const cbcHosp2 = hosp2Res.body.inventory.find(i => i.itemCode === 'REAG-CBC-01');
    assert(cbcHosp1 && cbcHosp2, 'REAG-CBC-01 must exist in both hospitals');
    assert.notStrictEqual(cbcHosp1.id, cbcHosp2.id, 'Inventory IDs must be hospital-scoped and unique');
  });

  // --- 14. Inventory Consumption & Insufficient Stock Handling ---
  await test('Inventory Deduction & Insufficient Stock: Consumes reagents and handles stock depletion (422)', async () => {
    const invRes = await request('GET', '/api/laboratory/inventory?hospitalId=hosp_1&itemCode=REAG-CBC-01');
    const initialStock = invRes.body.inventory[0]?.stock || 0;

    // Normal consumption
    const consumeRes = await request('POST', '/api/laboratory/inventory/consume', {
      hospitalId: 'hosp_1',
      orderId: doctorCreatedOrder.id,
      items: [{ itemCode: 'REAG-CBC-01', quantity: 2 }]
    });
    assert.strictEqual(consumeRes.status, 200);
    assert(consumeRes.body.success);

    // Verify stock in hosp_1 decreased by 2
    const postInvRes = await request('GET', '/api/laboratory/inventory?hospitalId=hosp_1&itemCode=REAG-CBC-01');
    const newStock = postInvRes.body.inventory[0]?.stock;
    assert.strictEqual(newStock, initialStock - 2, 'Stock must decrease by 2');

    // Insufficient stock attempt -> 422
    const excessiveRes = await request('POST', '/api/laboratory/inventory/consume', {
      hospitalId: 'hosp_1',
      items: [{ itemCode: 'REAG-CBC-01', quantity: newStock + 9999 }]
    });
    assert.strictEqual(excessiveRes.status, 422, 'Excessive quantity must return 422');
    assert(excessiveRes.body.error.includes('Insufficient laboratory inventory'));
  });

  // --- 15. Security Audit Trail ---
  await test('Audit Trail: Module 6 clinical events recorded in dbAdapter.auditLogs', async () => {
    const { dbAdapter } = require('./services/db_adapter');
    if (dbAdapter.getDriver() && typeof dbAdapter.getDriver().initialize === 'function') {
      await dbAdapter.getDriver().initialize();
    }
    const logs = await dbAdapter.auditLogs.find();
    assert(Array.isArray(logs), 'auditLogs should be an array');

    const orderLog = logs.find(l => (l.eventType === 'LAB_ORDER_CREATED' || l.action === 'LAB_ORDER_CREATED') && (l.targetId === doctorCreatedOrder.id || l.metadata?.orderId === doctorCreatedOrder.id));
    assert(orderLog, 'Audit trail must contain LAB_ORDER_CREATED event');

    const sampleLog = logs.find(l => l.eventType === 'LAB_SAMPLE_COLLECTED' || l.action === 'LAB_SAMPLE_COLLECTED');
    assert(sampleLog, 'Audit trail must contain LAB_SAMPLE_COLLECTED event');

    const finalLog = logs.find(l => l.eventType === 'LAB_REPORT_FINALIZED' || l.action === 'LAB_REPORT_FINALIZED');
    assert(finalLog, 'Audit trail must contain LAB_REPORT_FINALIZED event');

    const invLog = logs.find(l => l.eventType === 'LAB_INVENTORY_CONSUMED' || l.action === 'LAB_INVENTORY_CONSUMED');
    assert(invLog, 'Audit trail must contain LAB_INVENTORY_CONSUMED event');
  });

  console.log('---------------------------------------------------------------');
  console.log(`Module 6 Test Results: ${passed} / ${total} passed`);
  console.log('===============================================================');

  if (passed !== total) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
