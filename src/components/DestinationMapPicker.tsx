import { useCallback, useEffect, useRef } from 'react';
import { GoogleMap, Marker } from '@react-google-maps/api';
import type { Coordinates } from '@/types';
import { useGoogleMaps } from '@/hooks/useGoogleMaps';
import { isGoogleMapsConfigured } from '@/config';
import MissingApiKeyNotice from '@/components/MissingApiKeyNotice';

interface DestinationMapPickerProps {
  point: Coordinates | null;
  center: Coordinates;
  onSelect: (coords: Coordinates) => void;
  className?: string;
}

export default function DestinationMapPicker({ point, center, onSelect, className }: DestinationMapPickerProps) {
  const { isLoaded, loadError } = useGoogleMaps();
  const mapRef = useRef<google.maps.Map | null>(null);
  const lastCenter = useRef(center);

  useEffect(() => {
    if (!mapRef.current) return;
    const moved = lastCenter.current.lat !== center.lat || lastCenter.current.lng !== center.lng;
    if (moved) {
      mapRef.current.panTo(center);
      lastCenter.current = center;
    }
  }, [center]);

  const handleClick = useCallback(
    (e: google.maps.MapMouseEvent) => {
      if (!e.latLng) return;
      onSelect({ lat: e.latLng.lat(), lng: e.latLng.lng() });
    },
    [onSelect],
  );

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
      zoom={13}
      onLoad={(map) => {
        mapRef.current = map;
      }}
      onClick={handleClick}
      options={{ streetViewControl: false, mapTypeControl: false, fullscreenControl: false }}
    >
      {point && (
        <Marker
          position={point}
          icon={{
            path: 'M12 0C7.03 0 3 4.03 3 9c0 6.75 9 15 9 15s9-8.25 9-15c0-4.97-4.03-9-9-9z',
            fillColor: '#FF4B5C',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 1.5,
            scale: 1.6,
            anchor: new google.maps.Point(12, 24),
          }}
        />
      )}
    </GoogleMap>
  );
}
