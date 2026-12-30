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
        const max = Math.max(1, ...d.chart.map((c: any) => Math.max(c.income ?? 0, c.value, c.theirs ?? 0)));
        const hasTheirs = d.chart.some((c: any) => c.theirs > 0);
        return (
          <>
            <Chips items={PERIODS} value={d.period} onChange={k => { setPeriod(k); setPage(1); }} />
            <Grid>
              <Stat label="Bookings value" value={inr(d.totals.value)} />
              {d.totals.theirs > 0 && !d.totals.commission
                ? <Stat label="Co-host commission on your stays" value={inr(d.totals.theirs)} t="warn" />
                : <Stat label="Your commission" value={inr(d.totals.commission)} t="ok" />}
              <Stat label="Earned, not paid" value={inr(d.balance)} t={d.balance ? 'warn' : undefined} />
              <Stat label="Bookings" value={d.totals.bookings} />
            </Grid>
            {d.totals.theirs > 0 && d.totals.commission ? <T mute>+ {inr(d.totals.theirs)} co-host commission on your own stays (on your host bills).</T> : null}
            {d.rates ? <T mute>Your rates: OTA {d.rates.ota}% · management {d.rates.management}% of the stay amount, after the guest checks out.</T> : null}
            <Card>
              <H sub="By check-out month · stay amount, TripArro fees left out">Income & commission, last 6 months</H>
              <View style={{ flexDirection: 'row', gap: 14, marginTop: 6 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: C.navy6 }} /><T mute>Income</T></View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: C.red }} /><T mute>Commission</T></View>
                {hasTheirs ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: '#f0a500' }} /><T mute>Co-host, my stays</T></View> : null}
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 120, marginTop: 10 }}>
                {d.chart.map((c: any) => (
                  <View key={c.label} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 90 }}>
                      <View style={{ width: 11, height: c.income ? Math.max(3, (c.income / max) * 90) : 2, backgroundColor: c.income ? C.navy6 : C.line, borderRadius: 4 }} />
                      <View style={{ width: 11, height: c.value ? Math.max(3, (c.value / max) * 90) : 2, backgroundColor: c.value ? C.red : C.line, borderRadius: 4 }} />
                      {c.theirs ? <View style={{ width: 11, height: Math.max(3, (c.theirs / max) * 90), backgroundColor: '#f0a500', borderRadius: 4 }} /> : null}
                    </View>
                    <Text style={{ fontSize: 12, color: C.ink2, fontWeight: '600' }}>{c.label}</Text>
                  </View>
                ))}
              </View>
              <View style={{ marginTop: 10 }}>
                {[...d.chart].reverse().map((c: any) => (
                  <View key={'r' + c.label} style={{ flexDirection: 'row', paddingVertical: 6, borderTopWidth: 1, borderTopColor: C.line }}>
                    <Text style={{ flex: 1, color: c.bookings ? C.ink : C.mute, fontWeight: '600' }}>{c.label} {c.year ?? ''}</Text>
                    <Text style={{ width: 96, textAlign: 'right', color: c.bookings ? C.ink : C.mute }}>{inr(c.income ?? 0)}</Text>
                    <Text style={{ width: 90, textAlign: 'right', color: c.value ? C.red : C.mute, fontWeight: '700' }}>{inr(c.value)}</Text>
                    {hasTheirs ? <Text style={{ width: 80, textAlign: 'right', color: c.theirs ? '#a86f00' : C.mute }}>{inr(c.theirs ?? 0)}</Text> : null}
                  </View>
                ))}
              </View>
            </Card>
            {d.items.length ? (
              <Card style={{ paddingVertical: 4 }}>
                <List items={d.items} keyOf={(c: any) => c.id} render={(c: any) => (
                  <Row title={c.guest_name || c.ref} sub={<View style={{ gap: 4 }}><Text style={{ color: C.mute, fontSize: 13 }} numberOfLines={1}>{c.property_title} · {dshort(c.check_in)} → {dshort(c.check_out)}</Text>
                    <View style={{ flexDirection: 'row', gap: 6 }}><Pill text={c.own_stay ? 'Your own stay' : (ST[c.status] || [c.status])[0]} t={c.own_stay ? 'muted' : (ST[c.status] || [, 'muted'])[1]} />{c.mine === false ? <Pill text={`Co-host ${c.cohost ?? ''}`} t="muted" /> : null}<Pill text={c.type === 'ota' ? 'OTA' : 'Management'} t="ind" /></View></View>}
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
