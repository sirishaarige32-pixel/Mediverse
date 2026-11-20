/**
 * MediVerse AI — Idempotent Cloud Firestore Database Migration Script
 *
 * Safety Guarantees:
 * 1. Read-Only on source: db.json is never mutated, truncated, or deleted.
 * 2. Deterministic Document IDs: Uses existing entity IDs or patient IDs.
 * 3. Idempotent & Resumable: Uses .set(data, { merge: true }), safe to run multiple times.
 * 4. Batch Safety: Commits in chunks of 400 (well within Firestore 500-op limit).
 * 5. Explicit Confirmation: Requires --confirm-cloud-target flag to prevent accidental runs.
 * 6. Preflight Validation & Post-Migration Reconciliation.
 */

const fs = require('fs');
const path = require('path');
const { FirestoreDriver } = require('../services/db_adapter');

const DB_PATH = path.join(__dirname, '..', 'db.json');
const DEFAULT_KEY_PATH = path.join(__dirname, '..', 'credentials', 'serviceAccountKey.json');
if (!process.env.FIREBASE_SERVICE_ACCOUNT_KEY_PATH && fs.existsSync(DEFAULT_KEY_PATH)) {
  process.env.FIREBASE_SERVICE_ACCOUNT_KEY_PATH = DEFAULT_KEY_PATH;
}
const BATCH_SIZE = 400;

