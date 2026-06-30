import { Hono } from 'hono';
import { decodeHexPayload } from '../utils/tokenizer.ts';
import { calculateTrustScore } from '../services/trust.ts';
import { db } from '../services/firebase.ts';

const smsRouter = new Hono();

smsRouter.post('/ingest', async (c) => {
  try {
    // Reads the raw unformatted text stream from the incoming HTTP request body.
    const rawText = await c.req.text();

    // Rejects the network request immediately if the text body is missing.
    if (!rawText || rawText.trim() === '') {
      return c.text("Empty payload rejected.", 400);
    }

    // Splits the incoming string by the pipe delimiter into an array of strings.
    // Expected strict format: CITIZEN_ID|LATITUDE,LONGITUDE|SEVERITY|HEX_PAYLOAD
    const parts = rawText.trim().split('|');

    // Validates that exactly four distinct data segments exist.
    if (parts.length !== 4) {
      return c.text("Invalid SMS pipeline format.", 400);
    }

    const citizenId = parts[0];
    const coords = parts[1].split(',');
    const severity = parts[2];
    const hexPayload = parts[3];

    // Converts string coordinates into floating point numbers for geospatial processing.
    const latitude = parseFloat(coords[0]);
    const longitude = parseFloat(coords[1]);

    if (isNaN(latitude) || isNaN(longitude)) {
      return c.text("Invalid coordinate formatting.", 400);
    }

    // Expands the compressed 25-byte string into explicit category and resource arrays.
    const decodedData = decodeHexPayload(hexPayload);

    // Runs the coordinates and category through the live environmental validation arrays.
    const trustResult = await calculateTrustScore(decodedData.category, latitude, longitude);

    // Constructs a standardized data object matching the primary JSON ingestion layout.
    const normalizedIncident = {
      source: "sms_fallback",
      reporterId: citizenId,
      category: decodedData.category,
      latitude,
      longitude,
      severity,
      resourcesNeeded: decodedData.resourcesNeeded,
      status: trustResult.status,
      trustScore: trustResult.score,
      createdAt: new Date().toISOString()
    };

    // Create the database write task
    const writePromise = db.collection('incidents').add(normalizedIncident) as any; // Type assertion to any to bypass strict type checks for Firestore document reference
    
    // 15s timeout to prevent indefinite hanging if Firestore is unreachable
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error("Cloud database connection timed out. Check server internet connection.")), 15000)
    );

    const docRef = await Promise.race([writePromise, timeoutPromise]);

    console.log(`\n[FIRESTORE WRITE SUCCESS] Incident saved with Cloud ID: ${docRef.id}`);

    return c.json({
      success: true,
      message: "Payload decoded and saved to cloud database securely.",
      incidentId: docRef.id,
      data: normalizedIncident
    }, 201);

  } catch (error) {
    // Captures internal decoding errors and prevents the server instance from crashing.
    console.error("SMS processing collapse:", error);
    return c.text("Internal routing error during SMS parsing.", 500);
  }
});

export default smsRouter;