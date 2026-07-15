/**
 * App-wide configuration.
 *
 * GOOGLE MAPS API KEY
 * --------------------
 * Get a key from https://console.cloud.google.com/google/maps-apis/credentials
 * and enable the "Maps JavaScript API" on that project. Road routing is
 * provided separately by OSRM.
 *
 * You have two options:
 *
 * 1. Recommended — put it in a .env file (never commit this file):
 *      VITE_GOOGLE_MAPS_API_KEY=your_key_here
 *    Copy .env.example to .env and fill it in.
 *
 * 2. Quick local testing — paste the key directly below instead of the
 *    empty string. This is fine for local development but do NOT commit
 *    a real key to source control this way.
 */
export const GOOGLE_MAPS_API_KEY: string =
  import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'AIzaSyAqJJKpe1NdZZ--eFx8mbTcCMy-gOBb2Lg'; // <-- or paste your key here, e.g. 'AIzaSy...'

export const isGoogleMapsConfigured = (): boolean => GOOGLE_MAPS_API_KEY.trim().length > 0;

/** Default map center used before the user's location is known (Chennai, India). */
export const DEFAULT_MAP_CENTER = { lat: 13.0827, lng: 80.2707 };
