import { useCallback, useEffect, useState } from 'react';

export interface ApiState<T> { data: T | null; error: unknown; loading: boolean; reload: () => void }

/**
 * Runs `load` when deps change; cancels on unmount or change. Loading is derived from which
 * request last settled, so no state is set synchronously inside the effect.
 */
export function useApi<T>(load: (signal: AbortSignal) => Promise<T>, deps: unknown[]): ApiState<T> {
  const [tick, setTick] = useState(0);
  const key = JSON.stringify([...deps, tick]);
  const [settled, setSettled] = useState<{ key: string | null; data: T | null; error: unknown }>({ key: null, data: null, error: null });
  useEffect(() => {
    const ctrl = new AbortController();
    load(ctrl.signal).then(
      (data) => { if (!ctrl.signal.aborted) setSettled({ key, data, error: null }); },
      (error: unknown) => { if (!ctrl.signal.aborted) setSettled({ key, data: null, error }); },
    );
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  const loading = settled.key !== key;
  // While a new request runs, keep the last data on screen but hide a stale error.
  return { data: settled.data, error: loading ? null : settled.error, loading, reload };
}
