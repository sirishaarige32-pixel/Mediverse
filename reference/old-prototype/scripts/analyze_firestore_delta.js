/**
 * MediVerse AI — Safe Read-Only Firestore Delta & Diff Analyzer
 *
 * Strictly Read-Only:
 * - Never writes, creates, updates, or deletes any documents.
 * - Compares local db.json with Cloud Firestore collections.
 * - Identifies:
 *    1. Missing documents in Cloud (New in local)
 *    2. Identical documents (In sync)
 *    3. Modified / Changed documents (Content delta)
 *    4. Cloud-only documents (Not in local)
 * - Probes status of the 3 required composite indexes.
 */

const fs = require('fs');
const path = require('path');
const { FirestoreDriver } = require('../services/db_adapter');

const KEY_PATH = path.resolve(__dirname, '..', 'credentials', 'serviceAccountKey.json');
const DB_PATH = path.resolve(__dirname, '..', 'db.json');

process.env.FIREBASE_SERVICE_ACCOUNT_KEY_PATH = KEY_PATH;

function deepDiff(obj1, obj2, prefix = '') {
  const diffs = [];
  if (obj1 === obj2) return diffs;
  if (!obj1 || !obj2 || typeof obj1 !== 'object' || typeof obj2 !== 'object') {
    diffs.push({ path: prefix, val1: obj1, val2: obj2 });
    return diffs;
  }
  const allKeys = new Set([...Object.keys(obj1), ...Object.keys(obj2)]);
  for (const k of allKeys) {
    const p = prefix ? `${prefix}.${k}` : k;
    if (!(k in obj1)) {
      diffs.push({ path: p, type: 'MISSING_IN_LOCAL', cloudVal: obj2[k] });
    } else if (!(k in obj2)) {
      diffs.push({ path: p, type: 'MISSING_IN_CLOUD', localVal: obj1[k] });
    } else if (typeof obj1[k] === 'object' && typeof obj2[k] === 'object' && obj1[k] !== null && obj2[k] !== null) {
      if (Array.isArray(obj1[k]) !== Array.isArray(obj2[k])) {
        diffs.push({ path: p, type: 'TYPE_MISMATCH', localVal: obj1[k], cloudVal: obj2[k] });
      } else if (JSON.stringify(obj1[k]) !== JSON.stringify(obj2[k])) {
        diffs.push({ path: p, type: 'VALUE_DIFF', localVal: obj1[k], cloudVal: obj2[k] });
      }
    } else if (obj1[k] !== obj2[k]) {
      diffs.push({ path: p, type: 'VALUE_DIFF', localVal: obj1[k], cloudVal: obj2[k] });
    }
  }
  return diffs;
}

