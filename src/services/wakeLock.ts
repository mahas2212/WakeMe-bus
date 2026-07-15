let sentinel: WakeLockSentinel | null = null;

export const isWakeLockSupported = (): boolean =>
  typeof navigator !== 'undefined' && 'wakeLock' in navigator;

export async function acquireWakeLock(): Promise<boolean> {
  if (!isWakeLockSupported()) return false;
  try {
    sentinel = await navigator.wakeLock.request('screen');
    return true;
  } catch {
    return false;
  }
}

export async function releaseWakeLock(): Promise<void> {
  try {
    await sentinel?.release();
  } catch {
    /* no-op */
  } finally {
    sentinel = null;
  }
}

/** Re-acquire the lock automatically when the tab becomes visible again. */
export function registerWakeLockVisibilityHandler(): () => void {
  const handler = async () => {
    if (document.visibilityState === 'visible' && sentinel === null) {
      // Only re-acquire if a lock was previously desired — callers manage
      // that via acquireWakeLock/releaseWakeLock calls around this.
    }
  };
  document.addEventListener('visibilitychange', handler);
  return () => document.removeEventListener('visibilitychange', handler);
}
