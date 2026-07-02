import { Hono } from 'hono';
import { GoogleGenAI } from '@google/genai';
import { verifyIncidentTrust } from '../services/trust.ts';
import { db } from '../services/firebase.ts';
import { getDatasetPreset } from '../utils/disasterDataset.ts';

export const incidentRouter = new Hono();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

incidentRouter.get('/', async (c) => {
  try {
    const snapshot = await db.collection('incidents').orderBy('createdAt', 'desc').get();
    const incidents = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    return c.json({ success: true, data: incidents });
  } catch (error) {
    return c.json({ success: false, error: (error as Error).message }, 500);
  }
});

incidentRouter.patch('/:id/status', async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    
    await db.collection('incidents').doc(id).update({ 
      status: body.status 
    });
    
    return c.json({ success: true, message: 'Status updated successfully' });
  } catch (error) {
    return c.json({ success: false, error: (error as Error).message }, 500);
  }
});

incidentRouter.post('/ingest', async (c) => {
  try {
    const body = await c.req.json();
    console.log("DEBUG: Backend received payload:", body);
    const { category, latitude, longitude, severity, resourcesNeeded, dataset } = body;
    const preset = getDatasetPreset(dataset);

    const isVerified = await verifyIncidentTrust(
      category, 
      latitude, 
      longitude
    );

    const finalTrustScore = isVerified ? 1.0 : 0.4;

    const geminiResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze this emergency data for our triage lifecycle. 
      Category: ${category}, Severity: ${severity}, Trust Matrix Status: ${isVerified ? 'Verified' : 'Pending'}.
      Provide a brief 2-sentence structural hazard coordination assessment.`,
    });

    const formattedId = `${category.substring(0, 2).toUpperCase()}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    const newIncident = {
      formattedId,
      category: category.toLowerCase(),
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      severity: severity.toLowerCase(),
      resourcesNeeded: resourcesNeeded || [],
      status: isVerified ? 'verified' : 'pending',
      trustScore: finalTrustScore,
      assessment: geminiResponse.text || "No assessment generated.",
      createdAt: new Date().toISOString()
    };

    await db.collection('incidents').doc(formattedId).set(newIncident);
    console.log("Successfully wrote to Firebase with ID:", formattedId);

    return c.json({
      success: true,
      message: 'Incident ingested successfully',
      incidentId: formattedId,
      incidentState: newIncident.status,
      trustScore: finalTrustScore,
      assessment: geminiResponse.text
    }, 201);

  } catch (error) {
    console.error("DEBUG: Backend caught error:", error);
    return c.json({ success: false, error: (error as Error).message }, 500);
  }
});