import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Crosshair, Loader2, MapPin, Search, Trash2, X } from 'lucide-react';
import GlassCard from '@/components/GlassCard';
import Button from '@/components/Button';
import ErrorBanner from '@/components/ErrorBanner';
import DestinationMapPicker from '@/components/DestinationMapPicker';
import { useAppContext } from '@/context/AppContext';
import { searchPlaces, reverseGeocode, type GeocodeResult } from '@/services/geocoding';
import { storage } from '@/services/storage';
import type { Coordinates, Destination } from '@/types';

const FALLBACK_CENTER: Coordinates = { lat: 13.0827, lng: 80.2707 }; // Chennai

export default function DestinationPage() {
  const navigate = useNavigate();
  const { setDestination } = useAppContext();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodeResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [selected, setSelected] = useState<{ name: string; coords: Coordinates } | null>(null);
  const [mapCenter, setMapCenter] = useState<Coordinates>(FALLBACK_CENTER);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [savedDestinations, setSavedDestinations] = useState<Destination[]>(() => storage.getDestinations());

  useEffect(() => {
    // Best-effort initial center from the user's current location.
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setMapCenter({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {},
      { enableHighAccuracy: false, timeout: 5000 },
    );
  }, []);

  const runSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setSearchError(null);
    try {
      const found = await searchPlaces(query);
      setResults(found);
      if (found.length === 0) setSearchError('No matching places found. Try a different search term.');
    } catch {
      setSearchError('Search failed. Check your internet connection and try again.');
    } finally {
      setSearching(false);
    }
  };

  const chooseResult = (result: GeocodeResult) => {
    setSelected({ name: result.displayName, coords: { lat: result.lat, lng: result.lng } });
    setMapCenter({ lat: result.lat, lng: result.lng });
    setResults([]);
    setQuery(result.displayName);
  };

  const chooseOnMap = async (coords: Coordinates) => {
    setSelected({ name: 'Locating address…', coords });
    const name = await reverseGeocode(coords);
    setSelected({ name, coords });
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported on this browser.');
      return;
    }
    setLocating(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setMapCenter(coords);
        const name = await reverseGeocode(coords);
        setSelected({ name, coords });
        setLocating(false);
      },
      (err) => {
        setGeoError(
          err.code === err.PERMISSION_DENIED
            ? 'Location permission denied. Please allow access to use your current location.'
            : 'Could not fetch your current location. Try again or pick a spot on the map.',
        );
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const confirmDestination = () => {
    if (!selected) return;
    const destination: Destination = {
      id: `${Date.now()}`,
      name: selected.name,
      lat: selected.coords.lat,
      lng: selected.coords.lng,
      createdAt: Date.now(),
    };
    storage.saveDestination(destination);
    setDestination(destination);
    navigate('/journey');
  };

  const removeSaved = (id: string) => {
    storage.deleteDestination(id);
    setSavedDestinations(storage.getDestinations());
  };

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8 py-8 sm:py-12">
      <div className="mb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-transit-ink dark:text-white">Choose your stop</h1>
        <p className="mt-1 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Search a place, drop a pin, or use where you are right now.
        </p>
      </div>

      <div className="grid lg:grid-cols-[380px_1fr] gap-6">
        <div className="space-y-4 order-2 lg:order-1">
          <GlassCard>
            <form onSubmit={runSearch} className="flex gap-2">
              <div className="relative flex-1">
                <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search for a place or stop…"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 py-2.5 pl-10 pr-9 text-sm text-transit-ink dark:text-white placeholder:text-slate-400 focus:border-transit-blue focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setResults([]);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
              <Button type="submit" size="md" disabled={searching}>
                {searching ? <Loader2 size={18} className="animate-spin" /> : 'Search'}
              </Button>
            </form>

            {results.length > 0 && (
              <ul className="mt-3 max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-white/5 rounded-xl border border-slate-100 dark:border-white/10">
                {results.map((r) => (
                  <li key={`${r.lat}-${r.lng}`}>
                    <button
                      onClick={() => chooseResult(r)}
                      className="flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left text-sm hover:bg-slate-50 dark:hover:bg-white/5"
                    >
                      <MapPin size={16} className="mt-0.5 shrink-0 text-transit-blue" />
                      <span className="text-slate-700 dark:text-slate-300">{r.displayName}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {searchError && (
              <p className="mt-3 text-xs text-transit-alarm">{searchError}</p>
            )}

            <div className="mt-4">
              <Button variant="secondary" fullWidth icon={locating ? <Loader2 size={17} className="animate-spin" /> : <Crosshair size={17} />} onClick={useCurrentLocation} disabled={locating}>
                {locating ? 'Locating…' : 'Use Current Location'}
              </Button>
            </div>

            {geoError && (
              <div className="mt-3">
                <ErrorBanner message={geoError} />
              </div>
            )}
          </GlassCard>

          {selected && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <GlassCard className="border-transit-blue/30">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-transit-blue dark:text-transit-blue-light">
                  Selected destination
                </p>
                <p className="mt-1 font-display font-semibold text-transit-ink dark:text-white leading-snug">
                  {selected.name}
                </p>
                <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                  {selected.coords.lat.toFixed(5)}, {selected.coords.lng.toFixed(5)}
                </p>
                <Button fullWidth className="mt-4" onClick={confirmDestination}>
                  Confirm &amp; Start Journey
                </Button>
              </GlassCard>
            </motion.div>
          )}

          {savedDestinations.length > 0 && (
            <GlassCard>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Recent destinations
              </p>
              <ul className="space-y-1.5">
                {savedDestinations.slice(0, 5).map((d) => (
                  <li key={d.id} className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setSelected({ name: d.name, coords: { lat: d.lat, lng: d.lng } });
                        setMapCenter({ lat: d.lat, lng: d.lng });
                      }}
                      className="flex flex-1 items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5"
                    >
                      <MapPin size={14} className="shrink-0 text-slate-400" />
                      <span className="truncate">{d.name}</span>
                    </button>
                    <button
                      onClick={() => removeSaved(d.id)}
                      className="p-1.5 text-slate-400 hover:text-transit-alarm"
                      aria-label="Delete saved destination"
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </GlassCard>
          )}
        </div>

        <div className="order-1 lg:order-2 h-[360px] sm:h-[480px] lg:h-[640px] overflow-hidden rounded-3xl shadow-glass border border-slate-200/70 dark:border-white/10">
          <DestinationMapPicker point={selected?.coords ?? null} center={mapCenter} onSelect={chooseOnMap} />
        </div>
      </div>
    </div>
  );
}
