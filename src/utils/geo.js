/**
 * Calculate the distance between two coordinates using the Haversine formula.
 * @param {number} lat1 
 * @param {number} lon1 
 * @param {number} lat2 
 * @param {number} lon2 
 * @returns {number} Distance in meters
 */
export function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000; // Earth's radius in meters
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Format a distance value into a human-readable string.
 * @param {number} meters 
 * @returns {string}
 */
export function formatDistance(meters) {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(2)} km`;
}

/**
 * Format speed from m/s to km/h.
 * @param {number} speedMs - Speed in meters per second
 * @returns {string}
 */
export function formatSpeed(speedMs) {
  if (speedMs == null || isNaN(speedMs)) return '0.0';
  const kmh = speedMs * 3.6;
  return kmh.toFixed(1);
}

/**
 * Format a timestamp to a time string.
 * @param {number} timestamp 
 * @returns {string}
 */
export function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

/**
 * Format coordinates to a readable string.
 * @param {number} lat 
 * @param {number} lng 
 * @param {number} precision 
 * @returns {string}
 */
export function formatCoords(lat, lng, precision = 6) {
  if (lat == null || lng == null) return '—';
  return `${lat.toFixed(precision)}, ${lng.toFixed(precision)}`;
}

/**
 * Calculate total distance from an array of position objects.
 * @param {Array<{lat: number, lng: number}>} positions 
 * @returns {number} Total distance in meters
 */
export function calculateTotalDistance(positions) {
  let total = 0;
  for (let i = 1; i < positions.length; i++) {
    total += haversineDistance(
      positions[i - 1].lat,
      positions[i - 1].lng,
      positions[i].lat,
      positions[i].lng
    );
  }
  return total;
}

/**
 * Calculate elapsed time string from start timestamp.
 * @param {number} startTime 
 * @returns {string}
 */
export function getElapsedTime(startTime) {
  if (!startTime) return '00:00:00';
  const elapsed = Date.now() - startTime;
  const hours = Math.floor(elapsed / 3600000);
  const minutes = Math.floor((elapsed % 3600000) / 60000);
  const seconds = Math.floor((elapsed % 60000) / 1000);
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
