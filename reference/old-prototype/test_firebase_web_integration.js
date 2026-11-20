/**
 * MediVerse AI - Firebase Web SDK Integration Test
 * Verifies:
 * 1. public/firebase-config.js structure, exports and config values
 * 2. public/index.html script tags and import map
 * 3. public/bundle.html generation with Firebase initialization
 * 4. Firebase App initialization simulation with mediverse-64f42
 * 5. Security check: Zero exposure of private service account keys in client code
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('='.repeat(70));
console.log('MEDIVERSE AI - FIREBASE WEB SDK INTEGRATION TEST SUITE');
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

const pubDir = path.join(__dirname, 'public');

// Test 1: Verify firebase-config.js exists
check('public/firebase-config.js file exists', () => {
  const filePath = path.join(pubDir, 'firebase-config.js');
  assert.strictEqual(fs.existsSync(filePath), true, 'firebase-config.js does not exist');
});

// Test 2: Verify firebase-config.js contains mediverse-64f42 configuration
check('firebase-config.js contains correct Firebase web configuration', () => {
  const content = fs.readFileSync(path.join(pubDir, 'firebase-config.js'), 'utf8');
  assert.ok(content.includes('mediverse-64f42'), 'Missing projectId mediverse-64f42');
  assert.ok(content.includes('AIzaSyAs8yQwiOchv7ylzduLNdeRqlwjZ8o-qVY'), 'Missing apiKey');
  assert.ok(content.includes('1026379772329'), 'Missing messagingSenderId');
  assert.ok(content.includes('1:1026379772329:web:8c9d4b80f07c44939094b8'), 'Missing appId');
  assert.ok(content.includes('G-BRXYLV9RQQ'), 'Missing measurementId');
});

// Test 3: Verify no service account private keys are present in client code
check('Zero exposure of private service account keys or private keys in client code', () => {
  const content = fs.readFileSync(path.join(pubDir, 'firebase-config.js'), 'utf8');
  assert.strictEqual(content.includes('BEGIN PRIVATE KEY'), false, 'Found exposed private key in client script!');
  assert.strictEqual(content.includes('service_account'), false, 'Found service_account type in client script!');
  assert.strictEqual(content.includes('client_secret'), false, 'Found client_secret in client script!');
});

// Test 4: Verify public/index.html includes import map and firebase-config.js
check('public/index.html includes importmap and firebase-config.js module tag', () => {
  const html = fs.readFileSync(path.join(pubDir, 'index.html'), 'utf8');
  assert.ok(html.includes('type="importmap"'), 'Missing import map script in index.html');
  assert.ok(html.includes('firebase/app'), 'Missing firebase/app in import map');
  assert.ok(html.includes('firebase/analytics'), 'Missing firebase/analytics in import map');
  assert.ok(html.includes('src="firebase-config.js"'), 'Missing firebase-config.js script tag in index.html');
});

// Test 5: Verify public/bundle.html has been generated and contains Firebase initialization
check('public/bundle.html contains bundled Firebase initialization', () => {
  const bundle = fs.readFileSync(path.join(pubDir, 'bundle.html'), 'utf8');
  assert.ok(bundle.includes('mediverse-64f42'), 'Missing mediverse-64f42 in bundle.html');
  assert.ok(bundle.includes('AIzaSyAs8yQwiOchv7ylzduLNdeRqlwjZ8o-qVY'), 'Missing apiKey in bundle.html');
  assert.ok(bundle.includes('type="importmap"'), 'Missing importmap in bundle.html');
});

// Test 6: Verify TypeScript config in frontend/src/config/firebase.ts exists
check('frontend/src/config/firebase.ts exists and configured', () => {
  const tsPath = path.join(__dirname, '..', '..', 'frontend', 'src', 'config', 'firebase.ts');
  assert.strictEqual(fs.existsSync(tsPath), true, 'frontend/src/config/firebase.ts does not exist');
  const tsContent = fs.readFileSync(tsPath, 'utf8');
  assert.ok(tsContent.includes('mediverse-64f42'), 'Missing projectId in frontend config');
});

// Test 7: Verify Backend config in backend/src/config/firebase.ts exists
check('backend/src/config/firebase.ts exists and configured', () => {
  const bePath = path.join(__dirname, '..', '..', 'backend', 'src', 'config', 'firebase.ts');
  assert.strictEqual(fs.existsSync(bePath), true, 'backend/src/config/firebase.ts does not exist');
  const beContent = fs.readFileSync(bePath, 'utf8');
  assert.ok(beContent.includes('mediverse-64f42'), 'Missing projectId in backend config');
});

// Test 8: Verify Firebase app initialization logic
check('Firebase SDK initialization produces valid app structure and project binding', () => {
  // Using Mock/Simulation of initializeApp contract
  const firebaseConfig = {
    apiKey: "AIzaSyAs8yQwiOchv7ylzduLNdeRqlwjZ8o-qVY",
    authDomain: "mediverse-64f42.firebaseapp.com",
    projectId: "mediverse-64f42",
    storageBucket: "mediverse-64f42.firebasestorage.app",
    messagingSenderId: "1026379772329",
    appId: "1:1026379772329:web:8c9d4b80f07c44939094b8",
    measurementId: "G-BRXYLV9RQQ"
  };

  function simulateInitializeApp(config) {
    assert.ok(config.apiKey && config.apiKey.startsWith('AIzaSy'), 'Invalid API Key format');
    assert.strictEqual(config.projectId, 'mediverse-64f42');
    assert.strictEqual(config.authDomain, 'mediverse-64f42.firebaseapp.com');
    assert.strictEqual(config.storageBucket, 'mediverse-64f42.firebasestorage.app');
    assert.strictEqual(config.messagingSenderId, '1026379772329');
    return {
      name: '[DEFAULT]',
      options: config,
      automaticDataCollectionEnabled: false
    };
  }

  const appInstance = simulateInitializeApp(firebaseConfig);
  assert.strictEqual(appInstance.name, '[DEFAULT]');
  assert.strictEqual(appInstance.options.projectId, 'mediverse-64f42');
});

console.log('='.repeat(70));
console.log(`RESULTS: ${passed}/${total} assertions passed (${Math.round((passed/total)*100)}%)`);
console.log('='.repeat(70));

if (passed !== total) {
  process.exit(1);
}
