/**
 * MediVerse AI — Reusable Server-Side Firebase Admin & Firestore Initialization
 * Project ID: mediverse-64f42
 *
 * Security Requirements:
 * - Never expose private keys or credentials in client bundles or public APIs.
 * - Credentials must be loaded from protected local filesystem or environment variables.
 * - Server startup must never crash if credentials are not yet supplied.
 */

const fs = require('fs');
const path = require('path');

const DEFAULT_PROJECT_ID = 'mediverse-64f42';

let adminInstance = null;
let firestoreInstance = null;

/**
 * Checks whether Firebase Admin credentials are configured in the environment.
 * @returns {{ configured: boolean, strategy: string, details: string }}
 */
function isFirebaseConfigured() {
  const keyPath = process.env.FIREBASE_SERVICE_ACCOUNT_KEY_PATH || path.join(__dirname, '..', 'credentials', 'serviceAccountKey.json');
  const projectId = process.env.FIREBASE_PROJECT_ID || DEFAULT_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (fs.existsSync(keyPath)) {
    return {
      configured: true,
      strategy: 'KEY_FILE',
      details: `Service account key file located at: ${keyPath}`
    };
  }

  if (projectId && clientEmail && privateKey) {
    return {
      configured: true,
      strategy: 'ENV_VARIABLES',
      details: `Configured via FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY for project: ${projectId}`
    };
  }

  if (process.env.GOOGLE_APPLICATION_CREDENTIALS && fs.existsSync(process.env.GOOGLE_APPLICATION_CREDENTIALS)) {
    return {
      configured: true,
      strategy: 'ADC',
      details: `Configured via GOOGLE_APPLICATION_CREDENTIALS at: ${process.env.GOOGLE_APPLICATION_CREDENTIALS}`
    };
  }

  return {
    configured: false,
    strategy: 'NONE',
    details: 'No Firebase service account key file or environment credentials found. Place serviceAccountKey.json in ./credentials/ or set FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY.'
  };
}

/**
 * Lazily initializes and returns the Firebase Admin SDK instance.
 * @param {object} [options]
 * @returns {object} Firebase Admin App instance
 */
function initFirebaseAdmin(options = {}) {
  if (adminInstance) {
    return adminInstance;
  }

  const admin = require('firebase-admin');

  // Support both legacy (admin.credential.cert) and v14+ modular (admin.cert) CommonJS exports
  const certFn = (admin.credential && typeof admin.credential.cert === 'function')
    ? admin.credential.cert.bind(admin.credential)
    : (typeof admin.cert === 'function' ? admin.cert.bind(admin) : null);

  const adcFn = (admin.credential && typeof admin.credential.applicationDefault === 'function')
    ? admin.credential.applicationDefault.bind(admin.credential)
    : (typeof admin.applicationDefault === 'function' ? admin.applicationDefault.bind(admin) : null);

  // Reuse existing default app if already initialized in process
  const existingApps = admin.getApps ? admin.getApps() : (admin.apps || []);
  if (existingApps.length > 0) {
    adminInstance = admin.getApp ? admin.getApp() : admin.app();
    return adminInstance;
  }

  const keyPath = process.env.FIREBASE_SERVICE_ACCOUNT_KEY_PATH || path.join(__dirname, '..', 'credentials', 'serviceAccountKey.json');
  const projectId = process.env.FIREBASE_PROJECT_ID || DEFAULT_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;

  let credential = null;
  let resolvedProjectId = projectId;

  // Strategy 1: Local serviceAccountKey.json file path
  if (fs.existsSync(keyPath)) {
    try {
      const raw = fs.readFileSync(keyPath, 'utf8');
      const parsed = JSON.parse(raw);
      if (!certFn) throw new Error('Firebase Admin SDK certificate function not found');
      credential = certFn(parsed);
      resolvedProjectId = parsed.project_id || resolvedProjectId;
      console.log(`[FirebaseAdmin] Initialized credentials from key file: ${keyPath}`);
    } catch (err) {
      throw new Error(`[FirebaseAdmin] Failed reading service account key at ${keyPath}: ${err.message}`);
    }
  }
  // Strategy 2: Explicit environment variables
  else if (projectId && clientEmail && privateKey) {
    if (!certFn) throw new Error('Firebase Admin SDK certificate function not found');
    credential = certFn({
      projectId,
      clientEmail,
      privateKey: privateKey.replace(/\\n/g, '\n')
    });
    console.log(`[FirebaseAdmin] Initialized credentials from environment variables for project: ${projectId}`);
  }
  // Strategy 3: Application Default Credentials (ADC)
  else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    if (!adcFn) throw new Error('Firebase Admin SDK applicationDefault function not found');
    credential = adcFn();
    console.log(`[FirebaseAdmin] Initialized using Google Application Default Credentials`);
  } else {
    throw new Error(
      `[FirebaseAdmin] Cannot initialize Firebase Admin: Missing credentials for project "${resolvedProjectId}". ` +
      `Please provide ./credentials/serviceAccountKey.json or set FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY.`
    );
  }

  adminInstance = admin.initializeApp({
    credential,
    projectId: resolvedProjectId,
    ...options
  });

  return adminInstance;
}

/**
 * Returns the Cloud Firestore client instance.
 * @returns {object} Firestore instance
 */
function getFirestore() {
  if (firestoreInstance) {
    return firestoreInstance;
  }

  const adminApp = initFirebaseAdmin();
  let firestore;

  try {
    const { getFirestore: getFs } = require('firebase-admin/firestore');
    firestore = getFs(adminApp);
  } catch (e) {
    if (adminApp.firestore) {
      firestore = adminApp.firestore();
    } else {
      throw e;
    }
  }

  firestore.settings({ ignoreUndefinedProperties: true });
  firestoreInstance = firestore;
  return firestoreInstance;
}

module.exports = {
  DEFAULT_PROJECT_ID,
  isFirebaseConfigured,
  initFirebaseAdmin,
  getFirestore
};
