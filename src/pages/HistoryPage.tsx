import { useState } from 'react';
import { CalendarClock, MapPin, Route, Trash2 } from 'lucide-react';
import GlassCard from '@/components/GlassCard';
import Button from '@/components/Button';
import { storage } from '@/services/storage';
import { formatDistance, formatDuration } from '@/utils/geo';
import type { JourneyRecord } from '@/types';

export default function HistoryPage() {
  const [history, setHistory] = useState<JourneyRecord[]>(() => storage.getHistory());

  const removeOne = (id: string) => {
    storage.deleteHistoryRecord(id);
    setHistory(storage.getHistory());
  };

  const clearAll = () => {
    storage.clearHistory();
    setHistory([]);
  };

  return (
    <div className="mx-auto max-w-3xl px-5 sm:px-8 py-8 sm:py-12">
      <div className="flex items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-transit-ink dark:text-white">Travel history</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Your past journeys, saved on this device.</p>
        </div>
        {history.length > 0 && (
          <Button size="sm" variant="ghost" onClick={clearAll}>
            Clear All
          </Button>
        )}
      </div>

      {history.length === 0 ? (
        <GlassCard className="text-center py-14">
          <Route size={36} className="mx-auto text-slate-300 dark:text-slate-600" />
          <p className="mt-3 font-medium text-transit-ink dark:text-white">No journeys yet</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Completed and stopped journeys will show up here.
          </p>
        </GlassCard>
      ) : (
        <ul className="space-y-3">
          {history.map((record) => (
            <li key={record.id}>
              <GlassCard className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <MapPin size={15} className="shrink-0 text-transit-blue" />
                    <p className="truncate font-display font-semibold text-transit-ink dark:text-white">
                      {record.destinationName}
                    </p>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <CalendarClock size={13} />
                      {new Date(record.startedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                    </span>
                    <span>Distance: {formatDistance(record.distanceMeters)}</span>
                    <span>Duration: {formatDuration(record.durationMs)}</span>
                    <span className={record.completed ? 'text-transit-go font-medium' : 'text-slate-400'}>
                      {record.completed ? 'Completed' : 'Stopped early'}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => removeOne(record.id)}
                  className="shrink-0 p-2 text-slate-400 hover:text-transit-alarm rounded-lg hover:bg-transit-alarm/10"
                  aria-label="Delete journey record"
                >
                  <Trash2 size={16} />
                </button>
              </GlassCard>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
