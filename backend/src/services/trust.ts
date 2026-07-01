import { historicalSimulationPool } from '../utils/disasterDataset.ts';
import { activeSimulationState } from '../routes/simulation.ts';

export async function verifyIncidentTrust(
  category: string,
  latitude: number,
  longitude: number
): Promise<boolean> {
  try {
    console.log(`[Scenario Verification Engine]: Evaluating report against running sandbox preset: ${activeSimulationState!.name}`);

    if (activeSimulationState!.networkCondition === 'total_blackout') {
      console.log(`[Simulation Flag]: Core network pathways offline. Routing via offline verification matrix thresholds.`);
    }

    const targetedEvents = historicalSimulationPool.filter(event => 
      event.category === category && event.year === activeSimulationState!.historicalYear
    );

    for (const event of targetedEvents) {
      const latDelta = Math.abs(event.latitude - latitude);
      const lngDelta = Math.abs(event.longitude - longitude);

      if (latDelta <= 0.5 && lngDelta <= 0.5) {
        console.log(`[Dynamic Verification Match]: Confirmed coordinate trace matching historical event tracking ID: ${event.id}`);
        return true;
      }
    }

    return false;
  } catch (error) {
    console.error("Verification processing matrix failed:", error);
    return false;
  }
}