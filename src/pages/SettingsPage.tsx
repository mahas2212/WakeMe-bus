import { Bell, Globe2, Moon, Sun, Vibrate, Volume2 } from 'lucide-react';
import GlassCard from '@/components/GlassCard';
import Button from '@/components/Button';
import { useAppContext } from '@/context/AppContext';
import type { AlarmRadius, VoiceLanguage } from '@/types';

const RADIUS_OPTIONS: AlarmRadius[] = [300, 500, 700, 1000];

const LANGUAGE_OPTIONS: { value: VoiceLanguage; label: string }[] = [
  { value: 'en-US', label: 'English (US)' },
  { value: 'en-GB', label: 'English (UK)' },
  { value: 'en-IN', label: 'English (India)' },
  { value: 'hi-IN', label: 'Hindi' },
  { value: 'es-ES', label: 'Spanish' },
  { value: 'fr-FR', label: 'French' },
];

function ToggleRow({
  icon,
  title,
  description,
  checked,
  onChange,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div className="flex items-start gap-3">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-100 dark:bg-white/10 text-transit-blue dark:text-transit-blue-light">
          {icon}
        </div>
        <div>
          <p className="font-medium text-sm text-transit-ink dark:text-white">{title}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
        </div>
      </div>
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${checked ? 'bg-transit-blue' : 'bg-slate-300 dark:bg-white/15'}`}
      >
        <span
          className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : 'translate-x-0.5'}`}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const { settings, updateSettings } = useAppContext();

  return (
    <div className="mx-auto max-w-2xl px-5 sm:px-8 py-8 sm:py-12 space-y-5">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-transit-ink dark:text-white">Settings</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Tune how and when WakeMe Bus wakes you up.</p>
      </div>

      <GlassCard>
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-transit-ink dark:text-white">
          <Bell size={16} className="text-transit-blue" /> Alarm distance
        </p>
        <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
          The alarm fires once you're this close to your destination.
        </p>
        <div className="grid grid-cols-4 gap-2">
          {RADIUS_OPTIONS.map((radius) => (
            <button
              key={radius}
              onClick={() => updateSettings({ alarmRadius: radius })}
              className={`rounded-xl border py-2.5 text-sm font-semibold transition-colors ${
                settings.alarmRadius === radius
                  ? 'border-transit-blue bg-transit-blue text-white'
                  : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-transit-blue/50'
              }`}
            >
              {radius >= 1000 ? `${radius / 1000}km` : `${radius}m`}
            </button>
          ))}
        </div>
      </GlassCard>

      <GlassCard>
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-transit-ink dark:text-white">
          <Volume2 size={16} className="text-transit-blue" /> Alarm volume
        </p>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={settings.alarmVolume}
          onChange={(e) => updateSettings({ alarmVolume: parseFloat(e.target.value) })}
          className="w-full accent-transit-blue"
        />
        <div className="mt-1 flex justify-between text-xs text-slate-400">
          <span>Quiet</span>
          <span>{Math.round(settings.alarmVolume * 100)}%</span>
          <span>Loud</span>
        </div>
      </GlassCard>

      <GlassCard>
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-transit-ink dark:text-white">
          <Globe2 size={16} className="text-transit-blue" /> Voice language
        </p>
        <select
          value={settings.voiceLanguage}
          onChange={(e) => updateSettings({ voiceLanguage: e.target.value as VoiceLanguage })}
          className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-3.5 py-2.5 text-sm text-transit-ink dark:text-white focus:border-transit-blue focus:outline-none"
        >
          {LANGUAGE_OPTIONS.map((lang) => (
            <option key={lang.value} value={lang.value}>
              {lang.label}
            </option>
          ))}
        </select>
      </GlassCard>

      <GlassCard className="divide-y divide-slate-100 dark:divide-white/5">
        <ToggleRow
          icon={settings.darkMode ? <Moon size={17} /> : <Sun size={17} />}
          title="Dark mode"
          description="Easier on the eyes for night journeys"
          checked={settings.darkMode}
          onChange={(v) => updateSettings({ darkMode: v })}
        />
        <ToggleRow
          icon={<Vibrate size={17} />}
          title="Vibration"
          description="Buzz the device when the alarm fires"
          checked={settings.vibrationEnabled}
          onChange={(v) => updateSettings({ vibrationEnabled: v })}
        />
        <ToggleRow
          icon={<Volume2 size={17} />}
          title="Voice announcements"
          description="Spoken alerts as your stop approaches"
          checked={settings.voiceEnabled}
          onChange={(v) => updateSettings({ voiceEnabled: v })}
        />
      </GlassCard>

      <Button
        variant="secondary"
        fullWidth
        onClick={() =>
          updateSettings({
            alarmRadius: 700,
            darkMode: true,
            voiceLanguage: 'en-US',
            alarmVolume: 0.85,
            vibrationEnabled: true,
            voiceEnabled: true,
          })
        }
      >
        Reset to Defaults
      </Button>
    </div>
  );
}
