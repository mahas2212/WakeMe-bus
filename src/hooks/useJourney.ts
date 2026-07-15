import { useCallback, useEffect, useRef, useState } from 'react';
import type { AppSettings, Destination, JourneyStatus, LiveLocation } from '@/types';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useWakeLock } from '@/hooks/useWakeLock';
import {
  bearingToCompass,
  calculateBearing,
  estimateArrivalMs,
  haversineDistance,
} from '@/utils/geo';
import { alarmEngine, stopVibration, vibrateAlarmPattern } from '@/services/alarm';
import { requestNotificationPermission, showNotification } from '@/services/notifications';
import { speak, stopSpeaking } from '@/services/speech';
import { storage } from '@/services/storage';

interface UseJourneyArgs {
  destination: Destination | null;
  settings: AppSettings;
}

export interface JourneyState {
  status: JourneyStatus;
  location: LiveLocation | null;
  origin: LiveLocation | null;
  distanceMeters: number | null;
  bearing: number | null;
  compass: string | null;
  etaMs: number | null;
  geoError: string | null;
  isPaused: boolean;
  isAlarmMuted: boolean;
  startedAt: number | null;
  announcedMilestones: Set<number>;
}

const MILESTONES_M = [3000, 2000, 1000]; // announce at these distances before the alarm radius

export function useJourney({ destination, settings }: UseJourneyArgs) {
  const [status, setStatus] = useState<JourneyStatus>('idle');
  const [isPaused, setIsPaused] = useState(false);
  const [isAlarmMuted, setIsAlarmMuted] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);

  const origin = useRef<LiveLocation | null>(null);
  const announced = useRef<Set<number>>(new Set());
  const historySaved = useRef(false);
  const testAlarmTimer = useRef<number | null>(null);

  const trackingEnabled = status !== 'idle' && status !== 'completed' && !isPaused;
  const { location, error, isSupported } = useGeolocation({ enabled: trackingEnabled });
  useWakeLock(trackingEnabled);

  const distanceMeters = destination && location ? haversineDistance(location, destination) : null;
  const bearing = destination && location ? calculateBearing(location, destination) : null;
  const compass = bearing !== null ? bearingToCompass(bearing) : null;
  const etaMs =
    distanceMeters !== null ? estimateArrivalMs(distanceMeters, location?.speed ?? null) : null;

  const start = useCallback(() => {
    if (!destination) return;
    if (testAlarmTimer.current !== null) {
      window.clearTimeout(testAlarmTimer.current);
      testAlarmTimer.current = null;
      alarmEngine.stop();
      stopVibration();
    }
    void alarmEngine.prepare();
    void requestNotificationPermission();
    origin.current = null;
    announced.current = new Set();
    historySaved.current = false;
    setStartedAt(Date.now());
    setIsPaused(false);
    setIsAlarmMuted(false);
    setStatus('tracking');
  }, [destination]);

  const pause = useCallback(() => {
    setIsPaused(true);
    setStatus('paused');
  }, []);

  const resume = useCallback(() => {
    setIsPaused(false);
    setStatus((prev) => (prev === 'paused' ? 'tracking' : prev));
  }, []);

  const stopAlarm = useCallback(() => {
    alarmEngine.stop();
    stopVibration();
    stopSpeaking();
    setIsAlarmMuted(true);
  }, []);

  const testAlarm = useCallback(() => {
    if (testAlarmTimer.current !== null) window.clearTimeout(testAlarmTimer.current);
    alarmEngine.start(settings.alarmVolume);
    if (settings.vibrationEnabled) vibrateAlarmPattern();
    if (settings.voiceEnabled) {
      speak('This is a test of your WakeMe Bus alarm.', settings.voiceLanguage, settings.alarmVolume);
    }
    testAlarmTimer.current = window.setTimeout(() => {
      alarmEngine.stop();
      stopVibration();
      testAlarmTimer.current = null;
    }, 4000);
  }, [settings]);

  const stop = useCallback(
    (markCompleted: boolean) => {
      if (testAlarmTimer.current !== null) {
        window.clearTimeout(testAlarmTimer.current);
        testAlarmTimer.current = null;
      }
      alarmEngine.stop();
      stopVibration();
      stopSpeaking();

      if (destination && startedAt && !historySaved.current) {
        historySaved.current = true;
        storage.addHistoryRecord({
          id: `${Date.now()}`,
          destinationName: destination.name,
          destination: { lat: destination.lat, lng: destination.lng },
          origin: origin.current ? { lat: origin.current.lat, lng: origin.current.lng } : null,
          distanceMeters: origin.current
            ? haversineDistance(origin.current, destination)
            : (distanceMeters ?? 0),
          durationMs: Date.now() - startedAt,
          startedAt,
          endedAt: Date.now(),
          completed: markCompleted,
        });
      }

      storage.setActiveJourney(null);
      setStatus(markCompleted ? 'completed' : 'idle');
      setIsPaused(false);
    },
    [destination, startedAt, distanceMeters],
  );

  useEffect(
    () => () => {
      if (testAlarmTimer.current !== null) window.clearTimeout(testAlarmTimer.current);
      alarmEngine.stop();
      stopVibration();
      stopSpeaking();
    },
    [],
  );

  // Capture the first fix as the journey's origin point.
  useEffect(() => {
    if (location && !origin.current) {
      origin.current = location;
    }
  }, [location]);

  // Core alarm-trigger + milestone-announcement effect.
  useEffect(() => {
    if (status === 'idle' || status === 'completed' || status === 'paused') return;
    if (distanceMeters === null) return;

    if (distanceMeters <= 15) {
      stop(true);
      if (settings.voiceEnabled) {
        speak(
          `You have arrived at ${destination?.name ?? 'your destination'}. Journey complete.`,
          settings.voiceLanguage,
          settings.alarmVolume,
        );
      }
      showNotification('Journey Completed', `You've arrived at ${destination?.name ?? 'your destination'}.`);
      return;
    }

    if (distanceMeters <= settings.alarmRadius) {
      if (status !== 'alarm') {
        setStatus('alarm');
        if (!isAlarmMuted) {
          alarmEngine.start(settings.alarmVolume);
          if (settings.vibrationEnabled) vibrateAlarmPattern();
        }
        if (settings.voiceEnabled) {
          speak(
            `Attention! Your destination is approaching. Please get ready to get off the bus.`,
            settings.voiceLanguage,
            settings.alarmVolume,
          );
        }
        showNotification('Destination Nearby', `You're within ${Math.round(settings.alarmRadius)}m of ${destination?.name}.`);
      }
      return;
    }

    // Not yet within alarm radius — handle milestone voice callouts.
    if (status !== 'nearby' && status !== 'tracking') setStatus('tracking');
    for (const milestone of MILESTONES_M) {
      if (
        distanceMeters <= milestone &&
        distanceMeters > settings.alarmRadius &&
        !announced.current.has(milestone) &&
        settings.voiceEnabled
      ) {
        announced.current.add(milestone);
        speak(`Destination approaching. ${milestone >= 1000 ? `${milestone / 1000} kilometers` : `${milestone} meters`} remaining.`, settings.voiceLanguage, settings.alarmVolume);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [distanceMeters, status, settings, destination, isAlarmMuted]);

  return {
    status,
    location,
    geoError: error,
    isGeoSupported: isSupported,
    distanceMeters,
    bearing,
    compass,
    etaMs,
    isPaused,
    isAlarmMuted,
    startedAt,
    isAlarmActive: status === 'alarm',
    start,
    pause,
    resume,
    stop,
    stopAlarm,
    testAlarm,
  };
}
