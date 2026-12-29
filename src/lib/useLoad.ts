import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { api } from './api';

/** GET an API page; reloads when the screen comes back into view, and on pull-to-refresh. */
export function useLoad<T = any>(path: string | null, query?: Record<string, any>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(!!path);
  const [refreshing, setRefreshing] = useState(false);
  const key = path ? path + JSON.stringify(query || {}) : '';
  const seq = useRef(0);

  const load = useCallback(async (pull = false) => {
    if (!path) return;
    const n = ++seq.current;
    pull ? setRefreshing(true) : setLoading(l => l || data === null);
    try {
      const d = await api<T>(path, { query });
      if (n === seq.current) { setData(d); setError(null); }
    } catch (e: any) {
      if (n === seq.current) setError(e?.message || 'Could not load.');
    } finally {
      if (n === seq.current) { setLoading(false); setRefreshing(false); }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => { setData(null); setLoading(!!path); load(); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const first = useRef(true);
  useFocusEffect(useCallback(() => { if (first.current) { first.current = false; return; } load(); }, [load]));

  return { data, error, loading, refreshing, reload: () => load(), pull: () => load(true), setData };
}
