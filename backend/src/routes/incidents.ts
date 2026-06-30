import { Hono } from 'hono';
import { GoogleGenAI } from '@google/genai';
import { calculateTrustScore } from '../services/trust.ts';
import { db } from '../services/firebase.ts';

export const incidentRouter = new Hono();
const ai = new GoogleGenAI({});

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

    // 4. Commit the record to our live 'incidents' cloud firestore collection
    const documentReference = await db.collection('incidents').add(newIncident);

    return c.json({
      success: true,
      message: 'Incident ingested and committed cleanly to Firestore',
      incidentId: documentReference.id,
      incidentState: trustResult.status,
      trustScore: trustResult.score,
      assessment: geminiResponse.text
    }, 201);

  } catch (error) {
    return c.json({ success: false, error: (error as Error).message }, 500);
  }
});