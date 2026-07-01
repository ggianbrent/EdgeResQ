export interface SimulationPreset {
  id: string;
  name: string;
  description: string;
  historicalYear: number;
  networkCondition: 'normal' | 'low_signal' | 'total_blackout';
  cellularDropRate: number; // Percentage representing cell tower destruction (e.g., 0.85 = 85% down)
  targetCoordinates: { latitude: number; longitude: number };
}

export const historicalSimulationPool = [
  {
    id: "EQ-2022-ABRA",
    category: "earthquake",
    year: 2022,
    latitude: 17.63,
    longitude: 120.63,
    location: "Abra, Cordillera"
  },
  {
    id: "TY-2020-ULYSSES",
    category: "typhoon",
    year: 2020,
    latitude: 14.60,
    longitude: 121.05,
    location: "Marikina, Metro Manila"
  }
];

export const defaultPresets: SimulationPreset[] = [
  {
    id: "PRESET_ABRA_MESS_TEST",
    name: "2022 Abra Earthquake (Grid Failure)",
    description: "Simulates a Mag 7.0 strike causing a 90% cellular network drop. Forces mobile units into mesh communication modes.",
    historicalYear: 2022,
    networkCondition: "total_blackout",
    cellularDropRate: 0.90,
    targetCoordinates: { latitude: 17.63, longitude: 120.63 }
  },
  {
    id: "PRESET_MANILA_OVERLOAD",
    name: "Metro Manila Flooding (Congestion)",
    description: "High density reporting with severely degraded cellular data pathways. Bandwidth limited.",
    historicalYear: 2020,
    networkCondition: "low_signal",
    cellularDropRate: 0.45,
    targetCoordinates: { latitude: 14.5995, longitude: 120.9842 }
  }
];