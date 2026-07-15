import { useEffect, useRef, useState } from 'react';
import { Circle, GoogleMap, Marker, Polyline } from '@react-google-maps/api';
import type { Coordinates } from '@/types';
import { useGoogleMaps } from '@/hooks/useGoogleMaps';
import { isGoogleMapsConfigured, DEFAULT_MAP_CENTER } from '@/config';
import MissingApiKeyNotice from '@/components/MissingApiKeyNotice';
import { haversineDistance } from '@/utils/geo';
import { fetchDrivingRoute } from '@/services/routing';

const ROUTE_REFRESH_DISTANCE_M = 50;

// Small colored dot icons built inline so no image assets are needed.
function dotIcon(color: string, scale = 9): google.maps.Symbol {
  return {
    path: google.maps.SymbolPath.CIRCLE,
    fillColor: color,
    fillOpacity: 1,
    strokeColor: '#ffffff',
    strokeWeight: 2.5,
    scale,
  };
}

const MAP_STYLE_LIGHT: google.maps.MapTypeStyle[] = [
  { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', elementType: 'labels.icon', stylers: [{ visibility: 'on' }] },
];

const MAP_STYLE_DARK: google.maps.MapTypeStyle[] = [
  { elementType: 'geometry', stylers: [{ color: '#141c2e' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#141c2e' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8ea0c4' }] },
  { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1f2b45' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#1a2338' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0b1220' }] },
  { featureType: 'administrative', elementType: 'geometry', stylers: [{ color: '#2c3a5c' }] },
];

interface MapViewProps {
  current: Coordinates | null;
  destination: Coordinates | null;
  alarmRadius?: number;
  className?: string;
  interactive?: boolean;
}

export default function MapView({ current, destination, alarmRadius, className, interactive = true }: MapViewProps) {
  const { isLoaded, loadError } = useGoogleMaps();
  const mapRef = useRef<google.maps.Map | null>(null);
  const hasCenteredOnce = useRef(false);
  const lastRouteOrigin = useRef<Coordinates | null>(null);
  const lastRouteDestination = useRef<Coordinates | null>(null);
  const [routePath, setRoutePath] = useState<Coordinates[]>([]);
  const [routeError, setRouteError] = useState<string | null>(null);
  const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');

  const center = current ?? destination ?? DEFAULT_MAP_CENTER;

  useEffect(() => {
    if (!mapRef.current || !current) return;
    if (!hasCenteredOnce.current) {
      mapRef.current.panTo(current);
      mapRef.current.setZoom(16);
      hasCenteredOnce.current = true;
    } else {
      mapRef.current.panTo(current);
    }
  }, [current]);

  useEffect(() => {
    if (!isLoaded || !current || !destination) {
      setRoutePath([]);
      setRouteError(null);
      lastRouteOrigin.current = null;
      lastRouteDestination.current = null;
      return;
    }

    const destinationChanged =
      !lastRouteDestination.current ||
      haversineDistance(lastRouteDestination.current, destination) > 1;
    const movedFarEnough =
      !lastRouteOrigin.current ||
      haversineDistance(lastRouteOrigin.current, current) >= ROUTE_REFRESH_DISTANCE_M;

    if (!destinationChanged && !movedFarEnough) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      lastRouteOrigin.current = current;
      lastRouteDestination.current = destination;
      try {
        const path = await fetchDrivingRoute(current, destination, controller.signal);
        setRoutePath(path);
        setRouteError(null);
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setRoutePath([]);
        setRouteError('Road route is temporarily unavailable.');
      }
    }, 500);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [current, destination, isLoaded]);

  if (!isGoogleMapsConfigured()) {
    return <MissingApiKeyNotice />;
  }

  if (loadError) {
    return (
      <div className="grid h-full w-full place-items-center rounded-3xl bg-slate-50 dark:bg-white/5 px-6 text-center text-sm text-transit-alarm">
        Failed to load Google Maps. Check your API key and enabled APIs in the Google Cloud Console.
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="grid h-full w-full place-items-center rounded-3xl bg-slate-100 dark:bg-white/5 text-sm text-slate-400">
        Loading map…
      </div>
    );
  }

  return (
    <GoogleMap
      mapContainerClassName={className ?? 'h-full w-full'}
      center={center}
      zoom={15}
      onLoad={(map) => {
        mapRef.current = map;
      }}
      options={{
        disableDefaultUI: !interactive,
        zoomControl: interactive,
        scrollwheel: interactive,
        draggable: interactive,
        gestureHandling: interactive ? 'greedy' : 'none',
        styles: isDark ? MAP_STYLE_DARK : MAP_STYLE_LIGHT,
      }}
    >
      {routePath.length > 0 && (
        <Polyline
          path={routePath}
          options={{
            strokeColor: '#1E5EFF',
            strokeOpacity: 0.85,
            strokeWeight: 5,
          }}
        />
      )}

      {routeError && (
        <div className="absolute left-1/2 top-3 z-10 -translate-x-1/2 rounded-lg bg-white/95 px-3 py-2 text-xs font-medium text-transit-alarm shadow dark:bg-slate-900/95">
          {routeError}
        </div>
      )}

      {current && <Marker position={current} icon={dotIcon('#1E5EFF')} />}
      {destination && <Marker position={destination} icon={dotIcon('#FF4B5C')} />}
      {destination && alarmRadius && (
        <Circle
          center={destination}
          radius={alarmRadius}
          options={{
            strokeColor: '#FF4B5C',
            strokeOpacity: 0.6,
            strokeWeight: 1.5,
            fillColor: '#FF4B5C',
            fillOpacity: 0.08,
          }}
        />
      )}
    </GoogleMap>
  );
}
