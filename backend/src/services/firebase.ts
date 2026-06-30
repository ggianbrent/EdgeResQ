import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'fs';
import { join } from 'path';


if (!getApps().length) {
  try {
    const serviceAccountPath = join(process.cwd(), 'firebase-adminsdk.json');
    const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf8'));

    initializeApp({
      credential: cert(serviceAccount)
    });
    
    console.log('[Firestore Database]: Production connection established successfully.');
  } catch (error) {
    console.error('[Firestore Database]: Connection failed. Verify firebase-adminsdk.json exists.', error);
  }
}

export const db = getFirestore();