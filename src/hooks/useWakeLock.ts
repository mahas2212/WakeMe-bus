import { useEffect, useRef } from 'react';
import { acquireWakeLock, isWakeLockSupported, releaseWakeLock } from '@/services/wakeLock';

/** Keeps the screen awake while `active` is true, releasing it otherwise. */
export function useWakeLock(active: boolean): boolean {
  const supported = useRef(isWakeLockSupported());

  useEffect(() => {
    if (!active) {
      void releaseWakeLock();
      return;
    }

    void acquireWakeLock();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && active) {
        void acquireWakeLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      void releaseWakeLock();
    };
  }, [active]);

  return supported.current;
}
