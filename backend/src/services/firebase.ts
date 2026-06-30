/**
 * src/services/firebase.ts
 * Manages server-side Firestore cloud infrastructure links for EdgeResQ
 */
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

if (!getApps().length) {
  // Hardcode a mock projectId value directly into the initialization layer for testing
  initializeApp({ 
    projectId: 'edgeresq-prototype' 
  });
}

export const db = getFirestore();