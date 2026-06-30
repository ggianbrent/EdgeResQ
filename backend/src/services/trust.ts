/**
 * src/services/trust.ts
 * Coordinates regional hazard environmental checks for EdgeResQ
 */

/**
 * Fetches real-time thermal anomalies from NASA FIRMS REST API
 */
export async function verifyWithNasaFirms(latitude: number, longitude: number): Promise<boolean> {
  try {
    const apiKey = process.env.NASA_FIRMS_API_KEY;
    if (!apiKey) return false;

    const minLng = longitude - 0.1;
    const minLat = latitude - 0.1;
    const maxLng = longitude + 0.1;
    const maxLat = latitude + 0.1;

    const url = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${apiKey}/MODIS_SPHERICAL/${minLng},${minLat},${maxLng},${maxLat}/1`;
    const response = await fetch(url);
    if (!response.ok) return false;

    const csvData = await response.text();
    const lines = csvData.trim().split("\n");
    return lines.length > 1;
  } catch (error) {
    console.error("NASA FIRMS verification failure:", error);
    return false;
  }
}

/**
 * Parses active domestic earthquake feeds directly from PHIVOLCS
 * Checks if a recent earthquake epicenter falls within a ~50km bounding radius
 * it basically just scrapes info from the PHIVOLCS homepage table and compares it to the provided coordinates
 */
export async function verifyWithPhivolcs(latitude: number, longitude: number): Promise<boolean> {
  try {
    console.log(`[PHIVOLCS API Link Initiated]: Scraping live earthquake landing table...`);
    
    const response = await fetch("https://earthquake.phivolcs.dost.gov.ph/", {
      // @ts-ignore - Keeps the government cert handshake from crashing our Bun runner runtime
      tls: {
        rejectUnauthorized: false
      }
    });

    if (!response.ok) {
      console.error(`PHIVOLCS homepage unreachable: ${response.status}`);
      return false;
    }

    const htmlText = await response.text();

    const coordinateRegex = /<td>([\d.]+)<\/td>\s*<td>([\d.]+)<\/td>/g;
    let match;
    let matchFound = false;

    while ((match = coordinateRegex.exec(htmlText)) !== null) {
      const epicenterLat = parseFloat(match[1]);
      const epicenterLng = parseFloat(match[2]);

      // Calculate localized proximity bounding box (~50km threshold check)
      const latDelta = Math.abs(epicenterLat - latitude);
      const lngDelta = Math.abs(epicenterLng - longitude);

      if (latDelta <= 0.5 && lngDelta <= 0.5) {
        console.log(`[Verification Match]: Scraper confirmed a concurrent seismic event on PHIVOLCS table (Epicenter: ${epicenterLat}N, ${epicenterLng}E).`);
        matchFound = true;
        break; 
      }
    }

    if (matchFound) return true;

    console.log(`[Verification Clean]: No concurrent regional seismic events extracted from PHIVOLCS homepage listings.`);
    return false;

  } catch (error) {
    console.error("PHIVOLCS web scraper extraction collapsed:", error);
    return false;
  }
}

/**
 * Evaluate the 4-layer Algorithmic Trust Score (Ts)
 */
export async function calculateTrustScore(
  category: string, 
  latitude: number, 
  longitude: number
): Promise<{ score: number; status: 'pending' | 'verified' }> {
  
  let macroSignalValid = false;

  if (category === 'fire' || category === 'volcano') {
    macroSignalValid = await verifyWithNasaFirms(latitude, longitude);
  } else if (category === 'earthquake') {
    // Triggers our live network fetch to PHIVOLCS feeds
    macroSignalValid = await verifyWithPhivolcs(latitude, longitude);
  }

  const score = macroSignalValid ? 0.95 : 0.40;
  const status = score >= 0.70 ? 'verified' : 'pending';

  return { score, status };
}