import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { incidentRouter } from './routes/incidents.ts';
import smsRouter from './routes/sms.ts';
import simulationRouter from './routes/simulation.ts';
import { startIncidentListener } from './services/listener.ts';
import { loadCsvDatasets } from './utils/disasterDataset.ts';

const app = new Hono();

const allowedOrigins = [
  process.env.FRONTEND_ORIGIN,
  process.env.CORS_ORIGIN,
  'https://edgeresq.vercel.app',
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:3002'
].filter(Boolean) as string[];

app.use('/*', cors({
  origin: (origin) => {
    if (!origin) {
      return allowedOrigins[0];
    }

    return allowedOrigins.includes(origin) ? origin : null;
  },
  allowMethods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

app.get('/health', (c) => c.json({ status: 'ok' }));

// Boot up background services and load datasets into memory FIRST
loadCsvDatasets();
startIncidentListener();

// Mount API Routes
app.route('/api/incidents', incidentRouter);
app.route('/api/sms', smsRouter);
app.route('/api/simulation', simulationRouter);

export default {
  port: Number(process.env.PORT ?? 8080),
  fetch: app.fetch,
};
