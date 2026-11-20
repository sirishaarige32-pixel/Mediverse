/**
 * MediVerse AI — Minimal Server-Side Cloud Firestore Connection Test
 * Project ID: mediverse-64f42
 *
 * Requirements:
 * - Uses ONLY a dedicated, non-sensitive collection: '_integration_tests'
 * - NEVER stores or accesses patient data, prescriptions, or clinical records
 * - If credentials are not supplied, gracefully pauses and outputs configuration instructions
 */

const path = require('path');
const { isFirebaseConfigured, getFirestore, DEFAULT_PROJECT_ID } = require('../services/firebase_admin');

async function runTest() {
  console.log('='.repeat(70));
  console.log('MEDIVERSE AI — SERVER-SIDE FIRESTORE CONNECTION DIAGNOSTIC');
  console.log('='.repeat(70));
  console.log(`Target Project ID: ${DEFAULT_PROJECT_ID}`);

  const status = isFirebaseConfigured();
  console.log(`Credential Status: ${status.configured ? 'AVAILABLE' : 'PENDING'}`);
  console.log(`Resolution Strategy: ${status.strategy}`);
  console.log(`Details: ${status.details}`);
  console.log('-'.repeat(70));

  if (!status.configured) {
    console.log('\n[SAFE PAUSE] Server-side Firebase credentials are not yet configured.');
    console.log('Per instructions, the live Firestore connection test is paused before execution.');
    console.log('\nTo complete the connection, configure your credentials using either method:');
    console.log('\nOption A (Recommended for Local Development):');
    console.log('  1. Open Firebase Console: https://console.firebase.google.com/project/mediverse-64f42/settings/serviceaccounts/adminsdk');
    console.log('  2. Click "Generate new private key" to download your serviceAccountKey.json.');
    console.log('  3. Place the downloaded JSON file in:');
    console.log(`     ${path.resolve(__dirname, '..', 'credentials', 'serviceAccountKey.json')}`);
    console.log('     (This directory is strictly ignored by .gitignore and will never be committed)');
    console.log('\nOption B (Environment Variables):');
    console.log('  Add the following variables to your local .env:');
    console.log('     FIREBASE_PROJECT_ID=mediverse-64f42');
    console.log('     FIREBASE_CLIENT_EMAIL=your-service-account-email@mediverse-64f42.iam.gserviceaccount.com');
    console.log('     FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\\n...\\n-----END PRIVATE KEY-----\\n"');
    console.log('='.repeat(70));
    return { status: 'PENDING_CREDENTIALS', configured: false };
  }

  console.log('\n[EXECUTING] Connecting to Cloud Firestore via Firebase Admin SDK...');
  try {
    const db = getFirestore();
    const testCollection = db.collection('_integration_tests');
    const testDocId = `smoke-test-${Date.now()}`;
    const testPayload = {
      testId: testDocId,
      service: 'MediVerse AI Backend Core',
      projectId: DEFAULT_PROJECT_ID,
      environment: process.env.NODE_ENV || 'development',
      status: 'HEALTHY',
      timestamp: new Date().toISOString()
    };

    console.log(`  Writing non-sensitive probe document to collection "_integration_tests" [id: ${testDocId}]...`);
    await testCollection.doc(testDocId).set(testPayload);
    console.log('  ✅ Document write successful.');

    console.log(`  Verifying document read back from Cloud Firestore...`);
    const docSnap = await testCollection.doc(testDocId).get();
    if (!docSnap.exists) {
      throw new Error('Test document written was not found on read-back.');
    }
    const data = docSnap.data();
    if (data.status !== 'HEALTHY' || data.projectId !== DEFAULT_PROJECT_ID) {
      throw new Error('Test document data mismatch on verification.');
    }
    console.log('  ✅ Document read verification successful.');

    console.log(`  Cleaning up diagnostic document...`);
    await testCollection.doc(testDocId).delete();
    console.log('  ✅ Diagnostic document deleted cleanly.');

    console.log('\n' + '='.repeat(70));
    console.log('RESULT: Cloud Firestore server-side connection verified successfully! (100% OK)');
    console.log('='.repeat(70));
    return { status: 'SUCCESS', configured: true };
  } catch (err) {
    console.error('\n❌ Firestore connection error:', err.message);
    console.log('='.repeat(70));
    throw err;
  }
}

if (require.main === module) {
  runTest()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = { runTest };
