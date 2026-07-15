import { useCallback, useEffect, useRef, useState } from 'react';
import type { GeoErrorInfo, LiveLocation } from '@/types';

interface UseGeolocationOptions {
  enabled: boolean;
  highAccuracy?: boolean;
}

interface UseGeolocationResult {
  location: LiveLocation | null;
  error: GeoErrorInfo | null;
  isSupported: boolean;
}

function mapGeoError(err: GeolocationPositionError): GeoErrorInfo {
  switch (err.code) {
    case err.PERMISSION_DENIED:
      return {
        code: 'PERMISSION_DENIED',
        message: 'Location access was denied. Please enable location permissions for this site.',
      };
    case err.POSITION_UNAVAILABLE:
      return {
        code: 'POSITION_UNAVAILABLE',
        message: 'Your location is currently unavailable. Try moving to an open area with a clear GPS signal.',
      };
    case err.TIMEOUT:
      return {
        code: 'TIMEOUT',
        message: 'Location request timed out. Checking your GPS signal…',
      };
    default:
      return { code: 'UNKNOWN', message: 'An unknown location error occurred.' };
  }
}

/**
 * Continuously watches the device's live position using the browser
 * Geolocation API. Updates flow in as fast as the device provides them
 * (typically every 1-5 seconds while moving).
 */
export function useGeolocation({ enabled, highAccuracy = true }: UseGeolocationOptions): UseGeolocationResult {
  const [location, setLocation] = useState<LiveLocation | null>(null);
  const [error, setError] = useState<GeoErrorInfo | null>(null);
  const watchId = useRef<number | null>(null);

  const isSupported = typeof navigator !== 'undefined' && 'geolocation' in navigator;

  const clearWatch = useCallback(() => {
    if (watchId.current !== null && isSupported) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
  }, [isSupported]);

  useEffect(() => {
    if (!enabled) {
      clearWatch();
      setLocation(null);
      setError(null);
      return;
    }

    if (!isSupported) {
      setError({ code: 'UNSUPPORTED', message: 'Geolocation is not supported on this browser.' });
      return;
    }

    const onSuccess = (position: GeolocationPosition) => {
      setError(null);
      setLocation({
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracy: position.coords.accuracy,
        heading: position.coords.heading,
        speed: position.coords.speed,
        timestamp: position.timestamp,
      });
    };

    const onError = (err: GeolocationPositionError) => {
      setError(mapGeoError(err));
    };

    watchId.current = navigator.geolocation.watchPosition(onSuccess, onError, {
      enableHighAccuracy: highAccuracy,
      maximumAge: 2000,
      timeout: 15000,
    });

    return clearWatch;
  }, [enabled, highAccuracy, isSupported, clearWatch]);

  return { location, error, isSupported };
}
