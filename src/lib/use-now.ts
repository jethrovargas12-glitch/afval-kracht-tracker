import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/** Current time; refreshes every `ms` and when the app returns to the foreground. */
export function useNow(ms: number): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const t = setInterval(tick, ms);
    const sub = AppState.addEventListener('change', tick);
    return () => {
      clearInterval(t);
      sub.remove();
    };
  }, [ms]);
  return now;
}
