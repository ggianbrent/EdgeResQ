import { Hono } from 'hono';
import { defaultPresets, SimulationPreset } from '../utils/disasterDataset.ts';

const simulationRouter = new Hono();

// We will let this start as null, and assign the first CSV preset dynamically on the first request
export let activeSimulationState: SimulationPreset | null = null;

simulationRouter.get('/state', (c) => {
  if (!activeSimulationState && defaultPresets.length > 0) {
    activeSimulationState = { ...defaultPresets[0] };
  }

  return c.json({
    activePreset: activeSimulationState,
    availablePresets: defaultPresets
  });
});

simulationRouter.post('/update', async (c) => {
  try {
    const body = await c.req.json();
    
    if (!activeSimulationState) {
       activeSimulationState = { ...defaultPresets[0] };
    }

    activeSimulationState = {
      ...activeSimulationState,
      ...body
    };

    console.log(`[Simulation State Updated]: Switched to config -> ${activeSimulationState!.name}`);
    return c.json({ success: true, updatedState: activeSimulationState });
  } catch (error) {
    return c.text("Invalid configuration object payload.", 400);
  }
});

export default simulationRouter;