import { useCallback, useEffect, useRef } from 'react';

// One reload after a burst of saves: every call pushes the reload `delay` ms further, so three lessons marked in a row
// cost one full read of the calendar's data instead of three (audit 2026-11-28, point 11). Nothing runs after unmount.
export function useLaterReload(reload, delay = 2500) {
  const timer = useRef(null);
  const latest = useRef(reload);
  useEffect(() => { latest.current = reload; }, [reload]);
  useEffect(() => () => globalThis.clearTimeout(timer.current), []);
  return useCallback(() => {
    globalThis.clearTimeout(timer.current);
    timer.current = globalThis.setTimeout(() => { latest.current(); }, delay);
  }, [delay]);
}
