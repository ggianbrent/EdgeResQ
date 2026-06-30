import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { incidentRouter } from './routes/incidents.ts';
import smsRouter from './routes/sms.ts';

const app = new Hono();

app.use('/*', cors());

// Mounts the distinct JSON and SMS ingestion pipelines to separate URL endpoints.
app.route('/routes/incidents', incidentRouter);
app.route('/api/sms', smsRouter);

export default {
  port: 3000,
  fetch: app.fetch,
};