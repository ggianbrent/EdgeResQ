import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

const loadServiceAccount = () => {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
  }

  const serviceAccountPath = join(process.cwd(), 'firebase-adminsdk.json');

  if (existsSync(serviceAccountPath)) {
    return JSON.parse(readFileSync(serviceAccountPath, 'utf8'));
  }

  return null;
};

if (!getApps().length) {
  try {
    const serviceAccount = loadServiceAccount();

    if (serviceAccount) {
      initializeApp({
        credential: cert(serviceAccount)
      });
    } else {
      initializeApp();
    }
    
    console.log('[Firestore Database]: Firebase Admin initialized successfully.');
  } catch (error) {
    console.error('[Firestore Database]: Firebase Admin initialization failed.', error);
  }
}

export const db = getFirestore();
