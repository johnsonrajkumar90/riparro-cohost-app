import { useState } from 'react';
import { api } from '../lib/api';
import { useFlash } from '../lib/flash';
import { ask } from '../lib/confirm';

/** Selection + the bulk call (POST path with ids, do = contacted | stage). */
export function useBulk(path: string, reload: () => void, onContacted?: () => void) {
  const flash = useFlash();
  const [sel, setSel] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const toggle = (id: number) => setSel(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));
  const run = async (body: any) => {
    setBusy(true);
    try {
      const r = await api<{ message: string }>(path, { body: { ids: sel, ...body } }); flash(r.message); setSel([]);
      if (body.do === 'contacted' && onContacted) onContacted(); else reload(); // marked contacted: open the Contacted tab
    }
    catch (e: any) { flash(e?.message || 'Could not change them.', false); } finally { setBusy(false); }
  };
  return {
    sel, setSel, toggle, busy, on: sel.length > 0,
    contacted: () => run({ do: 'contacted' }),
    move: async (stage: string, label: string, why?: string) => {
      if (stage === 'lost' && !(await ask(`Mark ${sel.length} as lost?`, why || '', 'Mark lost'))) return;
      run({ do: 'stage', stage, lost_reason: why });
    },
  };
}
