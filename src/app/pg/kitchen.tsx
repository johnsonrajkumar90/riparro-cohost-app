import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Btn, Card, Chips, Empty, Grid, H, Notice, Page, T } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { MEALS } from '../../lib/consts';
import { useLoad } from '../../lib/useLoad';
import { C, dlong, ymd } from '../../lib/theme';

export default function Kitchen() {
  const { me, pg, setPg } = useAuth();
  const pgId = pg || (me?.pgs.length === 1 ? me.pgs[0].id : 0);
  const [meal, setMeal] = useState<string | undefined>(undefined);
  const [day, setDay] = useState(0);
  const date = (() => { const d = new Date(); d.setDate(d.getDate() + day); return ymd(d); })();
  const q = useLoad<any>(pgId ? '/pg/kitchen' : null, { pg: pgId, meal, date });
  if (!pgId) return (
    <>
      <Stack.Screen options={{ title: 'Kitchen' }} />
      <View style={{ padding: 16, gap: 12 }}><Notice text="Choose a PG." /><Chips items={(me?.pgs || []).map(p => ({ key: String(p.id), label: p.title }))} value="" onChange={k => setPg(Number(k))} /></View>
    </>
  );
  return (
    <>
      <Stack.Screen options={{ title: 'Kitchen' }} />
      <Page q={q}>{d => (
        <>
          <T mute>{d.title} · {dlong(d.date)}</T>
          <Chips items={[{ key: '0', label: 'Today' }, { key: '1', label: 'Tomorrow' }]} value={String(day)} onChange={k => setDay(Number(k))} />
          <Chips items={Object.entries(MEALS).map(([k, [n, ic]]) => ({ key: k, label: `${ic} ${n}` }))} value={d.meal} onChange={setMeal} />
          <View style={{ backgroundColor: C.navy8, borderRadius: 18, padding: 20 }}>
            <Text style={{ color: '#c8cdea', fontWeight: '700' }}>{MEALS[d.meal]?.[1]} Cook for</Text>
            <Text style={{ color: '#fff', fontSize: 60, fontWeight: '800', letterSpacing: -2 }} testID="cook-for">{d.count.total}</Text>
          </View>
          <Grid>
            {[['on a food plan', d.count.on_plan + d.count.skips], ['skipped / on leave', -d.count.skips], ['meals booked', d.count.booked], ['guest plates', d.count.guests]].map(([l, v]) => (
              <Card key={l as string} style={{ flex: 1, minWidth: 140 }}><Text style={{ fontSize: 26, fontWeight: '800', color: C.ink }}>{(v as number) > 0 && l !== 'on a food plan' ? '+' : ''}{v as number}</Text><T mute>{l as string}</T></Card>
            ))}
          </Grid>
          <Card><H>On the menu</H>{d.dishes.length ? d.dishes.map((x: any) => <Text key={x.id} style={{ fontSize: 16, paddingVertical: 6, color: C.ink }}>{x.name}</Text>) : <T mute>Nothing planned for this meal.</T>}</Card>
          <Card><H>Extras to make</H>{Object.keys(d.count.extras || {}).length ? Object.entries(d.count.extras).map(([n, qty]) => <Text key={n} style={{ fontSize: 16, paddingVertical: 6, color: C.ink }}><Text style={{ fontWeight: '800' }}>{qty as number} ×</Text> {n}</Text>) : <T mute>No extras ordered.</T>}</Card>
          {d.count.notes?.length ? <Card><H>Notes</H>{d.count.notes.map((n: any, i: number) => <T key={i}>{n.ref} · {n.name}: {n.note}</T>)}</Card> : null}
          {!d.dishes.length && !d.count.total ? <Empty icon="restaurant-outline" title="Nothing to cook" /> : null}
          <Btn kind="ghost" small icon="refresh" title="Refresh" onPress={q.reload} />
        </>
      )}</Page>
    </>
  );
}