async function runDeltaAnalysis() {
  console.log('='.repeat(80));
  console.log('  MEDIVERSE AI — FIRESTORE DELTA & DIFF ANALYSIS (READ-ONLY)');
  console.log('='.repeat(80));

  const sourceDb = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  const driver = new FirestoreDriver();
  await driver.initialize();
  const db = driver.firestore;

  console.log('Connected to Cloud Firestore. Comparing collections...\n');

  const deltaSummary = [];
  const detailedMissing = {};
  const detailedModified = {};

  const collectionNames = Object.keys(sourceDb);

  for (const colName of collectionNames) {
    const localVal = sourceDb[colName];

    // Build local map: docId -> data
    const localMap = new Map();
    if (Array.isArray(localVal)) {
      localVal.forEach((item, idx) => {
        if (item && typeof item === 'object') {
          const docId = String(item.id || item.patientId || `doc_${idx}`);
          localMap.set(docId, item);
        }
      });
    } else if (colName === 'profile' && typeof localVal === 'object' && localVal !== null) {
      localMap.set('primary', localVal);
    } else if (typeof localVal === 'object' && localVal !== null) {
      for (const [k, v] of Object.entries(localVal)) {
        localMap.set(k, { id: k, ...v });
      }
    }

    // Fetch cloud documents for this collection
    const cloudMap = new Map();
    try {
      const snap = await db.collection(colName).get();
      snap.docs.forEach(doc => {
        cloudMap.set(doc.id, doc.data());
      });
    } catch (e) {
      console.warn(`  Could not read collection ${colName}:`, e.message);
    }

    let identicalCount = 0;
    let missingInCloudCount = 0;
    let modifiedCount = 0;
    const missingIds = [];
    const modifiedIds = [];

    for (const [docId, localDoc] of localMap.entries()) {
      if (!cloudMap.has(docId)) {
        missingInCloudCount++;
        missingIds.push(docId);
      } else {
        const cloudDoc = cloudMap.get(docId);
        const diffs = deepDiff(localDoc, cloudDoc);
        if (diffs.length === 0) {
          identicalCount++;
        } else {
          modifiedCount++;
          modifiedIds.push({ docId, diffCount: diffs.length, sampleDiff: diffs[0] });
        }
      }
    }

    let cloudOnlyCount = 0;
    const cloudOnlyIds = [];
    for (const docId of cloudMap.keys()) {
      if (!localMap.has(docId)) {
        cloudOnlyCount++;
        cloudOnlyIds.push(docId);
      }
    }

    deltaSummary.push({
      collection: colName,
      localTotal: localMap.size,
      cloudTotal: cloudMap.size,
      identical: identicalCount,
      missingInCloud: missingInCloudCount,
      modified: modifiedCount,
      cloudOnly: cloudOnlyCount
    });

    if (missingIds.length > 0) detailedMissing[colName] = missingIds;
    if (modifiedIds.length > 0) detailedModified[colName] = modifiedIds;
  }

  console.table(deltaSummary);

  // Probe the 3 composite indexes to check if they have been created or are still requiring creation
  console.log('\n--- PROBING COMPOSITE INDEX STATUS ---');
  const indexStatus = [];

  // Index 1: appointments
  try {
    const snap1 = await db.collection('appointments').where('doctorId', '==', 'doc_1').where('date', '==', '2026-05-18').orderBy('time').limit(1).get();
    indexStatus.push({
      index: 'appointments (doctorId, date, time)',
      status: 'READY / ACTIVE',
      details: 'Query executed successfully with 0 errors'
    });
    console.log('  [INDEX READY] appointments: Composite index is active.');
  } catch (err) {
    const isBuilding = err.message && err.message.includes('currently being built');
    const isMissing = err.message && err.message.includes('requires an index');
    indexStatus.push({
      index: 'appointments (doctorId, date, time)',
      status: isBuilding ? 'BUILDING' : (isMissing ? 'NOT_CREATED' : 'ERROR'),
      details: err.message
    });
    console.log(`  [INDEX ${indexStatus[indexStatus.length - 1].status}] appointments: ${err.message}`);
  }

  // Index 2: queueTokens
  try {
    const snap2 = await db.collection('queueTokens').where('hospitalId', '==', 'hosp_1').where('department', '==', 'Cardiology').orderBy('sequenceNumber', 'desc').limit(1).get();
    indexStatus.push({
      index: 'queueTokens (hospitalId, department, sequenceNumber)',
      status: 'READY / ACTIVE',
      details: 'Query executed successfully with 0 errors'
    });
    console.log('  [INDEX READY] queueTokens: Composite index is active.');
  } catch (err) {
    const isBuilding = err.message && err.message.includes('currently being built');
    const isMissing = err.message && err.message.includes('requires an index');
    indexStatus.push({
      index: 'queueTokens (hospitalId, department, sequenceNumber)',
      status: isBuilding ? 'BUILDING' : (isMissing ? 'NOT_CREATED' : 'ERROR'),
      details: err.message
    });
    console.log(`  [INDEX ${indexStatus[indexStatus.length - 1].status}] queueTokens: ${err.message}`);
  }

  // Index 3: medicalRecords
  try {
    const snap3 = await db.collection('medicalRecords').where('patientId', '==', 'MV-DEMO-001').orderBy('createdAt', 'desc').limit(1).get();
    indexStatus.push({
      index: 'medicalRecords (patientId, createdAt)',
      status: 'READY / ACTIVE',
      details: 'Query executed successfully with 0 errors'
    });
    console.log('  [INDEX READY] medicalRecords: Composite index is active.');
  } catch (err) {
    const isBuilding = err.message && err.message.includes('currently being built');
    const isMissing = err.message && err.message.includes('requires an index');
    indexStatus.push({
      index: 'medicalRecords (patientId, createdAt)',
      status: isBuilding ? 'BUILDING' : (isMissing ? 'NOT_CREATED' : 'ERROR'),
      details: err.message
    });
    console.log(`  [INDEX ${indexStatus[indexStatus.length - 1].status}] medicalRecords: ${err.message}`);
  }

  const outputResult = {
    timestamp: new Date().toISOString(),
    deltaSummary,
    detailedMissing,
    detailedModified,
    indexStatus
  };

  fs.writeFileSync(
    path.resolve(__dirname, '..', 'scratch_firestore_delta_result.json'),
    JSON.stringify(outputResult, null, 2),
    'utf8'
  );

  console.log('\nAnalysis complete. Results stored in scratch_firestore_delta_result.json');
}

runDeltaAnalysis().catch(err => {
  console.error('Delta analysis failed:', err);
  process.exit(1);
});
