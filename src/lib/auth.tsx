import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, listenSignedOut, loadToken, setToken } from './api';
import { store } from './store';
import { pushOff, pushOn } from './push';

export type Me = {
  user: { id: number; name: string; email: string; role: string; staff_role: string | null; admin: boolean };
  features: { stays: boolean; pg: boolean; admin: boolean; student?: boolean }; home?: 'pg' | 'stays';
  pg_permissions: string[];
  pgs: { id: number; title: string; city: string | null }[];
  plan: { open: boolean; trial: boolean; name: string | null; leads: boolean } | null;
  site: string; version: string;
};

type Ctx = {
  ready: boolean; me: Me | null; pg: number; setPg: (id: number) => void;
  signIn: (email: string, password: string) => Promise<void>; signInGoogle: (idToken: string) => Promise<void>; signOut: () => Promise<void>; refresh: () => Promise<void>;
  can: (perm: string) => boolean;
};
const AuthCtx = createContext<Ctx>(null as any);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [me, setMe] = useState<Me | null>(null);
  const [pg, setPgState] = useState(0);

  const clear = useCallback(async () => {
    setToken(null); setMe(null);
    await store.del('cohost.token'); await store.del('cohost.me');
  }, []);

  useEffect(() => {
    listenSignedOut(() => { clear(); });
    (async () => {
      const t = await loadToken();
      const cached = await store.get('cohost.me');
      const savedPg = Number(await store.get('cohost.pg')) || 0;
      setPgState(savedPg);
      if (t && cached) { try { setMe(JSON.parse(cached)); } catch {} }
      setReady(true);
      if (t) {
        try { const m = await api<Me>('/me'); setMe(m); await store.set('cohost.me', JSON.stringify(m)); pushOn(); }
        catch (e: any) { if (e?.status === 401 || e?.status === 403) await clear(); }
      }
    })();
  }, [clear]);

  const device = () => {
    const { Platform } = require('react-native');
    const Device = require('expo-device');
    return { device: Device.modelName || Platform.OS, platform: Platform.OS };
  };
  const signIn = async (email: string, password: string) => finish(await api<Me & { token: string }>('/login', { body: { email, password, ...device() } }));
  /** "Continue with Google": Google's ID token from the phone; Smart Service checks it and signs in the matching account. */
  const signInGoogle = async (idToken: string) => finish(await api<Me & { token: string }>('/login/google', { body: { id_token: idToken, ...device() } }));
  const finish = async (r: Me & { token: string }) => {
    setToken(r.token); await store.set('cohost.token', r.token);
    const { token, ...m } = r; void token;
    setMe(m); await store.set('cohost.me', JSON.stringify(m));
    pushOn();
  };
  const signOut = async () => {
    try { const push_token = await pushOff(); await api('/logout', { body: { push_token } }); } catch {}
    await clear();
  };
  const refresh = async () => { const m = await api<Me>('/me'); setMe(m); await store.set('cohost.me', JSON.stringify(m)); };
  const setPg = (id: number) => { setPgState(id); store.set('cohost.pg', String(id)); };
  const can = (perm: string) => !!me && (me.pg_permissions || []).includes(perm);
  const pgOk = me?.pgs.some(p => p.id === pg) ? pg : 0;

  return <AuthCtx.Provider value={{ ready, me, pg: pgOk, setPg, signIn, signInGoogle, signOut, refresh, can }}>{children}</AuthCtx.Provider>;
}
