import { useCallback, useEffect, useRef, useState } from 'react';

// What a page loaded last time, kept in memory for this browser tab only (never on disk): coming back to the
// calendar or the homework list shows the last screen at once while the fresh data loads (owner 2026-11-28, „пустой
// экран с крутилкой”). Emptied when the signed-in user or the preview changes (app/AuthContext.jsx) and after tests.
const remembered = new Map();
export function clearAsyncDataCache() { remembered.clear(); }

// `cacheKey` (optional): the page's data is remembered under this key — put into it everything the loader's answer
// depends on (the user's uid, the role scope). `stale` is true while remembered data is shown and the first load of
// this visit has not answered yet.
export function useAsyncData(loader, dependencies = [], { cacheKey = '' } = {}) {
  const [state, setState] = useState(() => (cacheKey && remembered.has(cacheKey)
    ? { loading: true, data: remembered.get(cacheKey), error: null, stale: true }
    : { loading: true, data: null, error: null, stale: false }));
  const key = useRef(cacheKey);
  useEffect(() => { key.current = cacheKey; }, [cacheKey]);
  // only the newest load may write the state: an older one that answers late would bring back older data — and wipe
  // what `mutate` put in meanwhile (calendar marks, audit 2026-11-28)
  const latest = useRef(0);
  const reload = useCallback(async () => {
    const run = ++latest.current;
    setState((current) => ({ ...current, loading: true, error: null }));
    try {
      const data = await loader();
      if (run === latest.current) {
        if (key.current) remembered.set(key.current, data);
        setState({ loading: false, data, error: null, stale: false });
      }
      return data;
    } catch (error) {
      if (run === latest.current) {
        if (key.current) remembered.delete(key.current);
        setState({ loading: false, data: null, error, stale: false });
      }
      return null;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);

  // change the loaded data in place (what the user just saved), without a round trip; no-op before the first load.
  // `dropPending`: a load already on its way was read before this change and would bring the older data back — it is
  // thrown away; the caller then owes a later `reload` (calendar marks reload once the tapping has stopped)
  const mutate = useCallback((update, { dropPending = false } = {}) => {
    if (dropPending) latest.current += 1;
    setState((current) => {
      if (current.data === null) return current;
      const data = update(current.data);
      if (key.current) remembered.set(key.current, data);
      return { ...current, ...(dropPending ? { loading: false } : {}), data };
    });
  }, []);

  useEffect(() => { reload(); }, [reload]);
  return { ...state, reload, mutate };
}
