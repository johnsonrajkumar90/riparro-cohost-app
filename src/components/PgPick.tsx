import React from 'react';
import { Chips } from './ui';
import { useAuth } from '../lib/auth';

/** For actions that need one PG: chips of the owner's PGs (hidden with only one PG). */
export function PgPick({ value, onChange }: { value: number; onChange: (id: number) => void }) {
  const { me } = useAuth();
  if (!me || me.pgs.length < 2) return null;
  return <Chips items={me.pgs.map(p => ({ key: String(p.id), label: p.title }))} value={String(value)} onChange={k => onChange(Number(k))} />;
}

/** The PG to use: the one chosen on the PG home, else the only one, else the first. */
export function usePgId(): number {
  const { me, pg } = useAuth();
  return pg || me?.pgs[0]?.id || 0;
}
