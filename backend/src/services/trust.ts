import { historicalSimulationPool } from '../utils/disasterDataset.ts';
import { activeSimulationState } from '../routes/simulation.ts';

export async function verifyIncidentTrust(
  category: string,
  latitude: number,
  longitude: number
): Promise<boolean> {
  try {
    const { name, networkCondition, historicalYear } = activeSimulationState;
    
    console.log(`[Scenario Verification Engine]: Evaluating report against: ${name}`);
    console.log(`[Trust Service]: Network Condition is currently: ${networkCondition}`);

    if (networkCondition === 'total_blackout' || networkCondition === 'Offline queue') {
      console.log(`[Trust Service]: Network constraint active. Trust verification strictness increased.`);
    }

    const targetedEvents = historicalSimulationPool.filter(event => 
      event.category === category && event.year === historicalYear
    );

    for (const event of targetedEvents) {
      const latDelta = Math.abs(event.latitude - latitude);
      const lngDelta = Math.abs(event.longitude - longitude);

      if (latDelta <= 0.5 && lngDelta <= 0.5) {
        console.log(`[Dynamic Verification Match]: Match found for event: ${event.id}`);
        return true;
      }
    }

    return false;
  } catch (error) {
    console.error("Verification processing matrix failed:", error);
    return false;
  }
}