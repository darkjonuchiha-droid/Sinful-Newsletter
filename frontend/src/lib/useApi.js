import { useCallback, useEffect, useState } from 'react';
import { api } from './api';

// Loads GET data for a page. Pass null to skip. reload() refetches.
// Data belongs to the path that produced it: when the path changes the old
// result is dropped at once. During a reload of the SAME path the old data
// stays visible with `stale` set, so the page can dim rather than flicker.
export function useApi(path) {
  const [state, setState] = useState({ path: null, data: null, error: null, loading: false });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (!path) return undefined;
    const controller = new AbortController();
    setState((s) => ({ path, data: s.path === path ? s.data : null, error: null, loading: true }));
    api.get(path, { signal: controller.signal }).then(
      (data) => setState({ path, data, error: null, loading: false }),
      (error) => {
        if (error.name !== 'AbortError') setState((s) => ({ ...s, path, error, loading: false }));
      },
    );
    return () => controller.abort();
  }, [path, nonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  const setData = useCallback((updater) => {
    setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater }));
  }, []);

  const current = Boolean(path) && state.path === path;
  const data = current ? state.data : null;
  const loading = Boolean(path) && (!current || state.loading);
  return { data, error: current ? state.error : null, loading, stale: loading && data !== null, reload, setData };
}
