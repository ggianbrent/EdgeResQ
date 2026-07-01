import { Hono } from 'hono';
import { decodeHexPayload } from '../utils/tokenizer.ts';
import { verifyIncidentTrust } from '../services/trust.ts';
import { db } from '../services/firebase.ts';
import { ok, fail } from '../utils/http.ts';

const smsRouter = new Hono();

smsRouter.post('/ingest', async (c) => {
  try {
    const rawText = await c.req.text();

    if (!rawText || rawText.trim() === '') {
      return fail(c, 400, 'EMPTY_PAYLOAD', 'Empty payload rejected.');
    }

    const parts = rawText.trim().split('|');

    if (parts.length !== 4) {
      return fail(c, 400, 'INVALID_SMS_FORMAT', 'Invalid SMS pipeline format.');
    }

    const citizenId = parts[0];
    const coords = parts[1].split(',');
    const severity = parts[2];
    const hexPayload = parts[3];

    const latitude = parseFloat(coords[0]);
    const longitude = parseFloat(coords[1]);

    if (isNaN(latitude) || isNaN(longitude)) {
      return fail(c, 400, 'INVALID_COORDINATES', 'Invalid coordinate formatting.');
    }

    const decodedData = decodeHexPayload(hexPayload);

    const isVerified = await verifyIncidentTrust(
      decodedData.category,
      latitude,
      longitude
    );

    const finalTrustScore = isVerified ? 1.0 : 0.4;
    const finalStatus = isVerified ? 'verified' : 'pending';

    const normalizedIncident = {
      source: 'sms_fallback',
      reporterId: citizenId,
      category: decodedData.category,
      latitude,
      longitude,
      severity,
      resourcesNeeded: decodedData.resourcesNeeded,
      status: finalStatus,
      trustScore: finalTrustScore,
      createdAt: new Date().toISOString(),
    };

    const writePromise = db.collection('incidents').add(normalizedIncident) as Promise<{ id: string }>;

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(
        () =>
          reject(
            new Error(
              'Cloud database connection timed out. Check server internet connection.'
            )
          ),
        15000
      )
    );

    const docRef = await Promise.race([writePromise, timeoutPromise]);

    console.log(`\n[FIRESTORE WRITE SUCCESS] Incident saved with Cloud ID: ${docRef.id}`);

    return ok(
      c,
      {
        success: true,
        message: 'Payload decoded and saved to cloud database securely.',
        incidentId: docRef.id,
        data: normalizedIncident,
      },
      201
    );
  } catch (error) {
    console.error('SMS processing collapse:', error);

    const message =
      error instanceof Error
        ? error.message
        : 'Internal routing error during SMS parsing.';

    return fail(
      c,
      500,
      'SMS_PROCESSING_ERROR',
      'Internal routing error during SMS parsing.',
      { cause: message }
    );
  }
});

export default smsRouter;