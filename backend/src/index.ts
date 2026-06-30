import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { incidentRouter } from './routes/incidents.ts';

const app = new Hono();

app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'OPTIONS'],
}));

app.route('/api/incidents', incidentRouter);

app.get('/', (c) => c.text('EdgeResQ Edge Ingestion Engine Core Active.'));

export default {
  port: 3000,
  fetch: app.fetch,
};