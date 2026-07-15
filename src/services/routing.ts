import type { Coordinates } from '@/types';

const OSRM_BASE = 'https://router.project-osrm.org';

interface OsrmRouteResponse {
  code: string;
  routes?: Array<{
    geometry: {
      coordinates: Array<[number, number]>;
      type: 'LineString';
    };
  }>;
}

/** Fetch a driving route and convert GeoJSON [lng, lat] points for Google Maps. */
export async function fetchDrivingRoute(
  origin: Coordinates,
  destination: Coordinates,
  signal?: AbortSignal,
): Promise<Coordinates[]> {
  const coordinates = `${origin.lng},${origin.lat};${destination.lng},${destination.lat}`;
  const url = `${OSRM_BASE}/route/v1/driving/${coordinates}?overview=full&geometries=geojson&steps=false`;
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error('Routing request failed');

  const data = (await response.json()) as OsrmRouteResponse;
  const route = data.routes?.[0];
  if (data.code !== 'Ok' || !route) throw new Error('No driving route found');

  return route.geometry.coordinates.map(([lng, lat]) => ({ lat, lng }));
}
