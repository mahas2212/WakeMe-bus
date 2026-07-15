import type { Coordinates } from '@/types';

const EARTH_RADIUS_M = 6371000;

const toRad = (deg: number): number => (deg * Math.PI) / 180;
const toDeg = (rad: number): number => (rad * 180) / Math.PI;

/**
 * Great-circle distance between two coordinates in meters, using the
 * Haversine formula.
 */
export function haversineDistance(a: Coordinates, b: Coordinates): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));

  return EARTH_RADIUS_M * c;
}

/** Initial compass bearing in degrees (0-360) from point a to point b. */
export function calculateBearing(a: Coordinates, b: Coordinates): number {
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const dLng = toRad(b.lng - a.lng);

  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  const bearing = toDeg(Math.atan2(y, x));

  return (bearing + 360) % 360;
}

/** Convert a bearing in degrees to a 16-point compass direction label. */
export function bearingToCompass(bearing: number): string {
  const directions = [
    'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
    'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW',
  ];
  const index = Math.round(bearing / 22.5) % 16;
  return directions[index];
}

/** Format meters into a human friendly distance string. */
export function formatDistance(meters: number): string {
  if (meters < 0) return '—';
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(2)} km`;
}

/** Format speed given in m/s into km/h, one decimal place. */
export function formatSpeedKmh(speedMs: number | null): string {
  if (speedMs === null || Number.isNaN(speedMs) || speedMs < 0) return '0.0 km/h';
  return `${(speedMs * 3.6).toFixed(1)} km/h`;
}

/**
 * Estimate remaining travel time in milliseconds given remaining distance
 * and current speed. Falls back to a conservative average bus speed
 * (25 km/h) when live speed is unavailable or implausibly low.
 */
export function estimateArrivalMs(distanceMeters: number, speedMs: number | null): number {
  const fallbackSpeed = 25 / 3.6; // 25 km/h in m/s
  const usableSpeed = speedMs && speedMs > 1 ? speedMs : fallbackSpeed;
  return (distanceMeters / usableSpeed) * 1000;
}

/** Format a millisecond duration into "Xh Ym" / "Ym Zs" style string. */
export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return '—';
  const totalSeconds = Math.round(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
}

/** Format a future timestamp (now + ms) as a local clock time, e.g. "5:42 PM". */
export function formatEta(ms: number): string {
  const arrival = new Date(Date.now() + ms);
  return arrival.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}
