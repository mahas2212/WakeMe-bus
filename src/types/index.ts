// Core domain types for WakeMe Bus

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Destination extends Coordinates {
  id: string;
  name: string;
  createdAt: number;
}

export type JourneyStatus =
  | 'idle'
  | 'tracking'
  | 'paused'
  | 'nearby'
  | 'alarm'
  | 'completed'
  | 'error';

export interface LiveLocation extends Coordinates {
  accuracy: number | null;
  heading: number | null;
  speed: number | null; // m/s
  timestamp: number;
}

export type AlarmRadius = 300 | 500 | 700 | 1000;

export type VoiceLanguage = 'en-US' | 'en-GB' | 'en-IN' | 'hi-IN' | 'es-ES' | 'fr-FR';

export interface AppSettings {
  alarmRadius: AlarmRadius;
  darkMode: boolean;
  voiceLanguage: VoiceLanguage;
  alarmVolume: number; // 0 - 1
  vibrationEnabled: boolean;
  voiceEnabled: boolean;
}

export interface JourneyRecord {
  id: string;
  destinationName: string;
  destination: Coordinates;
  origin: Coordinates | null;
  distanceMeters: number;
  durationMs: number;
  startedAt: number;
  endedAt: number;
  completed: boolean;
}

export interface GeoErrorInfo {
  code: 'PERMISSION_DENIED' | 'POSITION_UNAVAILABLE' | 'TIMEOUT' | 'UNSUPPORTED' | 'UNKNOWN';
  message: string;
}
