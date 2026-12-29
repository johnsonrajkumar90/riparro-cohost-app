import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Btn, Card, Empty, Field, Grid, List, Page, Pill, Row, Seg, Stat } from '../../components/ui';
import { useLoad } from '../../lib/useLoad';
import { C, dtime } from '../../lib/theme';
import { STAGE_TONE } from '../../lib/consts';

export default function Enquiries() {
  const [stage, setStage] = useState('open');
  const [q, setQ] = useState(''); const [search, setSearch] = useState('');
  const r = useLoad<any>('/enquiries', { stage, q: search || undefined });
  return (
    <Page q={r}>{d => (
      <>
        <Btn title="New enquiry" icon="add" onPress={() => router.push('/enquiry/new' as any)} testID="new-enquiry" />
        <Grid><Stat label="This month" value={d.stats.total} /><Stat label="Booked" value={d.stats.booked} t="ok" /><Stat label="Follow up today" value={d.due} t={d.due ? 'warn' : undefined} /></Grid>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
          <View style={{ flex: 1 }}><Field label="Search" value={q} onChangeText={setQ} placeholder="Name, mobile, stay" returnKeyType="search" onSubmitEditing={() => setSearch(q.trim())} /></View>
          <Btn title="Find" kind="navy" onPress={() => setSearch(q.trim())} />
        </View>
        <Seg scroll value={stage} onChange={setStage} items={[{ key: 'open', label: 'Open' }, { key: 'due', label: 'Due', count: d.due }, ...Object.entries(d.stages as Record<string, string>).map(([k, l]) => ({ key: k, label: l, count: d.counts[k] }))]} />
        {d.items.length ? (
          <Card style={{ paddingVertical: 4 }}>
            <List items={d.items} keyOf={(e: any) => e.id} render={(e: any) => (
              <Row onPress={() => router.push(`/enquiry/${e.id}` as any)} testID={`enq-${e.id}`} title={e.label}
                sub={<View style={{ gap: 4 }}>
                  <Text style={{ color: C.mute, fontSize: 13 }} numberOfLines={1}>{[e.phone, e.property_title, e.reason].filter(Boolean).join(' · ')}</Text>
                  <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}><Pill text={d.stages[e.stage]} t={STAGE_TONE[e.stage]} />{e.next_follow_up ? <Pill text={`Follow up ${dtime(e.next_follow_up)}`} t={e.due ? 'bad' : 'muted'} /> : null}{e.cohost ? <Pill text={e.cohost} /> : null}</View>
                </View>} />
            )} />
          </Card>
        ) : <Empty icon="call-outline" title="No enquiries here" text="Calls and messages about your stays, followed up until booked." />}
      </>
    )}</Page>
  );
}
