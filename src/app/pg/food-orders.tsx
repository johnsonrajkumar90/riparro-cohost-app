import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Btn, Card, Chips, Empty, Field, Notice, Page, Pill, Seg, T } from '../../components/ui';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { MEALS, STATUS_TONE } from '../../lib/consts';
import { useFlash } from '../../lib/flash';
import { useLoad } from '../../lib/useLoad';
import { C, dshort, dtime, inr } from '../../lib/theme';

const NEXT: Record<string, [string, any, any]> = { accepted: ['Accept', 'navy', 'checkmark'], ready: ['Ready', 'ghost', 'restaurant-outline'], delivered: ['Delivered', 'ok', 'bag-check-outline'] };

function Order({ o, canPay, done }: { o: any; canPay: boolean; done: () => void }) {
  const flash = useFlash();
  const [busy, setBusy] = useState<string | null>(null);
  const [rej, setRej] = useState(false); const [why, setWhy] = useState('');
  const [pay, setPay] = useState(false); const [method, setMethod] = useState(o.pay_by === 'cash' ? 'cash' : 'upi'); const [utr, setUtr] = useState('');
  const act = async (action: string, extra: any = {}) => {
    setBusy(action);
    try { const r = await api<any>(`/pg/food-orders/${o.id}`, { body: { action, ...extra } }); flash(r.message); done(); }
    catch (e: any) { flash(e.message, false); } finally { setBusy(null); }
  };
  const today = dshort(o.for_date) === dshort(new Date().toISOString());
  return (
    <Card style={{ gap: 8 }} testID={`order-${o.ref}`}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
        <Text style={{ fontSize: 24 }}>{MEALS[o.meal]?.[1] || '🍽️'}</Text>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontWeight: '800', color: C.ink, fontSize: 15 }}>{o.name}</Text>
          <T mute>{today ? 'Today' : dshort(o.for_date, true)} · {MEALS[o.meal]?.[0] || o.meal} · {o.room ? `Room ${o.room}, bed ${o.bed}` : 'not staying here now'}</T>
          <T mute size={12}>{o.ref} · placed {dtime(o.created_at)}</T>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 4 }}><Text style={{ fontWeight: '800', fontSize: 16 }}>{inr(o.total)}</Text><T mute size={12}>{o.pay_label}</T></View>
      </View>
      <Text style={{ color: C.ink }}>{o.lines.map((l: any) => `${l.qty > 1 ? l.qty + ' × ' : ''}${l.name}${l.amount > 0 ? ' (' + inr(l.amount) + ')' : ''}`).join(' · ') || '—'}</Text>
      {o.note ? <T mute>💬 {o.note}</T> : null}
      {o.owner_note ? <T mute>↩ {o.owner_note}</T> : null}
      <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
        <Pill text={o.status_label} t={STATUS_TONE[o.status]} />{o.paid ? <Pill text="Paid" t="ok" /> : o.billed ? <Pill text="On rent bill" t="info" /> : null}{o.skip_only ? <Pill text="Skip only" t="muted" /> : null}
      </View>
      {o.next.length || o.undo ? (
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {o.next.filter((n: string) => n !== 'rejected').map((n: string) => <Btn key={n} small kind={NEXT[n][1]} icon={NEXT[n][2]} title={NEXT[n][0]} busy={busy === n} onPress={() => act(n)} testID={`act-${n}`} />)}
          {o.next.includes('rejected') ? <Btn small kind="line" title="Reject" onPress={() => setRej(!rej)} /> : null}
          {o.undo ? <Btn small kind="ghost" icon="arrow-undo" title="Undo" busy={busy === 'undo'} onPress={() => act('undo')} testID="act-undo" /> : null}
        </View>
      ) : null}
      {rej ? <View style={{ gap: 8 }}><Field label="Reason" hint="the student sees it" value={why} onChangeText={setWhy} placeholder="e.g. Kitchen closed early" /><Btn small title="Reject the order" busy={busy === 'rejected'} disabled={!why.trim()} onPress={() => act('rejected', { note: why.trim() })} /></View> : null}
      {canPay && ['upi', 'cash'].includes(o.pay_by) && !o.paid && o.total > 0 && !['cancelled', 'rejected', 'placed'].includes(o.status) ? (
        pay ? <View style={{ gap: 8 }}><Chips items={[{ key: 'upi', label: 'UPI' }, { key: 'cash', label: 'Cash' }]} value={method} onChange={setMethod} />
          {method === 'upi' ? <Field label="UTR" hint="optional" value={utr} onChangeText={setUtr} /> : null}
          <Btn small kind="ok" title={`Paid ${inr(o.total)}`} busy={busy === 'paid'} onPress={() => act('paid', { method, utr: utr || undefined })} /></View>
          : <Btn small kind="ghost" icon="checkmark-done" title="Mark paid" onPress={() => setPay(true)} />
      ) : null}
    </Card>
  );
}

export default function FoodOrders() {
  const { pg } = useAuth();
  const [tab, setTab] = useState('new');
  const q = useLoad<any>('/pg/food-orders', { pg: pg || undefined, tab });
  return (
    <>
      <Stack.Screen options={{ title: 'Food orders' }} />
      <Page q={q}>{d => (
        <>
          <Seg scroll value={d.tab} onChange={setTab} items={Object.entries(d.tabs as Record<string, string>).map(([k, l]) => ({ key: k, label: l, count: d.counts[k] }))} />
          {!d.on_triparro ? <Notice text="Orders appear here once TripArro adds food ordering for residents." /> : null}
          {d.items.length ? d.items.map((o: any) => <Order key={o.id} o={o} canPay={d.can_pay} done={q.reload} />)
            : <Empty icon="fast-food-outline" title={`No ${String(d.tabs[d.tab]).toLowerCase()} orders`} text="New orders from residents show here within a minute." />}
        </>
      )}</Page>
    </>
  );
}
