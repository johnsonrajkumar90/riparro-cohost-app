import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Btn, Card, Chips, Empty, Grid, H, List, Page, Pill, Row, Stat, T } from '../components/ui';
import { useLoad } from '../lib/useLoad';
import { C, dshort, inr } from '../lib/theme';

const PERIODS = [{ key: 'all', label: 'All time' }, { key: 'this_month', label: 'This month' }, { key: 'last_month', label: 'Last month' }, { key: 'last_30', label: 'Last 30 days' }, { key: 'this_year', label: 'This year' }];
const ST: Record<string, [string, string]> = { upcoming: ['Not checked out', 'muted'], earned: ['Earned', 'warn'], paid: ['Paid', 'ok'], cancelled: ['Cancelled', 'muted'], needs_amount: ['Needs amount', 'bad'] };

export default function Finance() {
  const [period, setPeriod] = useState('all');
  const [page, setPage] = useState(1);
  const q = useLoad<any>('/finance', { period, page });
  return (
    <>
      <Stack.Screen options={{ title: 'Finance & reports' }} />
      <Page q={q}>{d => {
        const max = Math.max(1, ...d.chart.map((c: any) => c.value));
        return (
          <>
            <Chips items={PERIODS} value={d.period} onChange={k => { setPeriod(k); setPage(1); }} />
            <Grid>
              <Stat label="Bookings value" value={inr(d.totals.value)} />
              <Stat label="Your commission" value={inr(d.totals.commission)} t="ok" />
              <Stat label="Earned, not paid" value={inr(d.balance)} t={d.balance ? 'warn' : undefined} />
              <Stat label="Bookings" value={d.totals.bookings} />
            </Grid>
            {d.rates ? <T mute>Your rates: OTA {d.rates.ota}% · management {d.rates.management}% of the stay amount, after the guest checks out.</T> : null}
            <Card>
              <H sub="By check-out month">Commission, last 6 months</H>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 120, marginTop: 12 }}>
                {d.chart.map((c: any) => (
                  <View key={c.label} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                    <Text style={{ fontSize: 10.5, color: C.mute }}>{c.value ? inr(c.value) : ''}</Text>
                    <View style={{ width: '70%', height: Math.max(3, (c.value / max) * 80), backgroundColor: c.value ? C.red : C.line, borderRadius: 6 }} />
                    <Text style={{ fontSize: 12, color: C.ink2, fontWeight: '600' }}>{c.label}</Text>
                  </View>
                ))}
              </View>
            </Card>
            {d.items.length ? (
              <Card style={{ paddingVertical: 4 }}>
                <List items={d.items} keyOf={(c: any) => c.id} render={(c: any) => (
                  <Row title={c.guest_name || c.ref} sub={<View style={{ gap: 4 }}><Text style={{ color: C.mute, fontSize: 13 }} numberOfLines={1}>{c.property_title} · {dshort(c.check_in)} → {dshort(c.check_out)}</Text>
                    <View style={{ flexDirection: 'row', gap: 6 }}><Pill text={c.own_stay ? 'Your own stay' : (ST[c.status] || [c.status])[0]} t={c.own_stay ? 'muted' : (ST[c.status] || [, 'muted'])[1]} /><Pill text={c.type === 'ota' ? 'OTA' : 'Management'} t="ind" /></View></View>}
                    right={<View style={{ alignItems: 'flex-end' }}><Text style={{ fontWeight: '800', color: C.ink }}>{c.status === 'upcoming' ? '—' : inr(c.commission)}</Text><Text style={{ color: C.mute, fontSize: 12 }}>{inr(c.base)}</Text></View>} />
                )} />
              </Card>
            ) : <Empty icon="stats-chart-outline" title="No bookings in this period" />}
            {d.last > 1 ? <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center', alignItems: 'center' }}>
              <Btn small kind="ghost" title="Previous" disabled={d.page <= 1} onPress={() => setPage(d.page - 1)} /><T mute>Page {d.page} of {d.last}</T>
              <Btn small kind="ghost" title="Next" disabled={d.page >= d.last} onPress={() => setPage(d.page + 1)} /></View> : null}
            {d.payouts.length ? <Card><H>Payouts</H><List items={d.payouts} keyOf={(p: any) => p.id} render={(p: any) => <Row title={inr(p.amount)} sub={`${dshort(p.paid_on)}${p.method ? ' · ' + p.method : ''}${p.cohost ? ' · ' + p.cohost : ''}`} />} /></Card> : null}
          </>
        );
      }}</Page>
    </>
  );
}
