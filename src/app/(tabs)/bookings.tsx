import React, { useState } from 'react';
import { View } from 'react-native';
import { BookingRow, Booking } from '../../components/rows';
import { Btn, Card, Empty, Field, List, Page, Seg, T } from '../../components/ui';
import { useLoad } from '../../lib/useLoad';
import { inr } from '../../lib/theme';

export default function Bookings() {
  const [tab, setTab] = useState<string>('');
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const r = useLoad<any>('/bookings', { tab: tab || undefined, q: search || undefined, page });
  return (
    <Page q={r}>{d => (
      <>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
          <View style={{ flex: 1 }}><Field label="Search" value={q} onChangeText={setQ} placeholder="Guest, phone or booking ref" returnKeyType="search" onSubmitEditing={() => { setSearch(q.trim()); setPage(1); }} /></View>
          <Btn title="Find" kind="navy" onPress={() => { setSearch(q.trim()); setPage(1); }} />
        </View>
        <Seg scroll value={d.tab} onChange={k => { setTab(k); setPage(1); }} items={Object.entries(d.tabs as Record<string, string>).map(([k, l]) => ({ key: k, label: l, count: d.counts[k] }))} />
        <T mute>{d.total} booking{d.total === 1 ? '' : 's'} · {d.sum.nights} nights · {inr(d.sum.value)}</T>
        {d.items.length ? <Card style={{ paddingVertical: 4 }}><List items={d.items as Booking[]} keyOf={b => b.source + b.id} render={b => <BookingRow b={b} note={d.finance[`${b.source}:${b.id}`]?.status === 'earned' ? 'In Finance' : undefined} />} /></Card>
          : <Empty icon="calendar-outline" title="No bookings here" text={search ? 'Nothing matches your search.' : 'Bookings on your stays and resorts show here.'} />}
        {d.last > 1 ? (
          <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center', alignItems: 'center' }}>
            <Btn small kind="ghost" title="Previous" disabled={d.page <= 1} onPress={() => setPage(d.page - 1)} />
            <T mute>Page {d.page} of {d.last}</T>
            <Btn small kind="ghost" title="Next" disabled={d.page >= d.last} onPress={() => setPage(d.page + 1)} />
          </View>
        ) : null}
      </>
    )}</Page>
  );
}
