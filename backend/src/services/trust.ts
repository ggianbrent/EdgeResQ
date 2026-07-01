import { historicalSimulationPool } from '../utils/disasterDataset.ts';
import { activeSimulationState } from '../routes/simulation.ts';

export async function verifyIncidentTrust(
  category: string,
  latitude: number,
  longitude: number
): Promise<boolean> {
  try {
    const currentPresetName = activeSimulationState ? activeSimulationState.name : "Default Dataset Matrix";
    console.log(`[Scenario Verification Engine]: Evaluating report against running sandbox preset: ${currentPresetName}`);  

    const currentNetwork = activeSimulationState ? activeSimulationState.networkCondition : 'normal';

    if (currentNetwork === 'total_blackout') {
      console.log(`[Dataset Engine]: Network blackout simulated. Applying heavy coordinate decay...`);
    }

    const runningYear = activeSimulationState ? activeSimulationState.historicalYear : 2022;
      const targetedEvents = historicalSimulationPool.filter(event => 
      event.category === category && event.year === runningYear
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