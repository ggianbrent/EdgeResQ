import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { incidentRouter } from './routes/incidents.ts';
import smsRouter from './routes/sms.ts';
import simulationRouter from './routes/simulation.ts';

const app = new Hono();

app.use('/*', cors());

app.route('/api/incidents', incidentRouter); 
app.route('/api/sms', smsRouter);
app.route('/api/simulation', simulationRouter);

export default {
  port: 3000,
  fetch: app.fetch,
};