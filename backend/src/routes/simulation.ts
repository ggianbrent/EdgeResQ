import { Hono } from 'hono';
import { defaultPresets, SimulationPreset } from '../utils/disasterDataset.ts';

const simulationRouter = new Hono();

// Global memory state holding the active scenario configuration during the presentation
export let activeSimulationState: SimulationPreset = { ...defaultPresets[0] };

// Endpoint to fetch the list of available presets and current runtime configuration
simulationRouter.get('/state', (c) => {
  return c.json({
    activePreset: activeSimulationState,
    availablePresets: defaultPresets
  });
});

// Endpoint allowing judges to update specific environment factors or change presets dynamically
simulationRouter.post('/update', async (c) => {
  try {
    const body = await c.req.json();
    
    // Merge the current state with the incoming user modifications from the UI
    activeSimulationState = {
      ...activeSimulationState,
      ...body
    };

    console.log(`[Simulation State Updated]: Switched to preset config -> ${activeSimulationState.name}`);
    return c.json({ success: true, updatedState: activeSimulationState });
  } catch (error) {
    return c.text("Invalid configuration object payload.", 400);
  }
});

export default simulationRouter;