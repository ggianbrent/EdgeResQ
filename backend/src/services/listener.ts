import { db } from './firebase.ts';

export function startIncidentListener() {
  console.log('[Firestore Listener]: Initializing real-time webhook event stream...');

  const incidentsRef = db.collection('incidents');

  incidentsRef.onSnapshot(
    (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        const docData = change.doc.data();
        const docId = change.doc.id;

        if (change.type === 'modified') {
          console.log(`\n[WEBHOOK ALERT]: Database modification detected for Incident ID: ${docId}`);
          triggerStatusSideEffects(docId, docData);
        }
      });
    },
    (error) => {
      console.error('[Firestore Listener Error]: Connection to cloud stream disrupted.', error);
    }
  );
}

function triggerStatusSideEffects(docId: string, data: any) {
  const currentStatus = data.status.toLowerCase();
  const category = data.category;
  const reporterId = data.reporterId || "Unknown Citizen";

  switch (currentStatus) {
    case 'verified':
      console.log(`[System]: Incident ${docId} verified. Awaiting LGU manual dispatch.`);
      break;
      
    case 'dispatched':
      console.log(`[Triage Dispatch]: LGU has deployed resources for ${category.toUpperCase()}.`);
      // mock SMS gateway
      mockSendSmsPayload(reporterId, category, "Help is en route. Responders have been deployed to your location.");
      break;
      
    case 'resolved':
      console.log(`[Incident Closed]: Event ${docId} marked as resolved. Logging to historical analytics.`);
      break;
      
    default:
      console.log(`[Status Update]: Document shifted to an unhandled state: ${currentStatus}`);
  }
}

// Simulated SMS Gateway Function
async function mockSendSmsPayload(targetId: string, disasterType: string, message: string) {
  console.log(`>> Action: Compiling SMS return payload for reporter [${targetId}]...`);
  console.log(`>> Connecting to local GSM Mesh Node...`);
  
  await new Promise(resolve => setTimeout(resolve, 2000));

  const textBody = `EDGERESQ ALERT: Update regarding your ${disasterType.toUpperCase()} report. ${message}`;
  
  console.log(`\n🟢 [SMS SENT SUCCESSFULLY]`);
  console.log(`To: ${targetId}`);
  console.log(`Message: "${textBody}"`);
  console.log(`Status: Delivered via Mesh Network\n`);
}