import { useJsApiLoader } from '@react-google-maps/api';
import { GOOGLE_MAPS_API_KEY } from '@/config';

// Keep this libraries array identical across every call site — the loader
// throws if it's re-invoked with a different array reference/contents.
const LIBRARIES: 'places'[] = ['places'];

/** Loads the Google Maps JavaScript SDK once and reports ready/error state. */
export function useGoogleMaps() {
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'wakeme-bus-google-maps',
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries: LIBRARIES,
  });

  return { isLoaded, loadError };
}
