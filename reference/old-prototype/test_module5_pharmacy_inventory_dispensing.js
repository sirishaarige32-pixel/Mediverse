/**
 * MediVerse AI - Module 5 Verification Test Suite
 * Pharmacy Formulary, Inventory & Prescription Dispensing via DAL (services/db_adapter.js)
 * 
 * Verifies:
 * 1. Database Abstraction Layer (DAL) parity for Module 5 collections:
 *    - medicines
 *    - pharmacyOrders
 *    - orders (dual-synced)
 *    - pharmacyInventory
 *    - verifiedPharmacies
 * 2. Medicine formulary catalog & search:
 *    - GET /api/medicines
 *    - Search query filtering (q parameter matching name or genericName)
 *    - Category filtering
 *    - Medicine lookup by ID (GET /api/medicines/:id) with 404 validation
 * 3. Doctor Prescription Issuance:
 *    - POST /api/doctor-portal/prescription
 *    - Generates clinical record with isDispensed: false and auto-created lab orders
 * 4. Pharmacy Order Creation:
 *    - POST /api/pharmacy/orders with OTC items
 *    - Rejection of prescription-required medicine without prescription (400 Bad Request)
 *    - Successful ordering with verified prescription attachment
 *    - Invalid quantity rejection (<= 0)
 * 5. Multi-Hospital Inventory Management:
 *    - GET /api/pharmacy/inventory with hospital-level scoping (hosp_1 vs hosp_2)
 *    - POST /api/pharmacy/inventory stock replenishment and addition
 * 6. Role-Based Access Control (RBAC) on Dispensing:
 *    - 403 Forbidden for unauthorized callers (e.g. role: 'PATIENT')
 *    - Authorization for licensed roles ('PHARMACIST', 'DOCTOR', 'HOSPITAL_ADMIN')
 * 7. Dispensing Engine & Stock Deduction:
 *    - Successful dispensing: atomic stock deduction per hospital
 *    - Isolation verification: stock at other hospitals remains untouched
 *    - Status transition: order status updated to DISPENSED with timestamp and pharmacist ID
 *    - Prescription status transition: isDispensed marked true
 * 8. Anti-Duplicate Dispensing Safeguards:
 *    - 409 Conflict rejection when attempting to dispense an already-dispensed order
 *    - 409 Conflict rejection when attempting to dispense an already-dispensed prescription
 * 9. Stock Depletion & Insufficient Stock Handling:
 *    - 422 Unprocessable Entity when requested quantity exceeds available hospital inventory
 * 10. Audit Logging Parity:
 *    - Verification of PHARMACY_ORDER_CREATED, MEDICINE_DISPENSED, PRESCRIPTION_ISSUED audit records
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
  console.log('MediVerse AI - Phase 2 Module 5: Pharmacy Formulary, Inventory & Dispensing');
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

  // --- 1. DAL Driver Parity ---
  await test('DAL Parity: medicines, pharmacyOrders, pharmacyInventory, verifiedPharmacies accessible via dbAdapter', async () => {
    const { dbAdapter } = require('./services/db_adapter');
    if (dbAdapter.getDriver() && typeof dbAdapter.getDriver().initialize === 'function') {
      await dbAdapter.getDriver().initialize();
    }

    const medicines = await dbAdapter.medicines.find();
    assert(Array.isArray(medicines), 'medicines should be an array');
    assert(medicines.length > 0, 'medicines collection should not be empty');

    const verifiedPharmacies = await dbAdapter.verifiedPharmacies.find();
    assert(Array.isArray(verifiedPharmacies), 'verifiedPharmacies should be an array');
    assert(verifiedPharmacies.length > 0, 'verifiedPharmacies should have default stores');

    const inventory = await dbAdapter.pharmacyInventory.find();
    assert(Array.isArray(inventory), 'pharmacyInventory should be an array');
    assert(inventory.length > 0, 'pharmacyInventory should have seeded records');

    const orders = await dbAdapter.pharmacyOrders.find();
    assert(Array.isArray(orders), 'pharmacyOrders should be an array');
  });

  // --- 2. Medicine Formulary & Search ---
  await test('Formulary Catalog: GET /api/medicines returns full list and handles query filtering', async () => {
    const listRes = await request('GET', '/api/medicines');
    assert.strictEqual(listRes.status, 200);
    assert(Array.isArray(listRes.body), 'Expected array response');
    assert(listRes.body.length >= 5, 'Expected at least 5 medicines in catalogue');

    // Search query filtering (by generic name or brand name)
    const searchRes = await request('GET', '/api/medicines?q=metformin');
    assert.strictEqual(searchRes.status, 200);
    assert(Array.isArray(searchRes.body));
    assert(searchRes.body.length > 0, 'Should find metformin/glycomet');
    assert(
      searchRes.body.some(m => 
        (m.name && m.name.toLowerCase().includes('glycomet')) || 
        (m.genericName && m.genericName.toLowerCase().includes('metformin'))
      ),
      'Result must include metformin or Glycomet-GP'
    );

    // Category filtering
    const catRes = await request('GET', '/api/medicines?category=Antibiotics');
    assert.strictEqual(catRes.status, 200);
    assert(Array.isArray(catRes.body));
    assert(catRes.body.some(m => m.id === 'med_1'), 'Should contain Augmentin');
  });

  // --- 3. Medicine Details & 404 Handling ---
  let sampleMedicine = null;
  await test('Medicine Details: GET /api/medicines/:id returns medicine details and 404 for missing IDs', async () => {
    const listRes = await request('GET', '/api/medicines');
    sampleMedicine = listRes.body[0];
    assert(sampleMedicine && sampleMedicine.id, 'Must have a sample medicine');

    const detailRes = await request('GET', `/api/medicines/${sampleMedicine.id}`);
    assert.strictEqual(detailRes.status, 200);
    assert.strictEqual(detailRes.body.id, sampleMedicine.id);
    assert.strictEqual(detailRes.body.name, sampleMedicine.name);

    const notFoundRes = await request('GET', '/api/medicines/med_non_existent_9999');
    assert.strictEqual(notFoundRes.status, 404);
  });

  // --- 4. Verified Pharmacies Endpoint ---
  await test('Verified Pharmacies: GET /api/pharmacy/verified-stores returns authenticated partner stores', async () => {
    const res = await request('GET', '/api/pharmacy/verified-stores');
    assert.strictEqual(res.status, 200);
    assert(res.body.success, 'Expected success: true');
    assert(Array.isArray(res.body.stores), 'Expected stores array');
    assert(res.body.stores.length > 0, 'Expected at least one verified partner');
    assert(res.body.stores[0].name, 'Store must have a name');
  });

  // --- 5. Doctor Prescription Issuance ---
  let createdPrescription = null;
  await test('Doctor Portal Prescription: POST /api/doctor-portal/prescription persists clinical Rx via DAL', async () => {
    const res = await request('POST', '/api/doctor-portal/prescription', {
      doctorId: 'doc_1',
      patientId: 'MV-99201',
      patientName: 'Aarav Sharma',
      diagnosis: 'Hypertension Stage 2 & Type 2 Diabetes',
      medicines: [
        { name: 'Telmisartan 40mg', dosage: '1 tablet once daily morning', duration: '30 days' },
        { name: 'Metformin 500mg', dosage: '1 tablet twice daily after meals', duration: '30 days' }
      ],
      labTests: ['HbA1c Glycated Hemoglobin', 'Lipid Profile Comprehensive'],
      advice: 'Reduce sodium intake. Exercise 30 minutes daily.'
    });

    assert.strictEqual(res.status, 201);
    assert(res.body.success, 'Expected success: true');
    assert(res.body.record, 'Expected record in response');
    assert(res.body.record.id, 'Record must have ID');
    assert.strictEqual(res.body.record.isDispensed, false, 'New prescription must not be dispensed yet');
    assert(res.body.record.prescriptionDetails, 'Expected prescriptionDetails');
    createdPrescription = res.body.record;

    // Verify in DAL
    const { dbAdapter } = require('./services/db_adapter');
    if (dbAdapter.getDriver() && typeof dbAdapter.getDriver().initialize === 'function') {
      await dbAdapter.getDriver().initialize();
    }
    const stored = await dbAdapter.medicalRecords.findById(createdPrescription.id);
    assert(stored, 'Prescription must be found in DAL medicalRecords');
    assert.strictEqual(stored.id, createdPrescription.id);
  });

  // --- 6. Prescription-Required Order Validation ---
  await test('Rx Enforcement: POST /api/pharmacy/orders rejects prescription-required medicine when Rx is missing', async () => {
    const res = await request('POST', '/api/pharmacy/orders', {
      pharmacyId: 'pharm_1',
      items: [
        {
          id: 'med_rx_test',
          name: 'Amoxicillin 500mg',
          price: 180,
          quantity: 1,
          rxRequired: true
        }
      ],
      totalPrice: 180,
      paymentMethod: 'UPI'
    });

    assert.strictEqual(res.status, 400, `Expected 400 Bad Request, got ${res.status}`);
    assert(res.body.error, 'Expected error message');
    assert(res.body.error.toLowerCase().includes('prescription'), 'Error message should mention prescription requirement');
  });

  // --- 7. Invalid Quantity Rejection ---
  await test('Order Validation: POST /api/pharmacy/orders rejects non-positive item quantities', async () => {
    const res = await request('POST', '/api/pharmacy/orders', {
      pharmacyId: 'pharm_1',
      items: [
        {
          id: 'med_otc_test',
          name: 'Vitamin C 500mg',
          price: 50,
          quantity: 0
        }
      ],
      totalPrice: 0
    });

    assert.strictEqual(res.status, 400, `Expected 400 Bad Request for quantity <= 0, got ${res.status}`);
    assert(res.body.error.includes('greater than zero'), 'Error message should state quantity must be greater than zero');
  });

  // --- 8. Successful Pharmacy Order Creation with Prescription ---
  let createdPharmacyOrder = null;
  await test('Order Creation: POST /api/pharmacy/orders succeeds with valid prescription attached', async () => {
    const res = await request('POST', '/api/pharmacy/orders', {
      pharmacyId: 'pharm_1',
      hospitalId: 'hosp_1',
      patientId: 'MV-99201',
      prescriptionId: createdPrescription.id,
      prescriptionUploaded: true,
      items: [
        {
          medicineId: 'med_1',
          name: 'Augmentin 625 Duo Tablet',
          price: 163.2,
          quantity: 2,
          rxRequired: true
        }
      ],
      totalPrice: 326.4,
      paymentMethod: 'Cashless Health Pass'
    });

    assert.strictEqual(res.status, 201, `Expected 201, got ${res.status}`);
    assert(res.body.success);
    assert(res.body.order);
    assert.strictEqual(res.body.order.orderStatus, 'CONFIRMED');
    assert.strictEqual(res.body.order.prescriptionVerified, true);
    assert.strictEqual(res.body.order.prescriptionId, createdPrescription.id);
    createdPharmacyOrder = res.body.order;

    // Verify in DAL
    const { dbAdapter } = require('./services/db_adapter');
    if (dbAdapter.getDriver() && typeof dbAdapter.getDriver().initialize === 'function') {
      await dbAdapter.getDriver().initialize();
    }
    const inPharmOrders = await dbAdapter.pharmacyOrders.findById(createdPharmacyOrder.id);
    assert(inPharmOrders, 'Order must be stored in pharmacyOrders collection');
  });

  // --- 9. Multi-Hospital Inventory Scoping & Query ---
  await test('Multi-Hospital Inventory Isolation: GET /api/pharmacy/inventory filters correctly by hospital', async () => {
    const hosp1Res = await request('GET', '/api/pharmacy/inventory?hospitalId=hosp_1');
    assert.strictEqual(hosp1Res.status, 200);
    assert(hosp1Res.body.success);
    assert(Array.isArray(hosp1Res.body.inventory));
    assert(hosp1Res.body.inventory.every(i => i.hospitalId === 'hosp_1'), 'All items must belong to hosp_1');

    const hosp2Res = await request('GET', '/api/pharmacy/inventory?hospitalId=hosp_2');
    assert.strictEqual(hosp2Res.status, 200);
    assert(hosp2Res.body.inventory.every(i => i.hospitalId === 'hosp_2'), 'All items must belong to hosp_2');

    // Confirm med_1 has independent stock records in hosp_1 and hosp_2
    const med1Hosp1 = hosp1Res.body.inventory.find(i => i.medicineId === 'med_1');
    const med1Hosp2 = hosp2Res.body.inventory.find(i => i.medicineId === 'med_1');
    assert(med1Hosp1, 'med_1 must exist in hosp_1');
    assert(med1Hosp2, 'med_1 must exist in hosp_2');
    assert.notStrictEqual(med1Hosp1.id, med1Hosp2.id, 'Inventory IDs must be hospital-scoped and unique');
  });

  // --- 10. Inventory Replenishment via API ---
  await test('Inventory Restock: POST /api/pharmacy/inventory updates existing stock in DAL', async () => {
    const initialRes = await request('GET', '/api/pharmacy/inventory?hospitalId=hosp_1&medicineId=med_1');
    const initialStock = initialRes.body.inventory[0]?.stock || 0;

    const restockRes = await request('POST', '/api/pharmacy/inventory', {
      hospitalId: 'hosp_1',
      medicineId: 'med_1',
      stock: 50,
      batchNumber: 'BAT-TEST-001'
    });

    assert(restockRes.status === 200 || restockRes.status === 201, `Expected 200 or 201, got ${restockRes.status}`);
    assert(restockRes.body.success);

    const postRes = await request('GET', '/api/pharmacy/inventory?hospitalId=hosp_1&medicineId=med_1');
    const newStock = postRes.body.inventory[0]?.stock;
    assert.strictEqual(newStock, initialStock + 50, 'Stock must increase by restocked amount');
  });

  // --- 11. Dispensing RBAC Enforcement ---
  await test('Dispensing RBAC: POST /api/pharmacy/dispense rejects unauthorized roles with 403 Forbidden', async () => {
    const res = await request('POST', '/api/pharmacy/dispense', {
      orderId: createdPharmacyOrder.id,
      pharmacistRole: 'PATIENT', // Unauthorized role
      hospitalId: 'hosp_1',
      items: [{ medicineId: 'med_1', quantity: 1 }]
    });

    assert.strictEqual(res.status, 403, `Expected 403 Forbidden, got ${res.status}`);
    assert(res.body.error.includes('Unauthorized'), 'Error message must explain authorization failure');
  });

  // --- 12. Dispensing Stock Deduction & Status Transition ---
  await test('Dispensing Engine: POST /api/pharmacy/dispense deducts inventory and updates order & prescription status', async () => {
    const invBefore = await request('GET', '/api/pharmacy/inventory?hospitalId=hosp_1&medicineId=med_1');
    const stockHosp1Before = invBefore.body.inventory[0]?.stock;

    const invHosp2Before = await request('GET', '/api/pharmacy/inventory?hospitalId=hosp_2&medicineId=med_1');
    const stockHosp2Before = invHosp2Before.body.inventory[0]?.stock;

    const dispenseRes = await request('POST', '/api/pharmacy/dispense', {
      orderId: createdPharmacyOrder.id,
      prescriptionId: createdPrescription.id,
      hospitalId: 'hosp_1',
      pharmacistRole: 'PHARMACIST',
      pharmacistId: 'pharma_staff_101',
      items: [{ medicineId: 'med_1', quantity: 2 }]
    });

    assert.strictEqual(dispenseRes.status, 200, `Expected 200 OK, got ${dispenseRes.status}`);
    assert(dispenseRes.body.success, 'Dispensing should succeed');
    assert.strictEqual(dispenseRes.body.dispensedBy, 'pharma_staff_101');

    // Verify stock deduction in hosp_1
    const invAfter = await request('GET', '/api/pharmacy/inventory?hospitalId=hosp_1&medicineId=med_1');
    const stockHosp1After = invAfter.body.inventory[0]?.stock;
    assert.strictEqual(stockHosp1After, stockHosp1Before - 2, 'hosp_1 stock should decrease by exactly 2');

    // Verify hosp_2 inventory remains untouched
    const invHosp2After = await request('GET', '/api/pharmacy/inventory?hospitalId=hosp_2&medicineId=med_1');
    const stockHosp2After = invHosp2After.body.inventory[0]?.stock;
    assert.strictEqual(stockHosp2After, stockHosp2Before, 'hosp_2 stock must remain unchanged (hospital isolation)');

    // Verify order status in DAL
    const { dbAdapter } = require('./services/db_adapter');
    if (dbAdapter.getDriver() && typeof dbAdapter.getDriver().initialize === 'function') {
      await dbAdapter.getDriver().initialize();
    }
    const updatedOrder = await dbAdapter.pharmacyOrders.findById(createdPharmacyOrder.id);
    assert(updatedOrder, 'Updated order must exist in DAL');
    assert.strictEqual(updatedOrder.orderStatus, 'DISPENSED');
    assert(updatedOrder.dispensedAt);
    assert.strictEqual(updatedOrder.dispensedBy, 'pharma_staff_101');

    // Verify prescription status in DAL
    const updatedRx = await dbAdapter.medicalRecords.findById(createdPrescription.id);
    assert.strictEqual(updatedRx.isDispensed, true);
    assert(updatedRx.dispensedAt);
  });

  // --- 13. Anti-Duplicate Dispensing Safeguards ---
  await test('Duplicate Prevention: POST /api/pharmacy/dispense rejects already-dispensed orders and prescriptions with 409 Conflict', async () => {
    // Attempt duplicate dispense on same order
    const dupOrderRes = await request('POST', '/api/pharmacy/dispense', {
      orderId: createdPharmacyOrder.id,
      hospitalId: 'hosp_1',
      pharmacistRole: 'PHARMACIST',
      items: [{ medicineId: 'med_1', quantity: 1 }]
    });

    assert.strictEqual(dupOrderRes.status, 409, `Expected 409 Conflict on duplicate order dispense, got ${dupOrderRes.status}`);
    assert(dupOrderRes.body.error.includes('already been dispensed'), 'Error must note order was already dispensed');

    // Attempt duplicate dispense on same prescription
    const dupRxRes = await request('POST', '/api/pharmacy/dispense', {
      prescriptionId: createdPrescription.id,
      hospitalId: 'hosp_1',
      pharmacistRole: 'PHARMACIST',
      items: [{ medicineId: 'med_1', quantity: 1 }]
    });

    assert.strictEqual(dupRxRes.status, 409, `Expected 409 Conflict on duplicate prescription dispense, got ${dupRxRes.status}`);
    assert(dupRxRes.body.error.includes('already been marked as fully dispensed'), 'Error must note prescription was already dispensed');
  });

  // --- 14. Insufficient Stock Handling ---
  await test('Stock Depletion Check: POST /api/pharmacy/dispense returns 422 Unprocessable Entity when requested qty > stock', async () => {
    const invRes = await request('GET', '/api/pharmacy/inventory?hospitalId=hosp_1&medicineId=med_1');
    const currentStock = invRes.body.inventory[0]?.stock || 0;
    const excessiveQty = currentStock + 5000;

    const res = await request('POST', '/api/pharmacy/dispense', {
      hospitalId: 'hosp_1',
      pharmacistRole: 'PHARMACIST',
      items: [{ medicineId: 'med_1', quantity: excessiveQty }]
    });

    assert.strictEqual(res.status, 422, `Expected 422 Unprocessable Entity, got ${res.status}`);
    assert(res.body.error.includes('Insufficient stock'), 'Error message should indicate insufficient stock');
    assert.strictEqual(res.body.availableStock, currentStock, 'Response should report accurate available stock');
  });

  // --- 15. Security & Clinical Audit Logging ---
  await test('Audit Trail Verification: Clinical events recorded in dbAdapter.auditLogs', async () => {
    const { dbAdapter } = require('./services/db_adapter');
    if (dbAdapter.getDriver() && typeof dbAdapter.getDriver().initialize === 'function') {
      await dbAdapter.getDriver().initialize();
    }
    const logs = await dbAdapter.auditLogs.find();
    assert(Array.isArray(logs), 'auditLogs should be an array');

    const rxEvent = logs.find(l => (l.eventType === 'PRESCRIPTION_ISSUED' || l.action === 'PRESCRIPTION_ISSUED') && (l.targetId === createdPrescription.id || l.metadata?.recordId === createdPrescription.id));
    assert(rxEvent, 'Audit log should contain PRESCRIPTION_ISSUED event');

    const orderEvent = logs.find(l => (l.eventType === 'PHARMACY_ORDER_CREATED' || l.action === 'PHARMACY_ORDER_CREATED') && (l.targetId === createdPharmacyOrder.id || l.metadata?.orderId === createdPharmacyOrder.id));
    assert(orderEvent, 'Audit log should contain PHARMACY_ORDER_CREATED event');

    const dispenseEvent = logs.find(l => (l.eventType === 'MEDICINE_DISPENSED' || l.action === 'MEDICINE_DISPENSED') && (l.actor?.id === 'pharma_staff_101' || l.actor === 'pharma_staff_101'));
    assert(dispenseEvent, 'Audit log should contain MEDICINE_DISPENSED event');
  });

  console.log('---------------------------------------------------------------');
  console.log(`Module 5 Test Results: ${passed} / ${total} passed`);
  console.log('===============================================================');

  if (passed !== total) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
