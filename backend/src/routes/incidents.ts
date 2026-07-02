import { Hono } from 'hono';
import { GoogleGenAI } from '@google/genai';
import { verifyIncidentTrust } from '../services/trust.ts';
import { db } from '../services/firebase.ts';
import { getDatasetPreset } from '../utils/disasterDataset.ts';

export const incidentRouter = new Hono();
const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  : null;

const supportedStatuses = new Set(['pending', 'verified', 'review', 'rejected', 'dispatched']);

const generateAssessment = async (
  category: string,
  severity: string,
  isVerified: boolean
) => {
  const fallbackAssessment = `${severity} ${category} report queued for LGU triage. Verification status is ${isVerified ? 'verified' : 'pending'}, with responder coordination recommended based on available resource needs.`;

  if (!ai) {
    return fallbackAssessment;
  }

  try {
    const geminiResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze this emergency data for our triage lifecycle.
      Category: ${category}, Severity: ${severity}, Trust Matrix Status: ${isVerified ? 'Verified' : 'Pending'}.
      Provide a brief 2-sentence structural hazard coordination assessment.`,
    });

    return geminiResponse.text || fallbackAssessment;
  } catch (error) {
    console.warn('[Incident Assessment]: Gemini assessment unavailable. Using fallback assessment.', error);
    return fallbackAssessment;
  }
};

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
    const status = String(body.status ?? '').toLowerCase();

    if (!supportedStatuses.has(status)) {
      return c.json({ success: false, error: 'Unsupported incident status.' }, 400);
    }
    
    await db.collection('incidents').doc(id).update({ 
      status
    });
    
    return c.json({ success: true, message: 'Status updated successfully' });
  } catch (error) {
    return c.json({ success: false, error: (error as Error).message }, 500);
  }
});

incidentRouter.post('/ingest', async (c) => {
  try {
    const body = await c.req.json();
    console.log('[Incident Ingest]: Payload received.');
    const { category, latitude, longitude, severity, resourcesNeeded, dataset } = body;
    const preset = getDatasetPreset(dataset);

    const isVerified = await verifyIncidentTrust(
      category, 
      latitude, 
      longitude
    );

    const finalTrustScore = isVerified ? 1.0 : 0.4;
    const assessment = await generateAssessment(category, severity, isVerified);

    const formattedId = `${category.substring(0, 2).toUpperCase()}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    const newIncident = {
      formattedId,
      category: category.toLowerCase(),
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      severity: severity.toLowerCase(),
      resourcesNeeded: resourcesNeeded || [],
      simulationContext: {
        dataset: dataset || 'Earthquake Simulation',
        preset
      },
      status: isVerified ? 'verified' : 'pending',
      trustScore: finalTrustScore,
      assessment,
      createdAt: new Date().toISOString()
    };

    await db.collection('incidents').doc(formattedId).set(newIncident);
    console.log('[Incident Ingest]: Incident saved with ID:', formattedId);

    return c.json({
      success: true,
      message: 'Incident ingested successfully',
      incidentId: formattedId,
      incidentState: newIncident.status,
      trustScore: finalTrustScore,
      assessment
    }, 201);

  } catch (error) {
    console.error('[Incident Ingest]: Request failed.', error);
    return c.json({ success: false, error: (error as Error).message }, 500);
  }
});
