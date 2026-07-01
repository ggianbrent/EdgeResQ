import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { incidentRouter } from './routes/incidents.ts';
import smsRouter from './routes/sms.ts';
import simulationRouter from './routes/simulation.ts';
import { startIncidentListener } from './services/listener.ts';
import { loadCsvDatasets } from './utils/disasterDataset.ts';
import { fail } from './utils/http.ts';

const app = new Hono();

// Allow all origins by default; tighten in production if needed
app.use('*', cors());

// Boot services/datasets at startup
loadCsvDatasets();
startIncidentListener();

// Mount API Routes
app.route('/api/incidents', incidentRouter);
app.route('/api/sms', smsRouter);
app.route('/api/simulation', simulationRouter);

// Consistent 404 shape
app.notFound((c) => {
  return fail(c, 404, 'NOT_FOUND', 'Route not found.');
});

// Consistent unhandled error shape
app.onError((err, c) => {
  console.error('[UNHANDLED_ERROR]', err);
  return fail(c, 500, 'INTERNAL_ERROR', 'Unhandled server error.', {
    cause: err instanceof Error ? err.message : String(err),
  });
});

export default app;