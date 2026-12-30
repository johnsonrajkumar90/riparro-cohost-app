import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Btn, Card, Chips, Empty, Field, H, Icon, List, Notice, Page, Pill, Row, T } from '../../components/ui';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { ask } from '../../lib/confirm';
import { useFlash } from '../../lib/flash';
import { payWithRazorpay } from '../../lib/razorpay';
import { useLoad } from '../../lib/useLoad';
import { C, dlong, dshort, inr } from '../../lib/theme';

const ST: Record<string, string> = { active: 'ok', pending: 'warn', paid: 'ok', expired: 'muted', cancelled: 'muted', failed: 'bad', running: 'ok', waiting: 'info', done: 'muted' };

// What a plan gives, without repeating TripArro's own feature lines ("Student leads" twice, etc.).
const perks = (p: any): string[] => {
  const out: string[] = [];
  const has = (x: RegExp) => out.some(o => x.test(o));
  for (const f of [p.cohost && 'PG Manager in Smart Service', p.leads && 'Student leads', p.sponsored_days && `${p.sponsored_days} days Sponsored`, ...(p.features || [])]) {
    if (!f) continue;
    const t = String(f).trim();
    if (/pg manager/i.test(t) && has(/pg manager/i)) continue;
    if (/student leads/i.test(t) && has(/student leads/i)) continue;
    if (/sponsored/i.test(t) && has(/sponsored/i)) continue;
    if (!out.some(o => o.toLowerCase() === t.toLowerCase())) out.push(t);
  }
  return out;
};

export default function Plan() {
  const q = useLoad<any>('/plan');
  const { refresh } = useAuth();
  const flash = useFlash();
  const [busy, setBusy] = useState<string | null>(null);
  const [pgId, setPgId] = useState(''); const [days, setDays] = useState('');

  const pay = async (start: () => Promise<any>, label: string) => {
    setBusy(label);
    try {
      const s = await start();
      if (!(await ask('Pay with Razorpay?', `${inr(s.amount, 2)} including GST · ${s.ref}. UPI, cards, net banking and wallets.`, 'Pay now'))) { setBusy(null); return; }
      const r = await payWithRazorpay(`/plan/pay/${s.kind}/${s.id}/razorpay-order`, `/plan/pay/${s.kind}/${s.id}/razorpay`);
      flash(r.message, r.ok);
      if (r.ok) { await refresh().catch(() => {}); }
      q.reload();
    } catch (e: any) { flash(e.message, false); } finally { setBusy(null); }
  };

  return (
    <>
      <Stack.Screen options={{ title: 'PG plan' }} />
      <Page q={q}>{d => {
        const a = d.access;
        const sp = d.sponsor; const nDays = Number(days) || 0;
        const spPrice = sp && nDays ? Math.round(sp.rate * nDays * (1 + sp.gst / 100) * 100) / 100 : 0;
        return (
          <>
            <Card style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', gap: 6 }}><Pill text={a.open ? (a.trial ? 'Free trial' : 'Active') : 'Ended'} t={a.open ? (a.trial ? 'warn' : 'ok') : 'bad'} />{a.leads ? <Pill text="Student leads" t="ind" /> : null}</View>
              <Text style={{ fontSize: 20, fontWeight: '800', color: C.ink }}>{a.plan || (a.open ? 'PG Manager' : 'No plan')}</Text>
              {a.until ? <T mute>{a.open ? 'Runs until' : 'Ended on'} {dlong(a.until)}</T> : null}
              {a.trial ? <T mute>During the free trial, students' contact details stay hidden.</T> : null}
              {!a.open ? <Notice t="bad" text="Your PG plan has ended. Choose a plan below to use PG Manager again." /> : null}
            </Card>
            {!d.razorpay ? <Notice t="warn" text="Online payment in the app uses Razorpay. TripArro's payment gateway isn't Razorpay right now — please contact TripArro." /> : d.mode === 'test' ? <Notice t="info" text="Razorpay is in test mode: no real money is taken." /> : null}
            <H sub="Prices include GST · pay with UPI, card, net banking or wallet">Choose a plan</H>
            {d.plans.length ? d.plans.map((p: any) => (
              <Card key={p.id} style={{ gap: 8 }} testID={`plan-${p.id}`}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={{ flex: 1 }}><Text style={{ fontWeight: '800', fontSize: 17, color: C.ink }}>{p.name}</Text><T mute>{p.period === 'yearly' ? '1 year' : '1 month'}{p.max_pgs ? ` · up to ${p.max_pgs} PG${p.max_pgs === 1 ? '' : 's'}` : ''}{p.max_rooms ? ` · ${p.max_rooms} rooms` : ''}</T></View>
                  <View style={{ alignItems: 'flex-end' }}><Text style={{ fontWeight: '800', fontSize: 18, color: C.ink }}>{inr(p.amount, 0)}</Text><T mute size={12}>{inr(p.price)} + GST</T></View>
                </View>
                {perks(p).map((f: string, i: number) => (
                  <View key={i} style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}><Icon name="checkmark-circle" size={16} color={C.ok} /><T>{f}</T></View>
                ))}
                <Btn title={busy === 'p' + p.id ? 'Opening Razorpay…' : `Pay ${inr(p.amount, 0)}`} icon="card-outline" busy={busy === 'p' + p.id} disabled={!d.razorpay || !!busy}
                  onPress={() => pay(() => api(`/plan/choose/${p.id}`, { body: {} }), 'p' + p.id)} testID={`pay-plan-${p.id}`} />
              </Card>
            )) : <Empty title="No plans to choose" text="TripArro hasn't published PG plans yet." />}
            {sp && d.pgs.length ? (
              <Card style={{ gap: 10 }}>
                <H sub={`${inr(sp.rate)} a day + ${sp.gst}% GST · ${sp.min}–${sp.max} days · shown first in your city`}>Sponsored</H>
                <Chips items={d.pgs.map((p: any) => ({ key: String(p.id), label: p.title + (p.sponsored_until ? ` (to ${dshort(p.sponsored_until)})` : '') }))} value={pgId} onChange={setPgId} />
                <Chips items={[7, 15, 30].filter(n => n >= sp.min && n <= sp.max).map(n => ({ key: String(n), label: `${n} days` }))} value={days} onChange={setDays} />
                <Field label="Or number of days" value={days} onChangeText={setDays} keyboardType="number-pad" />
                <Btn title={nDays ? `Pay ${inr(spPrice, 2)}` : 'Pay'} icon="megaphone-outline" busy={busy === 'sp'} disabled={!d.razorpay || !pgId || !nDays || !!busy}
                  onPress={() => pay(() => api('/plan/sponsor', { body: { pg_id: Number(pgId), days: nDays } }), 'sp')} />
              </Card>
            ) : null}
            {d.history.length || d.orders.length ? (
              <Card>
                <H>Payments</H>
                <List items={[...d.history.map((h: any) => ({ ...h, w: 'sub' })), ...d.orders.map((o: any) => ({ ...o, w: 'order' }))]} keyOf={(x: any) => x.w + x.id} render={(x: any) => (
                  <Row title={x.w === 'sub' ? `${x.plan || 'Plan'} · ${inr(x.amount, 0)}` : `Sponsored ${x.days} days · ${x.pg || ''}`}
                    sub={[x.ref, x.starts_at && `${dshort(x.starts_at)} → ${dshort(x.ends_at)}`, x.paid_via].filter(Boolean).join(' · ')}
                    right={<Pill text={x.status} t={ST[x.status] || 'muted'} />} />
                )} />
              </Card>
            ) : null}
          </>
        );
      }}</Page>
    </>
  );
}
