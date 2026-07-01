export function decodeHexPayload(hexString: string) {
  const cleanHex = hexString.startsWith('0x') ? hexString.slice(2) : hexString;

  if (cleanHex.length !== 50) {
    throw new Error("Invalid payload length. Expected 50 hex characters.");
  }

  const categoryByte = cleanHex.substring(0, 2);
  const severityByte = cleanHex.substring(2, 4);
  const resourcesHex = cleanHex.substring(4, 8);

  const categoryMap: Record<string, string> = {
    '01': 'typhoon',
    '02': 'fire',
    '03': 'landslide',
    '04': 'earthquake',
    '05': 'volcano'
  };

  const severityMap: Record<string, string> = {
    '01': 'low',
    '02': 'moderate',
    '03': 'high',
    '04': 'critical'
  };

  const parsedCategory = categoryMap[categoryByte] || 'unknown';
  const parsedSeverity = severityMap[severityByte] || 'unknown';

  const resourceBits = parseInt(resourcesHex, 16);
  const resourcesNeeded: string[] = [];

  if ((resourceBits & 1) !== 0) resourcesNeeded.push('Medical');
  if ((resourceBits & 2) !== 0) resourcesNeeded.push('Rescue');
  if ((resourceBits & 4) !== 0) resourcesNeeded.push('Evacuation');
  if ((resourceBits & 8) !== 0) resourcesNeeded.push('Rations');
  if ((resourceBits & 16) !== 0) resourcesNeeded.push('Water');

  return {
    category: parsedCategory,
    severity: parsedSeverity,
    resourcesNeeded: resourcesNeeded
  };
}