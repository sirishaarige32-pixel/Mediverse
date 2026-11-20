/**
 * MediVerse AI - Reusable Server-Side Firebase Admin Initialization (TypeScript Backend)
 * Project ID: mediverse-64f42
 */
import * as fs from 'fs';
import * as path from 'path';

export const DEFAULT_PROJECT_ID = 'mediverse-64f42';

let adminInstance: any = null;
let firestoreInstance: any = null;

export function isFirebaseConfigured(): { configured: boolean; strategy: string; details: string } {
  const keyPath = process.env.FIREBASE_SERVICE_ACCOUNT_KEY_PATH || path.join(process.cwd(), 'credentials', 'serviceAccountKey.json');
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

export function initFirebaseAdmin(options: any = {}): any {
  if (adminInstance) {
    return adminInstance;
  }

  // Dynamic import/require so backend can boot without hard crash if not yet installed in backend package
  const admin = require('firebase-admin');

  if (admin.apps && admin.apps.length > 0) {
    adminInstance = admin.app();
    return adminInstance;
  }

  const keyPath = process.env.FIREBASE_SERVICE_ACCOUNT_KEY_PATH || path.join(process.cwd(), 'credentials', 'serviceAccountKey.json');
  const projectId = process.env.FIREBASE_PROJECT_ID || DEFAULT_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;

  let credential: any = null;
  let resolvedProjectId = projectId;

  if (fs.existsSync(keyPath)) {
    const raw = fs.readFileSync(keyPath, 'utf8');
    const parsed = JSON.parse(raw);
    credential = admin.credential.cert(parsed);
    resolvedProjectId = parsed.project_id || resolvedProjectId;
  } else if (projectId && clientEmail && privateKey) {
    credential = admin.credential.cert({
      projectId,
      clientEmail,
      privateKey: privateKey.replace(/\\n/g, '\n')
    });
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    credential = admin.credential.applicationDefault();
  } else {
    throw new Error(
      `[FirebaseAdmin] Cannot initialize Firebase Admin: Missing credentials for project "${resolvedProjectId}".`
    );
  }

  adminInstance = admin.initializeApp({
    credential,
    projectId: resolvedProjectId,
    ...options
  });

  return adminInstance;
}

export function getFirestore(): any {
  if (firestoreInstance) {
    return firestoreInstance;
  }
  const app = initFirebaseAdmin();
  firestoreInstance = app.firestore();
  firestoreInstance.settings({ ignoreUndefinedProperties: true });
  return firestoreInstance;
}
