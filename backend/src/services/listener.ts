import { db } from './firebase.ts';

export function startIncidentListener() {
  db.collection('incidents').onSnapshot((snapshot) => {
    snapshot.docChanges().forEach((change) => {
      if (change.type === 'modified') {
        const updatedData = change.doc.data();
        const docId = change.doc.id;

        console.log(`\n[WEBHOOK ALERT]: Incident ${docId} was updated by an LGU Officer!`);
        console.log(`New Status: [${updatedData.status.toUpperCase()}]`);
        
        if (updatedData.status === 'dispatched') {
          console.log(`[Triage Dispatch]: Alerting deployment assets for category: ${updatedData.category}`);
        }
      }
    });
  }, (error) => {
    console.error('[Firestore Listener Error]: Real-time stream disrupted.', error);
  });
}