/**
 * MediVerse AI - Official Firebase Client SDK Configuration (TypeScript Frontend)
 * Project ID: mediverse-64f42
 */
import { initializeApp, FirebaseApp } from 'firebase/app';
import { getAnalytics, isSupported as isAnalyticsSupported, Analytics } from 'firebase/analytics';

export const firebaseConfig = {
  apiKey: "AIzaSyAs8yQwiOchv7ylzduLNdeRqlwjZ8o-qVY",
  authDomain: "mediverse-64f42.firebaseapp.com",
  projectId: "mediverse-64f42",
  storageBucket: "mediverse-64f42.firebasestorage.app",
  messagingSenderId: "1026379772329",
  appId: "1:1026379772329:web:8c9d4b80f07c44939094b8",
  measurementId: "G-BRXYLV9RQQ"
};

// Initialize Firebase App
export const app: FirebaseApp = initializeApp(firebaseConfig);

// Initialize Analytics with environment safety guards
export let analytics: Analytics | null = null;
if (typeof window !== 'undefined') {
  isAnalyticsSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
        console.log('[Firebase Analytics] Initialized for React Frontend');
      }
    })
    .catch(() => {
      // Graceful fallback for non-browser / adblocker environments
    });
}

export default app;
