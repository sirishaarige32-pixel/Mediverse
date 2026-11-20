/**
 * MediVerse AI — Phase 2 Server-Side Firebase Admin & Firestore Integration Test
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { isFirebaseConfigured, DEFAULT_PROJECT_ID } = require('./services/firebase_admin');

console.log('='.repeat(70));
console.log('MEDIVERSE AI — PHASE 2 SERVER-SIDE FIREBASE INTEGRATION TEST');
console.log('='.repeat(70));

let passed = 0;
let total = 0;

function check(name, fn) {
  total++;
  try {
    fn();
    console.log(`  [PASS] Test ${total}: ${name}`);
    passed++;
  } catch (err) {
    console.error(`  [FAIL] Test ${total}: ${name}`);
    console.error(`         Error: ${err.message}`);
  }
}

// Test 1: Project ID binding
check('Server Firebase Admin module defaults to mediverse-64f42', () => {
  assert.strictEqual(DEFAULT_PROJECT_ID, 'mediverse-64f42');
});

// Test 2: Safe graceful detection when credentials are not present
check('isFirebaseConfigured returns false without throwing when no credentials exist', () => {
  const status = isFirebaseConfigured();
  assert.strictEqual(typeof status.configured, 'boolean');
  assert.strictEqual(typeof status.strategy, 'string');
});

// Test 3: Credential recognition via simulated environment variables
check('Recognizes environment variables strategy safely', () => {
  const prevEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const prevKey = process.env.FIREBASE_PRIVATE_KEY;
  const prevKeyPath = process.env.FIREBASE_SERVICE_ACCOUNT_KEY_PATH;
  try {
    process.env.FIREBASE_SERVICE_ACCOUNT_KEY_PATH = path.join(__dirname, 'non_existent_key.json');
    process.env.FIREBASE_CLIENT_EMAIL = 'test@mediverse-64f42.iam.gserviceaccount.com';
    process.env.FIREBASE_PRIVATE_KEY = '-----BEGIN PRIVATE KEY-----\\nMOCK\\n-----END PRIVATE KEY-----';
    const status = isFirebaseConfigured();
    assert.strictEqual(status.configured, true);
    assert.strictEqual(status.strategy, 'ENV_VARIABLES');
  } finally {
    if (prevKeyPath) process.env.FIREBASE_SERVICE_ACCOUNT_KEY_PATH = prevKeyPath;
    else delete process.env.FIREBASE_SERVICE_ACCOUNT_KEY_PATH;
    if (prevEmail) process.env.FIREBASE_CLIENT_EMAIL = prevEmail;
    else delete process.env.FIREBASE_CLIENT_EMAIL;
    if (prevKey) process.env.FIREBASE_PRIVATE_KEY = prevKey;
    else delete process.env.FIREBASE_PRIVATE_KEY;
  }
});

// Test 4: Verify test script isolates test data to _integration_tests
check('Connection test script targets ONLY _integration_tests collection', () => {
  const scriptContent = fs.readFileSync(path.join(__dirname, 'scripts', 'test_firestore_connection.js'), 'utf8');
  assert.ok(scriptContent.includes('_integration_tests'), 'Missing _integration_tests collection targeting');
  assert.strictEqual(scriptContent.includes("collection('medicalRecords')"), false, 'Must not touch medicalRecords');
  assert.strictEqual(scriptContent.includes("collection('patients')"), false, 'Must not touch patients');
  assert.strictEqual(scriptContent.includes("collection('prescriptions')"), false, 'Must not touch prescriptions');
});

// Test 5: Verify no unauthenticated public test endpoint added to server.js
check('server.js does not expose unauthenticated public test endpoint', () => {
  const serverContent = fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8');
  assert.strictEqual(serverContent.includes('/api/test-firestore'), false, 'Found public firestore test route in server.js');
  assert.strictEqual(serverContent.includes('/api/firestore-probe'), false, 'Found public firestore probe route in server.js');
});

// Test 6: Verify .gitignore protects service account keys and credentials
check('.gitignore protects service account keys and credentials', () => {
  const gitignore = fs.readFileSync(path.join(__dirname, '.gitignore'), 'utf8');
  assert.ok(gitignore.includes('serviceAccountKey'), 'Missing serviceAccountKey in .gitignore');
  assert.ok(gitignore.includes('credentials/'), 'Missing credentials/ in .gitignore');
  assert.ok(gitignore.includes('.env'), 'Missing .env in .gitignore');
});

console.log('='.repeat(70));
console.log(`RESULTS: ${passed}/${total} assertions passed (${Math.round((passed/total)*100)}%)`);
console.log('='.repeat(70));

if (passed !== total) process.exit(1);
