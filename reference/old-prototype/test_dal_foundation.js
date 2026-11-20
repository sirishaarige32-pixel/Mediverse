/**
 * MediVerse AI — Database Abstraction Layer (DAL) Foundation Test Suite
 * Tests Phase 1 DAL implementation:
 * 1. Driver resolution (DB_DRIVER=json default, DB_DRIVER=firestore detection).
 * 2. Async CRUD methods on JsonDriver.
 * 3. Race condition prevention (concurrent serialized writes).
 * 4. Backward compatibility bridges (getRawDb, writeRawDbSync).
 * 5. Schema completeness (all collections accessible).
 * 6. Non-silent failure on unconfigured Firestore driver.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { dbAdapter, DatabaseAdapter, JsonDriver, FirestoreDriver } = require('./services/db_adapter');

let passed = 0;
let failed = 0;

function it(label, fn) {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      passed++;
      console.log(`  ✅ ${label}`);
    })
    .catch((err) => {
      failed++;
      console.error(`  ❌ ${label} — ${err.message}`);
    });
}

async function runTests() {
  console.log('\n======================================================');
  console.log('  MEDIVERSE AI — DAL FOUNDATION TEST SUITE (PHASE 1)');
  console.log('======================================================\n');

  // Test 1: Driver Selection
  console.log('--- 1. Driver Resolution ---');
  await it('Default driver is json', async () => {
    const adapter = new DatabaseAdapter();
    assert.strictEqual(adapter.driverName, 'json');
    assert.strictEqual(adapter.getDriver() instanceof JsonDriver, true);
  });

  await it('Driver recognizes DB_DRIVER=firestore', async () => {
    const origEnv = process.env.DB_DRIVER;
    process.env.DB_DRIVER = 'firestore';
    const adapter = new DatabaseAdapter();
    assert.strictEqual(adapter.driverName, 'firestore');
    assert.strictEqual(adapter.getDriver() instanceof FirestoreDriver, true);
    process.env.DB_DRIVER = origEnv || 'json';
  });

  // Test 2: JSON Driver Initialization and Schema Integrity
  console.log('\n--- 2. Schema Integrity & Reading Collections ---');
  await it('Initializes correctly and loads db.json', async () => {
    await dbAdapter.initialize();
    const raw = await dbAdapter.getRawDb();
    assert.ok(raw, 'Raw database should be loaded');
    assert.ok(Array.isArray(raw.users), 'users array must exist');
    assert.ok(Array.isArray(raw.familyMembers), 'familyMembers array must exist');
    assert.ok(Array.isArray(raw.medicalRecords), 'medicalRecords array must exist');
    assert.ok(Array.isArray(raw.appointments), 'appointments array must exist');
    assert.ok(Array.isArray(raw.hospitals), 'hospitals array must exist');
  });

  await it('Finds existing records by query', async () => {
    const users = await dbAdapter.users.find({ isDemo: true });
    assert.ok(users.length > 0, 'Should find demo users');
    const aarav = await dbAdapter.users.findOne({ name: 'Aarav Sharma' });
    assert.ok(aarav, 'Aarav Sharma should be found in users');
    assert.strictEqual(aarav.patientId, 'MV-DEMO-001');
  });

  await it('Finds by ID (handles both id and patientId)', async () => {
    const kanta = await dbAdapter.familyMembers.findById('fam_1');
    assert.ok(kanta, 'Kanta Sharma should be found by fam_1');
    assert.strictEqual(kanta.patientId, 'MV-FAM-001');

    const byPatientId = await dbAdapter.familyMembers.findById('MV-FAM-001');
    assert.ok(byPatientId, 'Should also find by patientId MV-FAM-001');
    assert.strictEqual(byPatientId.name, 'Kanta Sharma');
  });

  await it('Counts collection items accurately', async () => {
    const totalHospitals = await dbAdapter.hospitals.count();
    const rawHospitals = (await dbAdapter.getRawDb()).hospitals || [];
    assert.strictEqual(totalHospitals, rawHospitals.length);
  });

  // Test 3: Insert, Update, Delete with Atomic Persistence
  console.log('\n--- 3. CRUD Operations & Persistence ---');
  const testId = `test_dal_${Date.now()}`;
  await it('Inserts document safely', async () => {
    const doc = {
      id: testId,
      name: 'DAL Test Patient',
      email: `${testId}@mediverse.test`,
      role: 'PATIENT',
      isUnitTest: true
    };
    await dbAdapter.users.insert(doc);
    const found = await dbAdapter.users.findById(testId);
    assert.ok(found, 'Inserted document must be retrievable');
    assert.strictEqual(found.name, 'DAL Test Patient');
  });

  await it('Updates document safely', async () => {
    const updated = await dbAdapter.users.update(testId, { name: 'DAL Test Patient (Updated)' });
    assert.strictEqual(updated.name, 'DAL Test Patient (Updated)');
    const found = await dbAdapter.users.findById(testId);
    assert.strictEqual(found.name, 'DAL Test Patient (Updated)');
  });

  await it('Deletes document safely', async () => {
    const deleted = await dbAdapter.users.delete(testId);
    assert.strictEqual(deleted, true);
    const found = await dbAdapter.users.findById(testId);
    assert.strictEqual(found, null);
  });

  // Test 4: Concurrency & Race Condition Defense
  console.log('\n--- 4. Concurrency & Serialized Write Queue ---');
  await it('Handles rapid concurrent async writes without file corruption', async () => {
    const promises = [];
    const insertedIds = [];
    for (let i = 0; i < 15; i++) {
      const id = `concurrent_${Date.now()}_${i}`;
      insertedIds.push(id);
      promises.push(
        dbAdapter.users.insert({
          id,
          name: `Concurrent User ${i}`,
          isConcurrentTest: true
        })
      );
    }
    await Promise.all(promises);

    // Verify all 15 were written
    for (const id of insertedIds) {
      const doc = await dbAdapter.users.findById(id);
      assert.ok(doc, `Concurrent document ${id} must exist in database`);
      // Clean up test items
      await dbAdapter.users.delete(id);
    }
  });

  // Test 5: Firestore Driver Non-Silent Production Safety
  console.log('\n--- 5. Firestore Driver Safety (No Silent Fallback) ---');
  await it('Rejects unconfigured Firestore in production without silent fallback', async () => {
    const prevEnv = process.env.NODE_ENV;
    const prevProject = process.env.FIREBASE_PROJECT_ID;
    process.env.NODE_ENV = 'production';
    delete process.env.FIREBASE_PROJECT_ID;

    const firestoreDriver = new FirestoreDriver();
    let threw = false;
    try {
      await firestoreDriver.initialize();
    } catch (err) {
      threw = true;
      assert.ok(err.message.includes('FIREBASE_PROJECT_ID environment variable is missing'));
    }

    assert.strictEqual(threw, true, 'Must throw when Firestore is unconfigured in production');

    process.env.NODE_ENV = prevEnv;
    if (prevProject) process.env.FIREBASE_PROJECT_ID = prevProject;
  });

  // Test 6: Backward Compatibility Bridges
  console.log('\n--- 6. Backward Compatibility Bridges ---');
  await it('Provides sync & async raw database access for server.js compatibility', async () => {
    const raw = await dbAdapter.getRawDb();
    assert.ok(typeof raw === 'object');
    assert.ok(raw.profile.patientId === 'MV-DEMO-001');

    // Test sync persist bridge without throwing
    dbAdapter.writeRawDbSync(raw);
    assert.ok(true, 'Sync raw write bridge executed successfully');
  });

  console.log('\n======================================================');
  console.log(`  DAL FOUNDATION TEST SUMMARY: ${passed}/${passed + failed} PASSED`);
  console.log('======================================================\n');

  if (failed > 0) process.exit(1);
}

runTests().catch((err) => {
  console.error('[DAL Test Runner Error]', err);
  process.exit(1);
});
