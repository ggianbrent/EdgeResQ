import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { incidentRouter } from './routes/incidents.ts';
import smsRouter from './routes/sms.ts';
import simulationRouter from './routes/simulation.ts';
import { startIncidentListener } from './services/listener.ts';
import { loadCsvDatasets } from './utils/disasterDataset.ts';

const app = new Hono();
app.use('*', cors());

// Boot up background services and load datasets into memory FIRST
loadCsvDatasets();
startIncidentListener();

// Mount API Routes
app.route('/api/incidents', incidentRouter);
app.route('/api/sms', smsRouter);
app.route('/api/simulation', simulationRouter);

export default app;