import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { Btn, Card, Empty, Field, Grid, H, List, Page, Pill, Row, Seg, Stat, T } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { STATUS_TONE } from '../../lib/consts';
import { useLoad } from '../../lib/useLoad';
import { api } from '../../lib/api';
import { ask } from '../../lib/confirm';
import { useFlash } from '../../lib/flash';
import { AuthImage } from '../../components/AuthImage';
import { C, dshort, inr, monthName } from '../../lib/theme';

const shift = (p: string, n: number) => { const [y, m] = p.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };

function Claim({ c, done }: { c: any; done: () => void }) {
  const flash = useFlash();
  const [why, setWhy] = useState(''); const [no, setNo] = useState(false); const [busy, setBusy] = useState(false); const [proof, setProof] = useState(false);
  const decide = async (body: any) => {
    if (!body.decision && !(await ask('Money received?', `${inr(c.amount)} from ${c.tenant} is recorded as paid, with a receipt.`, 'Yes, received'))) return;
    setBusy(true);
    try { const r = await api<any>(`/pg/claims/${c.id}`, { body }); flash(r.message); done(); } catch (e: any) { flash(e.message, false); } finally { setBusy(false); }
  };
  return (
    <View style={{ gap: 8, paddingVertical: 8, borderTopWidth: 1, borderTopColor: C.line }}>
      <T b>{c.tenant} · {inr(c.amount)}</T>
      <T mute>{[({ upi: 'UPI', cash: 'Cash', bank: 'Bank transfer' } as Record<string, string>)[c.method] || c.method, c.reference, c.invoice, dshort(c.at)].filter(Boolean).join(' · ')}</T>
      {c.has_proof ? (proof ? <AuthImage path={`/pg/claims/${c.id}/proof`} /> : <Btn small kind="ghost" icon="image-outline" title="See the screenshot" onPress={() => setProof(true)} />) : null}
      {no ? <><Field label="Why not received" value={why} onChangeText={setWhy} placeholder="e.g. No UPI credit with this UTR" /><Btn small kind="red" title="Mark not received" busy={busy} onPress={() => decide({ decision: 'reject', note: why })} /></>
        : <View style={{ flexDirection: 'row', gap: 8 }}><Btn style={{ flex: 1 }} small kind="ok" icon="checkmark" title="Received" busy={busy} onPress={() => decide({})} /><Btn style={{ flex: 1 }} small kind="ghost" title="Not received" onPress={() => setNo(true)} /></View>}
    </View>
  );
}

export default function Rent() {
  const { pg } = useAuth();
  const [status, setStatus] = useState('unpaid');
  const [period, setPeriod] = useState<string | undefined>(undefined);
  const [q, setQ] = useState(''); const [search, setSearch] = useState('');
  const r = useLoad<any>('/pg/rent', { pg: pg || undefined, status: status === 'month' ? undefined : status, period, q: search || undefined });
  return (
    <>
      <Stack.Screen options={{ title: 'Rent' }} />
      <Page q={r}>{d => (
        <>
          <Grid>
            <Stat label="Unpaid now" value={inr(d.sum.unpaid)} t={d.sum.unpaid ? 'bad' : 'ok'} />
            <Stat label={`Collected · ${monthName(d.period)}`} value={inr(d.sum.collected)} t="ok" />
          </Grid>
          <Seg value={status} onChange={setStatus} items={[{ key: 'unpaid', label: 'Unpaid' }, { key: 'overdue', label: 'Overdue', count: d.sum.overdue_n }, { key: 'month', label: 'By month' }]} />
          {status === 'month' ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Btn small kind="ghost" icon="chevron-back" title="" onPress={() => setPeriod(shift(d.period, -1))} />
              <T b>{monthName(d.period)} · billed {inr(d.sum.billed)}</T>
              <Btn small kind="ghost" icon="chevron-forward" title="" onPress={() => setPeriod(shift(d.period, 1))} />
            </View>
          ) : null}
          {d.missing && status === 'month' ? <T mute>{d.missing} resident{d.missing === 1 ? '' : 's'} without a bill for this month.</T> : null}
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
            <View style={{ flex: 1 }}><Field label="Search" value={q} onChangeText={setQ} placeholder="Resident's name or mobile" returnKeyType="search" onSubmitEditing={() => setSearch(q.trim())} /></View>
            <Btn title="Find" kind="navy" onPress={() => setSearch(q.trim())} />
          </View>
          {d.claims.length ? <Card style={{ gap: 6 }}><H sub="Check your bank or UPI app for the money first">Residents say they paid</H>
            {d.claims.map((c: any) => <Claim key={c.id} c={c} done={r.reload} />)}</Card> : null}
          {d.items.length ? (
            <Card style={{ paddingVertical: 4 }}>
              <List items={d.items} keyOf={(i: any) => i.id} render={(i: any) => (
                <Row onPress={() => router.push(`/pg/invoice/${i.id}` as any)} testID={`inv-${i.id}`} title={i.tenant || 'Resident'}
                  sub={`${monthName(i.period)}${i.room ? ' · room ' + i.room : ''} · due ${dshort(i.due_date)}`}
                  right={<View style={{ alignItems: 'flex-end', gap: 3 }}><Text style={{ fontWeight: '800', color: C.ink }}>{inr(['paid', 'void'].includes(i.status) ? i.total : i.balance)}</Text><Pill text={i.status_label} t={STATUS_TONE[i.status]} /></View>} />
              )} />
            </Card>
          ) : <Empty icon="wallet-outline" title={status === 'month' ? 'No bills for this month' : 'Nothing unpaid'} text={status === 'month' ? undefined : 'Every bill is paid. 🎉'} />}
          {d.recent.length ? <Card><H>Latest payments</H><List items={d.recent.slice(0, 8)} keyOf={(p: any) => p.id} render={(p: any) => <Row title={`${p.tenant} · ${inr(p.amount)}`} sub={`${p.kind_label} · ${p.method_label} · ${dshort(p.paid_on)}`} />} /></Card> : null}
        </>
      )}</Page>
    </>
  );
}
