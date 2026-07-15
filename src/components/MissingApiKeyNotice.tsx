import { KeyRound } from 'lucide-react';

export default function MissingApiKeyNotice() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-6 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-transit-blue/10 text-transit-blue">
        <KeyRound size={22} />
      </div>
      <p className="font-display font-semibold text-transit-ink dark:text-white">Google Maps API key needed</p>
      <p className="max-w-xs text-sm text-slate-500 dark:text-slate-400">
        Add your key to <code className="rounded bg-slate-200 dark:bg-white/10 px-1.5 py-0.5">.env</code> as{' '}
        <code className="rounded bg-slate-200 dark:bg-white/10 px-1.5 py-0.5">VITE_GOOGLE_MAPS_API_KEY</code>, or paste it
        directly in <code className="rounded bg-slate-200 dark:bg-white/10 px-1.5 py-0.5">src/config.ts</code>.
      </p>
    </div>
  );
}
