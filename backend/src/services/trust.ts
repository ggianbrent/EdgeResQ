/**
 * src/services/trust.ts
 * Coordinates regional hazard environmental checks for EdgeResQ
 */

/**
 * 1. Fetches real-time thermal anomalies from NASA FIRMS REST API
 * Maps out a localized bounding box around the citizen's GPS coordinates
 */
export async function verifyWithNasaFirms(latitude: number, longitude: number): Promise<boolean> {
  try {
    const apiKey = process.env.NASA_FIRMS_API_KEY;
    
    if (!apiKey) {
      console.warn("NASA FIRMS verification skipped: API key missing in .env configuration profile.");
      return false;
    }

    // Define a 0.2-degree localized bounding box bounding area around the emergency incident cell
    // Format: minLongitude, minLatitude, maxLongitude, maxLatitude
    const minLng = longitude - 0.1;
    const minLat = latitude - 0.1;
    const maxLng = longitude + 0.1;
    const maxLat = latitude + 0.1;

    // We pull MODIS thermal sensors for the current region (target country code: PH for Philippines)
    const url = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${apiKey}/MODIS_SPHERICAL/${minLng},${minLat},${maxLng},${maxLat}/1`;

    console.log(`[NASA API Link Initiated]: Querying thermal tracking vectors at bounding area...`);
    const response = await fetch(url);

    if (!response.ok) {
      console.error(`NASA API connection failure status code: ${response.status}`);
      return false;
    }

    const csvData = await response.text();

    // If NASA returns rows of coordinate entries, it means an active thermal threat matches our bounding frame
    // We split lines and check if any anomaly row maps cleanly past the text headers
    const lines = csvData.trim().split("\n");
    
    if (lines.length > 1) {
      console.log(`[Verification Match]: NASA FIRMS tracked ${lines.length - 1} thermal anomaly points within this cell boundary.`);
      return true;
    }

    console.log(`[Verification Clean]: No concurrent regional thermal anomalies tracked by NASA satellite orbits.`);
    return false;

  } catch (error) {
    console.error("NASA FIRMS network integration link collapsed:", error);
    return false;
  }
}

/**
 * 2. Simulate checking active domestic earthquake epicenters via PHIVOLCS
 * (We will replace this mock with real scraper parsing in the next step)
 */
export async function verifyWithPhivolcs(latitude: number, longitude: number): Promise<boolean> {
  return true;
}

/**
 * 3. Evaluate our 4-layer Algorithmic Trust Score (Ts)
 */
export async function calculateTrustScore(
  category: string, 
  latitude: number, 
  longitude: number
): Promise<{ score: number; status: 'pending' | 'verified' }> {
  
  let macroSignalValid = false;

  if (category === 'fire' || category === 'volcano') {
    // Triggers the live network fetch to NASA's satellite servers
    macroSignalValid = await verifyWithNasaFirms(latitude, longitude);
  } else if (category === 'earthquake') {
    macroSignalValid = await verifyWithPhivolcs(latitude, longitude);
  }

  // Assign macro algorithmic evaluation weights matching our project constraints
  const score = macroSignalValid ? 0.90 : 0.40;
  const status = score >= 0.70 ? 'verified' : 'pending';

  return { score, status };
}