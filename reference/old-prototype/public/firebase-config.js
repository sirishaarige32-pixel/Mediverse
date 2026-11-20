/**
 * MediVerse AI - Official Firebase Web SDK Configuration & Initialization
 * Project ID: mediverse-64f42
 *
 * This module initializes the official Firebase v10+ client SDK.
 * Public web app keys are stored safely here. Service account private keys are NEVER exposed on the client.
 */
import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported as isAnalyticsSupported } from "firebase/analytics";

// Official MediVerse AI Web App Firebase Configuration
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
export const app = initializeApp(firebaseConfig);

// Initialize Analytics with environment safety guards (graceful fallback if cookies/storage are restricted)
export let analytics = null;
if (typeof window !== "undefined") {
  isAnalyticsSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
        console.log("[Firebase Analytics] Initialized successfully for MediVerse AI");
      }
    })
    .catch(() => {
      // Graceful fallback for non-browser / adblocker environments
    });

  // Attach safe read-only metadata to window for runtime health-checks
  window.__MEDIVERSE_FIREBASE__ = {
    app,
    getAnalytics: () => analytics,
    config: {
      projectId: firebaseConfig.projectId,
      authDomain: firebaseConfig.authDomain,
      storageBucket: firebaseConfig.storageBucket,
      appId: firebaseConfig.appId,
      measurementId: firebaseConfig.measurementId
    },
    isInitialized: true,
    version: "10.12.2"
  };

  console.log(`[Firebase SDK] Initialized successfully for project: ${firebaseConfig.projectId}`);
}

export default app;
