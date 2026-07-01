import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { parse } from 'csv-parse/sync';

export interface HistoricalEvent {
  id: string;
  category: 'earthquake' | 'typhoon' | 'landslide';
  year: number;
  latitude: number;
  longitude: number;
  intensity: string;
  location: string;
}

export interface SimulationPreset {
  id: string;
  name: string;
  description: string;
  historicalYear: number;
  networkCondition: 'normal' | 'low_signal' | 'total_blackout';
  cellularDropRate: number;
  targetCoordinates: { latitude: number; longitude: number };
}

export let historicalSimulationPool: HistoricalEvent[] = [];
export let defaultPresets: SimulationPreset[] = [];

// Helper function to read and parse a specific CSV file
function parseDisasterFile(filename: string, category: 'earthquake' | 'typhoon' | 'landslide'): HistoricalEvent[] {
  const csvPath = join(process.cwd(), 'datasets', filename);
  
  // Failsafe: If the file isn't uploaded yet, return an empty array instead of crashing the server
  if (!existsSync(csvPath)) {
    console.warn(`[Dataset Warning]: ${filename} not found. Skipping ${category} dataset.`);
    return [];
  }

  const fileContent = readFileSync(csvPath, 'utf8');
  const records = parse(fileContent, {
    columns: true,
    skip_empty_lines: true,
    trim: true
  });

  return records.map((row: any, index: number) => ({
    id: row.id || `${category.toUpperCase()}-CSV-${index}`,
    category: category,
    year: parseInt(row.year, 10),
    latitude: parseFloat(row.latitude),
    longitude: parseFloat(row.longitude),
    intensity: row.intensity || row.magnitude || 'Unspecified',
    location: row.location || 'Unknown Location'
  }));
}

export function loadCsvDatasets() {
  try {
    console.log('[Dataset Engine]: Booting multi-category CSV parsing sequence...');
    
    const earthquakes = parseDisasterFile('earthquakes.csv', 'earthquake');
    const typhoons = parseDisasterFile('typhoons.csv', 'typhoon');
    const landslides = parseDisasterFile('landslides.csv', 'landslide');

    historicalSimulationPool = [...earthquakes, ...typhoons, ...landslides]; 

    console.log(`[Dataset Engine]: Successfully loaded ${historicalSimulationPool.length} total historical records into memory.`);

    defaultPresets = [];
    
    if (earthquakes.length > 0) {
      const eq = earthquakes[0];
      defaultPresets.push({
        id: `PRESET_${eq.id}`,
        name: `${eq.year} ${eq.location} Seismic Event`,
        description: `Simulates a major earthquake scenario causing severe infrastructure damage and cellular grid failure.`,
        historicalYear: eq.year,
        networkCondition: 'total_blackout',
        cellularDropRate: 0.90,
        targetCoordinates: { latitude: eq.latitude, longitude: eq.longitude }
      });
    }

    if (typhoons.length > 0) {
      const ty = typhoons[0];
      defaultPresets.push({
        id: `PRESET_${ty.id}`,
        name: `${ty.year} ${ty.location} Typhoon`,
        description: `Simulates heavy flooding and high winds resulting in degraded signal propagation.`,
        historicalYear: ty.year,
        networkCondition: 'low_signal',
        cellularDropRate: 0.60,
        targetCoordinates: { latitude: ty.latitude, longitude: ty.longitude }
      });
    }

    if (landslides.length > 0) {
      const ls = landslides[0];
      defaultPresets.push({
        id: `PRESET_${ls.id}`,
        name: `${ls.year} ${ls.location} Landslide`,
        description: `Simulates localized terrain collapse severing local fiber optic lines.`,
        historicalYear: ls.year,
        networkCondition: 'low_signal',
        cellularDropRate: 0.40,
        targetCoordinates: { latitude: ls.latitude, longitude: ls.longitude }
      });
    }

    console.log(`[Dataset Engine]: Generated ${defaultPresets.length} dynamic UI presets from CSV data.`);

  } catch (error) {
    console.error('[Dataset Engine Error]: Multi-file loading sequence failed.', error);
  }
}