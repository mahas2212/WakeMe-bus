import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Compass,
  Gauge,
  MapPinOff,
  Navigation2,
  Pause,
  Play,
  Square,
  TimerReset,
  Volume2,
  VolumeX,
} from 'lucide-react';
import GlassCard from '@/components/GlassCard';
import Button from '@/components/Button';
import StatusBadge from '@/components/StatusBadge';
import MetricCard from '@/components/MetricCard';
import MapView from '@/components/MapView';
import ErrorBanner from '@/components/ErrorBanner';
import AlarmOverlay from '@/components/AlarmOverlay';
import { useAppContext } from '@/context/AppContext';
import { useJourney } from '@/hooks/useJourney';
import { formatDistance, formatEta, formatSpeedKmh } from '@/utils/geo';

export default function JourneyPage() {
  const navigate = useNavigate();
  const { destination, settings } = useAppContext();
  const journey = useJourney({ destination, settings });

  if (!destination) {
    return (
      <div className="mx-auto max-w-lg px-5 py-20 text-center">
        <MapPinOff size={40} className="mx-auto text-slate-400" />
        <h2 className="mt-4 font-display text-xl font-semibold text-transit-ink dark:text-white">
          No destination selected yet
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Choose where you're headed and we'll start watching your live location.
        </p>
        <Button className="mt-6" onClick={() => navigate('/destination')}>
          Choose a Destination
        </Button>
      </div>
    );
  }

  const isRunning = journey.status !== 'idle' && journey.status !== 'completed';

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8 py-8 sm:py-12">
      <AlarmOverlay
        visible={journey.isAlarmActive && !journey.isAlarmMuted}
        destinationName={destination.name}
        distanceMeters={journey.distanceMeters}
        onStop={journey.stopAlarm}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Journey to
          </p>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-transit-ink dark:text-white truncate max-w-md">
            {destination.name}
          </h1>
        </div>
        <StatusBadge status={journey.status} />
      </div>

      {journey.geoError && (
        <div className="mb-4">
          <ErrorBanner message={journey.geoError.message} />
        </div>
      )}
      {!journey.isGeoSupported && (
        <div className="mb-4">
          <ErrorBanner message="This browser doesn't support GPS location tracking." />
        </div>
      )}

      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        <div className="h-[320px] sm:h-[440px] lg:h-[600px] overflow-hidden rounded-3xl shadow-glass border border-slate-200/70 dark:border-white/10 relative">
          <MapView
            current={journey.location}
            destination={destination}
            alarmRadius={settings.alarmRadius}
          />
          {!isRunning && (
            <div className="absolute inset-0 grid place-items-center bg-black/40 backdrop-blur-[2px]">
              <Button size="lg" icon={<Play size={20} />} onClick={journey.start}>
                Start Tracking
              </Button>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <MetricCard
              icon={<Navigation2 size={18} />}
              label="Distance"
              value={journey.distanceMeters !== null ? formatDistance(journey.distanceMeters) : '—'}
              accent
            />
            <MetricCard
              icon={<TimerReset size={18} />}
              label="ETA"
              value={journey.etaMs !== null ? formatEta(journey.etaMs) : '—'}
            />
            <MetricCard
              icon={<Gauge size={18} />}
              label="Speed"
              value={formatSpeedKmh(journey.location?.speed ?? null)}
            />
            <MetricCard
              icon={<Compass size={18} />}
              label="Heading"
              value={journey.compass ?? '—'}
            />
          </div>

          <GlassCard>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Journey controls
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {!isRunning && (
                <Button fullWidth icon={<Play size={17} />} onClick={journey.start} className="col-span-2">
                  Start Tracking
                </Button>
              )}

              {isRunning && journey.status !== 'paused' && (
                <Button fullWidth variant="secondary" icon={<Pause size={17} />} onClick={journey.pause}>
                  Pause
                </Button>
              )}
              {journey.status === 'paused' && (
                <Button fullWidth icon={<Play size={17} />} onClick={journey.resume}>
                  Resume
                </Button>
              )}

              {isRunning && (
                <Button fullWidth variant="danger" icon={<Square size={17} />} onClick={() => journey.stop(false)}>
                  Stop Journey
                </Button>
              )}

              <Button
                fullWidth
                variant="secondary"
                icon={journey.isAlarmMuted ? <Volume2 size={17} /> : <VolumeX size={17} />}
                onClick={journey.stopAlarm}
                disabled={!journey.isAlarmActive || journey.isAlarmMuted}
              >
                {journey.isAlarmMuted ? 'Alarm Muted' : 'Mute Alarm'}
              </Button>
              <Button fullWidth variant="ghost" onClick={journey.testAlarm}>
                Test Alarm
              </Button>
            </div>
          </GlassCard>

          {journey.status === 'completed' && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <GlassCard className="border-transit-go/30 bg-transit-go/5 text-center">
                <p className="font-display font-semibold text-transit-go">Journey completed 🎉</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Hope you didn't miss your stop!</p>
                <Button size="sm" variant="secondary" className="mt-3" onClick={() => navigate('/destination')}>
                  Plan Another Journey
                </Button>
              </GlassCard>
            </motion.div>
          )}

          <p className="text-center text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed">
            Alarm radius set to {settings.alarmRadius >= 1000 ? `${settings.alarmRadius / 1000} km` : `${settings.alarmRadius} m`}.
            Change it anytime in Settings.
          </p>
        </div>
      </div>
    </div>
  );
}
