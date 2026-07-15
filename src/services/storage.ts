import type { AppSettings, Destination, JourneyRecord } from '@/types';

const KEYS = {
  settings: 'wakeme.settings.v1',
  destinations: 'wakeme.destinations.v1',
  history: 'wakeme.history.v1',
  activeJourney: 'wakeme.activeJourney.v1',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  alarmRadius: 700,
  darkMode: true,
  voiceLanguage: 'en-US',
  alarmVolume: 0.85,
  vibrationEnabled: true,
  voiceEnabled: true,
};

function safeGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSet<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable — fail silently, app still works in-memory.
  }
}

export const storage = {
  getSettings(): AppSettings {
    return { ...DEFAULT_SETTINGS, ...safeGet<Partial<AppSettings>>(KEYS.settings, {}) };
  },
  saveSettings(settings: AppSettings): void {
    safeSet(KEYS.settings, settings);
  },

  getDestinations(): Destination[] {
    return safeGet<Destination[]>(KEYS.destinations, []);
  },
  saveDestination(destination: Destination): void {
    const existing = storage.getDestinations().filter((d) => d.id !== destination.id);
    safeSet(KEYS.destinations, [destination, ...existing].slice(0, 20));
  },
  deleteDestination(id: string): void {
    safeSet(
      KEYS.destinations,
      storage.getDestinations().filter((d) => d.id !== id),
    );
  },

  getHistory(): JourneyRecord[] {
    return safeGet<JourneyRecord[]>(KEYS.history, []);
  },
  addHistoryRecord(record: JourneyRecord): void {
    const existing = storage.getHistory();
    safeSet(KEYS.history, [record, ...existing].slice(0, 100));
  },
  deleteHistoryRecord(id: string): void {
    safeSet(
      KEYS.history,
      storage.getHistory().filter((r) => r.id !== id),
    );
  },
  clearHistory(): void {
    safeSet(KEYS.history, []);
  },

  getActiveJourney(): Destination | null {
    return safeGet<Destination | null>(KEYS.activeJourney, null);
  },
  setActiveJourney(destination: Destination | null): void {
    safeSet(KEYS.activeJourney, destination);
  },
};
