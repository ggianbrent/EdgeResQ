import { Hono } from 'hono';
import { GoogleGenAI } from '@google/genai';
import { verifyIncidentTrust } from '../services/trust.ts';
import { db } from '../services/firebase.ts';

export const incidentRouter = new Hono();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

incidentRouter.post('/ingest', async (c) => {
  try {
    const body = await c.req.json();
    const { category, latitude, longitude, severity, resourcesNeeded } = body;

    const isVerified = await verifyIncidentTrust(
      body.category, 
      body.latitude, 
      body.longitude
    );

    const finalTrustScore = isVerified ? 1.0 : 0.4;

    const geminiResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze this emergency data for our triage lifecycle. 
      Category: ${category}, Severity: ${severity}, Trust Matrix Status: ${isVerified ? 'Verified' : 'Pending'}.
      Provide a brief 2-sentence structural hazard coordination assessment.`,
    });

    const newIncident = {
      category,
      latitude,
      longitude,
      severity,
      resourcesNeeded: resourcesNeeded || [],
      status: isVerified ? 'verified' : 'pending',
      trustScore: finalTrustScore,
      assessment: geminiResponse.text,
      createdAt: new Date().toISOString()
    };

    const documentReference = await db.collection('incidents').add(newIncident);
    const mockDocumentId = `mock-id-${Date.now()}`;
    
    console.log("\n[MOCK DB WRITE] Incident payload ready for Firestore:");
    console.log(JSON.stringify(newIncident, null, 2));

    return c.json({
      success: true,
      message: 'Incident ingested successfully (DB write mocked)',
      incidentId: mockDocumentId,
      incidentState: newIncident.status,
      trustScore: finalTrustScore,
      assessment: geminiResponse.text
    }, 201);

  } catch (error) {
    return c.json({ success: false, error: (error as Error).message }, 500);
  }
});