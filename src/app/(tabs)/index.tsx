import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { BookingRow, Booking } from '../../components/rows';
import { PgHome } from '../../components/PgHome';
import { Card, Dot, Empty, Grid, H, Hero, List, Notice, Page, Row, Seg, Stat } from '../../components/ui';
import { Text as RNText } from 'react-native';
import { useAuth } from '../../lib/auth';
import { useLoad } from '../../lib/useLoad';
import { inr } from '../../lib/theme';

type Desk = { connected: boolean; error: string | null; tab: string; counts: Record<string, number>; lists: any; ota_missing: number;
  money: { month_commission: number; earned: number; paid: number; unpaid_count: number }; properties: { stays: number; resorts: number; channels: number; channel_errors: number } };

function StaysDesk() {
  const { me } = useAuth();
  const q = useLoad<Desk>('/desk');
  const [tab, setTab] = useState<string | null>(null);
  return (
    <Page q={q}>{d => {
      const t = tab || d.tab;
      const section = (title: string, list: Booking[], note?: string) => list.length ? (
        <Card key={title}><H sub={`${list.length} booking${list.length === 1 ? '' : 's'}`}>{title}</H><List items={list} keyOf={b => b.source + b.id} render={b => <BookingRow b={b} note={note} />} /></Card>
      ) : null;
      const L = d.lists;
      const body = t === 'today' ? [section('Arriving today', L.today.arriving), section('Leaving today', L.today.leaving), section('Not checked in yet', L.today.late, 'Late')]
        : t === 'tomorrow' ? [section('Arriving tomorrow', L.tomorrow.arriving), section('Leaving tomorrow', L.tomorrow.leaving)]
        : t === 'staying' ? [section('Staying now', L.staying)] : [section('Coming up', L.upcoming)];
      return (
        <>
          <Hero title={`Hello, ${me?.user.name.split(' ')[0]} 👋`} sub="Front desk for your stays and resorts">
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
              {[['Today', d.counts.today, 'today'], ['Staying', d.counts.staying, 'staying'], ['Tomorrow', d.counts.tomorrow, 'tomorrow'], ['Upcoming', d.counts.upcoming, 'upcoming']].map(([l, n, k]) => (
                <RNText key={k as string} onPress={() => setTab(k as string)} style={{ backgroundColor: 'rgba(255,255,255,.16)', color: '#fff', borderRadius: 12, paddingHorizontal: 11, paddingVertical: 7, fontWeight: '700', fontSize: 13, overflow: 'hidden' }}>
                  <RNText style={{ fontSize: 17, fontWeight: '800' }}>{n || 0}</RNText>  {l}
                </RNText>
              ))}
            </View>
          </Hero>
          {!d.connected ? <Notice t="bad" text="Co host can't reach TripArro right now. Pull down to try again." /> : null}
          {d.error ? <Notice t="bad" text={d.error} /> : null}
          <Seg scroll value={t as any} onChange={setTab} items={[{ key: 'today', label: 'Today', count: d.counts.today }, { key: 'staying', label: 'Staying now', count: d.counts.staying }, { key: 'tomorrow', label: 'Tomorrow', count: d.counts.tomorrow }, { key: 'upcoming', label: 'Upcoming', count: d.counts.upcoming }]} />
          {body.some(Boolean) ? body : <Empty icon="sunny-outline" title={t === 'today' ? 'No arrivals or departures today' : 'Nothing here'} text="New bookings on your stays show up here." />}
          {d.ota_missing ? <Notice t="warn" text={`${d.ota_missing} OTA booking${d.ota_missing === 1 ? '' : 's'} need the guest's name or amount.`} /> : null}
          <Grid>
            <Stat label="Commission this month" value={inr(d.money.month_commission)} hue="green" icon="trending-up" />
            <Stat label="Earned, not paid" value={inr(d.money.earned)} hue="amber" icon="hourglass" />
          </Grid>
          <Card style={{ paddingVertical: 4 }}>
            <Row left={<Dot icon="calendar" hue="violet" />} title="Month calendar" sub="Every booking on a full month view" onPress={() => router.push('/calendar' as any)} />
            <Row left={<Dot icon="stats-chart" hue="green" />} title="Finance & reports" sub={`${d.properties.stays} stays · ${d.properties.resorts} resorts${d.properties.channel_errors ? ` · ${d.properties.channel_errors} calendar sync errors` : ''}`} onPress={() => router.push('/finance' as any)} />
          </Card>
        </>
      );
    }}</Page>
  );
}

export default function Today() {
  const { me } = useAuth();
  if (!me) return null;
  return me.features.stays ? <StaysDesk /> : <PgHome />;
}
