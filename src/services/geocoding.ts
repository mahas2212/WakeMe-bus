import type { Coordinates } from '@/types';

export interface GeocodeResult {
  displayName: string;
  lat: number;
  lng: number;
}

const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org';

/** Forward geocode a free-text search query into candidate locations. */
export async function searchPlaces(query: string): Promise<GeocodeResult[]> {
  if (!query.trim()) return [];

  const url = `${NOMINATIM_BASE}/search?format=jsonv2&addressdetails=0&limit=6&q=${encodeURIComponent(query)}`;

  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) throw new Error('Search request failed');

  const data = (await response.json()) as Array<{ display_name: string; lat: string; lon: string }>;
  return data.map((item) => ({
    displayName: item.display_name,
    lat: parseFloat(item.lat),
    lng: parseFloat(item.lon),
  }));
}

/** Reverse geocode a coordinate pair into a human-readable place name. */
export async function reverseGeocode(coords: Coordinates): Promise<string> {
  const url = `${NOMINATIM_BASE}/reverse?format=jsonv2&lat=${coords.lat}&lon=${coords.lng}`;
  try {
    const response = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Reverse geocode failed');
    const data = (await response.json()) as { display_name?: string };
    return data.display_name ?? `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`;
  } catch {
    return `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`;
  }
}
