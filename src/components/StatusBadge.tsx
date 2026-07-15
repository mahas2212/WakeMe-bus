import { motion } from 'framer-motion';
import type { JourneyStatus } from '@/types';
import clsx from '@/utils/clsx';

const STATUS_CONFIG: Record<JourneyStatus, { label: string; dot: string; bg: string; text: string }> = {
  idle: { label: 'Ready', dot: 'bg-slate-400', bg: 'bg-slate-100 dark:bg-white/10', text: 'text-slate-600 dark:text-slate-300' },
  tracking: { label: 'Tracking…', dot: 'bg-transit-blue', bg: 'bg-transit-blue/10', text: 'text-transit-blue dark:text-transit-blue-light' },
  paused: { label: 'Paused', dot: 'bg-amber-500', bg: 'bg-amber-100 dark:bg-amber-500/10', text: 'text-amber-700 dark:text-amber-400' },
  nearby: { label: 'Destination Nearby', dot: 'bg-orange-500', bg: 'bg-orange-100 dark:bg-orange-500/10', text: 'text-orange-700 dark:text-orange-400' },
  alarm: { label: 'Alarm Triggered', dot: 'bg-transit-alarm', bg: 'bg-transit-alarm/10', text: 'text-transit-alarm' },
  completed: { label: 'Journey Completed', dot: 'bg-transit-go', bg: 'bg-transit-go/10', text: 'text-transit-go' },
  error: { label: 'Signal Error', dot: 'bg-transit-alarm', bg: 'bg-transit-alarm/10', text: 'text-transit-alarm' },
};

export default function StatusBadge({ status }: { status: JourneyStatus }) {
  const config = STATUS_CONFIG[status];
  const pulsing = status === 'tracking' || status === 'alarm' || status === 'nearby';

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold font-display',
        config.bg,
        config.text,
      )}
    >
      <span className="relative flex h-2 w-2">
        {pulsing && (
          <motion.span
            className={clsx('absolute inline-flex h-full w-full rounded-full', config.dot)}
            animate={{ scale: [1, 2.4], opacity: [0.7, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
          />
        )}
        <span className={clsx('relative inline-flex h-2 w-2 rounded-full', config.dot)} />
      </span>
      {config.label}
    </span>
  );
}
