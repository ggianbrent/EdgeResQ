import { Hono } from 'hono';
import { defaultPresets, SimulationPreset } from '../utils/disasterDataset.ts';

const simulationRouter = new Hono();

export let activeSimulationState: SimulationPreset = {
  id: "DEFAULT",
  name: "Default Dataset Matrix",
  description: "Initial system state",
  historicalYear: 2022,
  networkCondition: 'normal',
  cellularDropRate: 0,
  targetCoordinates: { latitude: 0, longitude: 0 }
};

const ensureState = () => {
  if (activeSimulationState.id === "DEFAULT" && defaultPresets.length > 0) {
    activeSimulationState = { ...defaultPresets[0] };
  }
};

simulationRouter.get('/state', (c) => {
  ensureState();
  return c.json({
    activePreset: activeSimulationState,
    availablePresets: defaultPresets
  });
});

simulationRouter.post('/update', async (c) => {
  try {
    const body = await c.req.json();
    ensureState();

    activeSimulationState = {
      ...activeSimulationState,
      ...body
    };

    console.log(`[Simulation State Updated]: ${activeSimulationState.name} | Network: ${activeSimulationState.networkCondition}`);
    return c.json({ success: true, updatedState: activeSimulationState });
  } catch (error) {
    return c.text("Invalid configuration object payload.", 400);
  }
});

export default simulationRouter;