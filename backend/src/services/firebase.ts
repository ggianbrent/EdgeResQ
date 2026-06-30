/**
 * src/services/firebase.ts
 * Manages official server-side Firestore cloud infrastructure links for EdgeResQ
 */
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// In production, download your service account JSON credentials key file from 
// the Firebase Console settings and load it securely through environment variables.
const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON 
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)
  : null;

if (!getApps().length && serviceAccount) {
  initializeApp({
    credential: cert(serviceAccount)
  });
} else if (!getApps().length) {
  // Graceful local fallback configuration if credentials aren't loaded yet during testing
  initializeApp();
}

export const db = getFirestore();