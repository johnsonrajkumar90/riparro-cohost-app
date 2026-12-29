import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { Btn, Card, Empty, Field, List, Page, Pill, Row, Seg } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { STATUS_TONE } from '../../lib/consts';
import { useLoad } from '../../lib/useLoad';
import { C, inr } from '../../lib/theme';

export default function Residents() {
  const { pg } = useAuth();
  const [status, setStatus] = useState('current');
  const [q, setQ] = useState(''); const [search, setSearch] = useState('');
  const r = useLoad<any>('/pg/residents', { pg: pg || undefined, status, q: search || undefined });
  return (
    <>
      <Stack.Screen options={{ title: 'Residents' }} />
      <Page q={r}>{d => (
        <>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
            <View style={{ flex: 1 }}><Field label="Search" value={q} onChangeText={setQ} placeholder="Name, mobile or college" returnKeyType="search" onSubmitEditing={() => setSearch(q.trim())} /></View>
            <Btn title="Find" kind="navy" onPress={() => setSearch(q.trim())} />
          </View>
          <Seg value={status} onChange={setStatus} items={[{ key: 'current', label: 'Staying' }, { key: 'notice', label: 'On notice' }, { key: 'left', label: 'Left' }, { key: 'all', label: 'All' }]} />
          {d.items.length ? (
            <Card style={{ paddingVertical: 4 }}>
              <List items={d.items} keyOf={(t: any) => t.id} render={(t: any) => (
                <Row onPress={() => router.push(`/pg/resident/${t.id}` as any)} testID={`res-${t.id}`}
                  left={<View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.navy50, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontWeight: '800', color: C.navy7 }}>{t.name.slice(0, 1).toUpperCase()}</Text></View>}
                  title={t.name}
                  sub={<View style={{ gap: 4 }}><Text style={{ color: C.mute, fontSize: 13 }}>{t.room ? `Room ${t.room} · bed ${t.bed}` : 'No bed'} · {inr(t.rent)}/month</Text>
                    <View style={{ flexDirection: 'row', gap: 6 }}><Pill text={t.status_label} t={STATUS_TONE[t.status]} />{t.dues > 0 ? <Pill text={`Due ${inr(t.dues)}`} t="bad" /> : null}</View></View>} />
              )} />
            </Card>
          ) : <Empty icon="people-outline" title="No residents here" text={search ? 'Nothing matches your search.' : undefined} />}
        </>
      )}</Page>
    </>
  );
}
