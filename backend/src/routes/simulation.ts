import { Hono } from 'hono';
import { defaultPresets, SimulationPreset } from '../utils/disasterDataset.ts';
import { ok, fail } from '../utils/http.ts';

const simulationRouter = new Hono();

// Start as null and assign first CSV preset dynamically on first request
export let activeSimulationState: SimulationPreset | null = null;

simulationRouter.get('/state', (c) => {
  try {
    if (!activeSimulationState && defaultPresets.length > 0) {
      activeSimulationState = { ...defaultPresets[0] };
    }

    return ok(c, {
      activePreset: activeSimulationState,
      availablePresets: defaultPresets,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to read simulation state.';
    return fail(
      c,
      500,
      'SIMULATION_STATE_READ_ERROR',
      'Failed to read simulation state.',
      { cause: message }
    );
  }
});

simulationRouter.post('/update', async (c) => {
  try {
    const body = await c.req.json();

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return fail(
        c,
        400,
        'INVALID_CONFIGURATION_PAYLOAD',
        'Invalid configuration object payload.'
      );
    }

    if (!activeSimulationState) {
      activeSimulationState = defaultPresets.length > 0 ? { ...defaultPresets[0] } : null;
    }

    if (!activeSimulationState) {
      return fail(
        c,
        500,
        'NO_SIMULATION_PRESETS',
        'No simulation presets available. Load CSV datasets first.'
      );
    }

    activeSimulationState = {
      ...activeSimulationState,
      ...body,
    };

    console.log(
      `[Simulation State Updated]: Switched to config -> ${activeSimulationState!.name}`
    );

    return ok(c, {
      success: true,
      updatedState: activeSimulationState,
    });
  } catch (error) {
    return fail(
      c,
      400,
      'INVALID_CONFIGURATION_PAYLOAD',
      'Invalid configuration object payload.',
      {
        cause: error instanceof Error ? error.message : String(error),
      }
    );
  }
});

export default simulationRouter;