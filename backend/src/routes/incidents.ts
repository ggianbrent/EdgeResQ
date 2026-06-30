import { Hono } from 'hono';
import { GoogleGenAI } from '@google/genai';
import { calculateTrustScore } from '../services/trust.ts';
import { db } from '../services/firebase.ts';

export const incidentRouter = new Hono();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

incidentRouter.post('/ingest', async (c) => {
  try {
    const body = await c.req.json();
    const { category, latitude, longitude, severity, resourcesNeeded } = body;

    // 1. Evaluate the Algorithmic Trust Score fluidly on ingestion
    const trustResult = await calculateTrustScore(category, latitude, longitude);

    // 2. Feed structured parameters into Gemini for decision mapping context
    const geminiResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze this emergency data for our triage lifecycle. 
      Category: ${category}, Severity: ${severity}, Trust Matrix Status: ${trustResult.status}.
      Provide a brief 2-sentence structural hazard coordination assessment.`,
    });

    // 3. Construct our standard contract incident object payload
    const newIncident = {
      category,
      latitude,
      longitude,
      severity,
      resourcesNeeded: resourcesNeeded || [],
      status: trustResult.status, // Switches between pending or verified automatically
      trustScore: trustResult.score,
      assessment: geminiResponse.text,
      createdAt: new Date().toISOString()
    };

    // 4. Temporarily mock the Firestore commit to bypass credential errors
    // const documentReference = await db.collection('incidents').add(newIncident);
    const mockDocumentId = `mock-id-${Date.now()}`;
    
    console.log("\n[MOCK DB WRITE] Incident payload ready for Firestore:");
    console.log(JSON.stringify(newIncident, null, 2));

    return c.json({
      success: true,
      message: 'Incident ingested successfully (DB write mocked)',
      incidentId: mockDocumentId,
      incidentState: trustResult.status,
      trustScore: trustResult.score,
      assessment: geminiResponse.text
    }, 201);

  } catch (error) {
    return c.json({ success: false, error: (error as Error).message }, 500);
  }
});