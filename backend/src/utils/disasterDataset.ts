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
  networkCondition: 'normal' | 'low_signal' | 'total_blackout' | 'Online' | 'Mesh fallback' | 'Offline queue';
  cellularDropRate: number;
  targetCoordinates: { latitude: number; longitude: number };
}

export let historicalSimulationPool: HistoricalEvent[] = [];
export let defaultPresets: SimulationPreset[] = [];

function parseDisasterFile(filename: string, category: 'earthquake' | 'typhoon' | 'landslide'): HistoricalEvent[] {
  const csvPath = join(process.cwd(), 'datasets', filename);
  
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

  return records.map((row: any, index: number) => {
    let parsedIntensity = 'Unspecified';
    if (row.magnitude && row.magnitude.trim() !== '') {
        parsedIntensity = category === 'earthquake' ? `Mag ${row.magnitude}` : row.magnitude;
    } else if (category === 'landslide' && row.category && row.category.trim() !== '') {
        parsedIntensity = row.category;
    }

    let parsedLocation = row.location && row.location.trim() !== '' ? row.location : 'Unknown Location';
    if (category === 'typhoon' && parsedLocation.toLowerCase() === 'western north pacific') {
        parsedLocation = 'Western North Pacific Basin';
    }

    return {
      id: row.id || `${category.toUpperCase()}-CSV-${index}`,
      category: category,
      year: parseInt(row.year, 10),
      latitude: parseFloat(row.latitude),
      longitude: parseFloat(row.longitude),
      intensity: parsedIntensity,
      location: parsedLocation
    };
  });
}

export function loadCsvDatasets() {
  try {
    console.log('[Dataset Engine]: Booting multi-category CSV parsing sequence with strict headers...');
    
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
        description: `Simulates a ${eq.intensity} earthquake scenario causing severe infrastructure damage.`,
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
        description: `Simulates a typhoon resulting in degraded signal propagation. Intensity: ${ty.intensity}.`,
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
        description: `Simulates localized terrain collapse. Category: ${ls.intensity}.`,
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

export const getDatasetPreset = (datasetName: string) => {
  const presets: Record<string, any> = {
    "Yolanda (TY2013)": {
      intensity: "Category 5",
      windSpeed: "315 km/h",
      networkCondition: "Offline queue",
      trustMultiplier: 1.2
    },
    "Landslide Simulation": {
      intensity: "High",
      networkCondition: "Mesh fallback",
      trustMultiplier: 0.9
    },
    "Earthquake Simulation": {
      intensity: "Mag 7.2",
      networkCondition: "Online",
      trustMultiplier: 1.0
    }
  };
  return presets[datasetName] || presets["Earthquake Simulation"];
};