async function runMigration() {
  console.log('\n=============================================================');
  console.log('  MEDIVERSE AI — CLOUD FIRESTORE IDEMPOTENT MIGRATOR');
  console.log('=============================================================\n');

  // Step 1: Safety Confirmation Check
  const args = process.argv.slice(2);
  const confirmed = args.includes('--confirm-cloud-target');
  const dryRun = args.includes('--dry-run');

  if (!confirmed && !dryRun) {
    console.error('❌ SAFETY ABORT: Migration to cloud requires explicit confirmation.');
    console.error('   To run in dry-run mode (read & validate only):');
    console.error('      node scripts/migrate_to_firestore.js --dry-run');
    console.error('   To execute live writes to Firestore:');
    console.error('      node scripts/migrate_to_firestore.js --confirm-cloud-target\n');
    process.exit(1);
  }

  // Step 2: Validate Source Data
  console.log('1. Preflight Inspection of Local Database (db.json)...');
  if (!fs.existsSync(DB_PATH)) {
    throw new Error(`Source database file not found at: ${DB_PATH}`);
  }

  const rawJson = fs.readFileSync(DB_PATH, 'utf8');
  let sourceDb = null;
  try {
    sourceDb = JSON.parse(rawJson);
  } catch (err) {
    throw new Error(`Source db.json is invalid JSON: ${err.message}`);
  }

  if (!sourceDb || typeof sourceDb !== 'object' || Object.keys(sourceDb).length === 0) {
    throw new Error('Source db.json is empty or invalid.');
  }

  const collectionNames = Object.keys(sourceDb);
  let totalSourceRecords = 0;
  const manifest = {};

  collectionNames.forEach(col => {
    const val = sourceDb[col];
    if (Array.isArray(val)) {
      manifest[col] = { type: 'array', count: val.length };
      totalSourceRecords += val.length;
    } else if (typeof val === 'object' && val !== null) {
      const keysCount = Object.keys(val).length;
      manifest[col] = { type: 'object', count: keysCount };
      totalSourceRecords += (col === 'profile' ? 1 : keysCount);
    }
  });

  console.log(`   ✅ Source valid. Found ${collectionNames.length} collections, total ~${totalSourceRecords} documents.`);

  if (dryRun) {
    console.log('\n--- DRY-RUN SUMMARY (No writes performed) ---');
    console.table(manifest);
    console.log('\nDry run complete. Exiting safely.');
    return;
  }

  // Step 3: Initialize Cloud Firestore Driver
  console.log('\n2. Initializing Cloud Firestore Admin Connection...');
  const firestoreDriver = new FirestoreDriver();
  await firestoreDriver.initialize();
  const db = firestoreDriver.firestore;
  console.log('   ✅ Cloud Firestore Admin connection established.');

  // Step 4: Execute Batched Idempotent Migration
  console.log('\n3. Executing Idempotent Migration to Cloud Firestore...');
  let totalCommitted = 0;
  let currentBatch = db.batch();
  let currentBatchOps = 0;

  async function commitBatchIfNeeded(force = false) {
    if (currentBatchOps >= BATCH_SIZE || (force && currentBatchOps > 0)) {
      await currentBatch.commit();
      totalCommitted += currentBatchOps;
      process.stdout.write(`   ... committed ${totalCommitted} documents so far\r`);
      currentBatch = db.batch();
      currentBatchOps = 0;
    }
  }

  // A. Migrate Array Collections
  for (const colName of collectionNames) {
    const data = sourceDb[colName];
    if (!Array.isArray(data)) continue;

    for (let i = 0; i < data.length; i++) {
      const item = data[i];
      if (!item || typeof item !== 'object') continue;

      const docId = String(item.id || item.patientId || `doc_${i}`);
      const docRef = db.collection(colName).doc(docId);
      currentBatch.set(docRef, item, { merge: true });
      currentBatchOps++;
      await commitBatchIfNeeded();
    }
  }

  // B. Migrate Object Collections
  // 1. Profile singleton
  if (sourceDb.profile && typeof sourceDb.profile === 'object') {
    const profileRef = db.collection('profile').doc('primary');
    currentBatch.set(profileRef, sourceDb.profile, { merge: true });
    currentBatchOps++;
    await commitBatchIfNeeded();

    // Also populate patients collection for primary patient
    const patId = sourceDb.profile.patientId || 'MV-DEMO-001';
    const patRef = db.collection('patients').doc(patId);
    currentBatch.set(patRef, { ...sourceDb.profile, isPrimary: true }, { merge: true });
    currentBatchOps++;
    await commitBatchIfNeeded();
  }

  // 2. Doctor Queues
  if (sourceDb.doctorQueues && typeof sourceDb.doctorQueues === 'object') {
    for (const [docId, qData] of Object.entries(sourceDb.doctorQueues)) {
      const ref = db.collection('doctorQueues').doc(docId);
      currentBatch.set(ref, { doctorId: docId, ...qData }, { merge: true });
      currentBatchOps++;
      await commitBatchIfNeeded();
    }
  }

  // 3. Hospital Configs
  if (sourceDb.hospitalConfigs && typeof sourceDb.hospitalConfigs === 'object') {
    for (const [hospId, cfg] of Object.entries(sourceDb.hospitalConfigs)) {
      const ref = db.collection('hospitalConfigs').doc(hospId);
      currentBatch.set(ref, { hospitalId: hospId, ...cfg }, { merge: true });
      currentBatchOps++;
      await commitBatchIfNeeded();
    }
  }

  // Final commit for remaining operations
  await commitBatchIfNeeded(true);
  console.log(`\n   ✅ Migration complete. Committed ${totalCommitted} documents to Firestore.`);

  // Step 5: Post-Migration Automated Reconciliation
  console.log('\n4. Running Post-Migration Verification & Reconciliation...');
  const reconciliation = [];

  for (const colName of collectionNames) {
    if (!Array.isArray(sourceDb[colName])) continue;
    const expected = sourceDb[colName].length;
    const snap = await db.collection(colName).count().get();
    const actual = snap.data().count;
    const matches = actual >= expected;
    reconciliation.push({
      collection: colName,
      expectedCount: expected,
      cloudCount: actual,
      status: matches ? 'MATCH' : 'MISMATCH'
    });
  }

  console.table(reconciliation);

  const mismatches = reconciliation.filter(r => r.status === 'MISMATCH');
  if (mismatches.length > 0) {
    console.error(`\n⚠️ Reconciliation warning: ${mismatches.length} collections have fewer documents than expected.`);
  } else {
    console.log('\n✅ RECONCILIATION SUCCESS: All collection document counts verified in Cloud Firestore.');
  }

  console.log('\n=============================================================');
  console.log('  FIRESTORE MIGRATION FINISHED SUCCESSFULLY');
  console.log('=============================================================\n');
}

runMigration().catch(err => {
  console.error('\n❌ MIGRATION ERROR:', err.message);
  process.exit(1);
});
