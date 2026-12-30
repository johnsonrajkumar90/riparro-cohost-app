import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Btn, Card, Empty, Field, Grid, List, Page, Pill, Seg, Stat } from './ui';
import { BulkBar, Tick } from './BulkBar';
import { useBulk } from './useBulk';
import { useLoad } from '../lib/useLoad';
import { C, P, dtime } from '../lib/theme';
import { STAGE_TONE } from '../lib/consts';

/** Stay enquiries: stage tabs, search, and bulk select (long-press or "Select") to mark contacted or move several at once. */
export function StaysEnquiries({ top }: { top?: React.ReactNode }) {
  const [stage, setStage] = useState('open');
  const [q, setQ] = useState(''); const [search, setSearch] = useState('');
  const r = useLoad<any>('/enquiries', { stage, q: search || undefined });
  const b = useBulk('/enquiries/bulk', r.reload, () => (stage === 'contacted' ? r.reload() : setStage('contacted')));
  const [selecting, setSelecting] = useState(false);
  const picking = selecting || b.on;
  return (
    <View style={{ flex: 1 }}>
      <Page q={r} top={top}>{d => (
        <>
          <Btn title="New enquiry" icon="add" onPress={() => router.push('/enquiry/new' as any)} testID="new-enquiry" />
          <Grid><Stat label="This month" value={d.stats.total} hue="blue" icon="call" /><Stat label="Booked" value={d.stats.booked} hue="green" icon="checkmark-circle" /><Stat label="Follow up today" value={d.due} hue={d.due ? 'orange' : 'navy'} icon="alarm" /></Grid>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
            <View style={{ flex: 1 }}><Field label="Search" value={q} onChangeText={setQ} placeholder="Name, mobile, stay" returnKeyType="search" onSubmitEditing={() => setSearch(q.trim())} /></View>
            <Btn title="Find" kind="navy" onPress={() => setSearch(q.trim())} />
          </View>
          <Seg scroll value={stage} onChange={k => { setStage(k); b.setSel([]); }} items={[{ key: 'open', label: 'To call', count: d.counts.new ?? 0 }, { key: 'contacted', label: 'Contacted', count: d.counts.contacted ?? 0 }, { key: 'active', label: 'In progress', count: ['interested','follow_up'].reduce((n, k) => n + (d.counts[k] ?? 0), 0) }, { key: 'due', label: 'Due', count: d.due }, ...Object.entries(d.stages as Record<string, string>).map(([k, l]) => ({ key: k, label: l, count: d.counts[k] }))]} />
          {d.items.length ? (
            <Card style={{ paddingVertical: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
                <Text style={{ flex: 1, color: C.mute, fontSize: 12.5 }}>{picking ? 'Tap to select · then mark contacted or move' : 'Long-press, or tap Select, to change several'}</Text>
                <Pressable onPress={() => { if (picking) { setSelecting(false); b.setSel([]); } else setSelecting(true); }} testID="selectmode">
                  <Text style={{ color: P.violet.fg, fontWeight: '800' }}>{picking ? 'Done' : 'Select'}</Text>
                </Pressable>
              </View>
              <List items={d.items} keyOf={(e: any) => e.id} render={(e: any) => {
                const on = b.sel.includes(e.id);
                return (
                  <Pressable onPress={() => (picking ? b.toggle(e.id) : router.push(`/enquiry/${e.id}` as any))} onLongPress={() => { setSelecting(true); b.toggle(e.id); }}
                    testID={`enq-${e.id}`} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, backgroundColor: on ? P.violet.bg : 'transparent', marginHorizontal: -16, paddingHorizontal: 16, opacity: pressed ? 0.8 : 1 })}>
                    {picking ? <Tick on={on} /> : null}
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={{ fontWeight: '700', color: C.ink, fontSize: 15 }} numberOfLines={1}>{e.label}</Text>
                      <Text style={{ color: C.mute, fontSize: 13 }} numberOfLines={1}>{[e.phone, e.property_title, e.reason].filter(Boolean).join(' · ')}</Text>
                      <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}><Pill text={d.stages[e.stage]} t={STAGE_TONE[e.stage]} />{e.next_follow_up ? <Pill text={`Follow up ${dtime(e.next_follow_up)}`} t={e.due ? 'bad' : 'muted'} /> : null}{e.cohost ? <Pill text={e.cohost} /> : null}</View>
                    </View>
                  </Pressable>
                );
              }} />
            </Card>
          ) : <Empty icon="call-outline" title="No enquiries here" text="Calls and messages about your stays, followed up until booked." />}
          {b.on ? <View style={{ height: 130 }} /> : null}
        </>
      )}</Page>
      {r.data ? <BulkBar n={b.sel.length} busy={b.busy} lost={r.data.lost_reasons || []}
        stages={Object.entries(r.data.stages as Record<string, string>).map(([k, l]) => ({ key: k, label: l }))}
        onContacted={b.contacted} onMove={(s, why) => b.move(s, r.data.stages[s], why)} onClear={() => { b.setSel([]); setSelecting(false); }}
        onAll={b.sel.length < r.data.items.length ? () => b.setSel(r.data.items.map((e: any) => e.id)) : undefined} /> : null}
    </View>
  );
}
