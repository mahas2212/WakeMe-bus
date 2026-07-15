import type { ReactNode } from 'react';
import clsx from '@/utils/clsx';

interface MetricCardProps {
  icon: ReactNode;
  label: string;
  value: string;
  accent?: boolean;
}

export default function MetricCard({ icon, label, value, accent }: MetricCardProps) {
  return (
    <div
      className={clsx(
        'flex items-center gap-3 rounded-2xl border p-4',
        accent
          ? 'border-transit-blue/20 bg-transit-blue/5 dark:bg-transit-blue/10'
          : 'border-slate-200/70 dark:border-white/10 bg-white/60 dark:bg-white/5',
      )}
    >
      <div
        className={clsx(
          'grid h-10 w-10 shrink-0 place-items-center rounded-xl',
          accent ? 'bg-transit-blue text-white' : 'bg-slate-100 dark:bg-white/10 text-transit-blue dark:text-transit-blue-light',
        )}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
        <p className="truncate font-display text-base font-semibold text-transit-ink dark:text-white">{value}</p>
      </div>
    </div>
  );
}
