import React, { useState } from 'react';
import { Linking, Platform, Pressable, Text, View } from 'react-native';
import { Card, Empty, Field, Grid, Icon, List, Page, Pill, Seg, Stat, Btn } from './ui';
import { BulkBar, Tick } from './BulkBar';
import { useBulk } from './useBulk';
import { useLoad } from '../lib/useLoad';
import { useAuth } from '../lib/auth';
import { C, P, dtime } from '../lib/theme';

const TONE: Record<string, string> = { new: 'info', contacted: 'ind', interested: 'ind', visit_scheduled: 'yel', visited: 'yel', follow_up: 'warn', booked: 'ok', converted: 'ok', lost: 'muted' };

/** PG enquiries (calls, walk-ins, TripArro visit requests) with bulk select: mark contacted or move several at once. */
export function PgEnquiries({ top }: { top?: React.ReactNode }) {
  const { pg } = useAuth();
  const [stage, setStage] = useState('open');
  const [q, setQ] = useState(''); const [search, setSearch] = useState('');
  const r = useLoad<any>('/pg/enquiries', { stage, q: search || undefined, pg: pg || undefined });
  const b = useBulk('/pg/do/enquiry-bulk', r.reload, () => (stage === 'contacted' ? r.reload() : setStage('contacted')));
  const [selecting, setSelecting] = useState(false);
  const picking = selecting || b.on;
  return (
    <View style={{ flex: 1 }}>
      <Page q={r} top={top}>{d => (
        <>
          <Grid><Stat label="This month" value={d.stats.total} hue="teal" icon="people" /><Stat label="Converted" value={d.stats.converted} hue="green" icon="checkmark-circle" /><Stat label="Follow up today" value={d.due} hue={d.due ? 'orange' : 'navy'} icon="alarm" /></Grid>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
            <View style={{ flex: 1 }}><Field label="Search" value={q} onChangeText={setQ} placeholder="Name, mobile, college" returnKeyType="search" onSubmitEditing={() => setSearch(q.trim())} /></View>
            <Btn title="Find" kind="navy" onPress={() => setSearch(q.trim())} />
          </View>
          <Seg scroll value={stage} onChange={k => { setStage(k); b.setSel([]); }} items={[{ key: 'open', label: 'To call', count: d.counts.new ?? 0 }, { key: 'contacted', label: 'Contacted', count: d.counts.contacted ?? 0 }, { key: 'active', label: 'In progress', count: ['interested','visit_scheduled','visited','follow_up','booked'].reduce((n, k) => n + (d.counts[k] ?? 0), 0) }, { key: 'due', label: 'Due', count: d.due }, ...Object.entries(d.stages as Record<string, string>).map(([k, l]) => ({ key: k, label: l, count: d.counts[k] }))]} />
          {d.items.length ? (
            <Card style={{ paddingVertical: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
                <Text style={{ flex: 1, color: C.mute, fontSize: 12.5 }}>{picking ? 'Tap to select · then mark contacted or move' : 'Long-press, or tap Select, to change several'}</Text>
                <Pressable onPress={() => { if (picking) { setSelecting(false); b.setSel([]); } else setSelecting(true); }} testID="selectmode"><Text style={{ color: P.violet.fg, fontWeight: '800' }}>{picking ? 'Done' : 'Select'}</Text></Pressable>
              </View>
              <List items={d.items} keyOf={(e: any) => e.id} render={(e: any) => {
                const on = b.sel.includes(e.id);
                return (
                  <Pressable onPress={() => { if (!picking) setSelecting(true); b.toggle(e.id); }} onLongPress={() => { setSelecting(true); b.toggle(e.id); }} testID={`penq-${e.id}`}
                    style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, backgroundColor: on ? P.violet.bg : 'transparent', marginHorizontal: -16, paddingHorizontal: 16, opacity: pressed ? 0.8 : 1 })}>
                    {picking ? <Tick on={on} /> : <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: P.teal.bg, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: P.teal.fg, fontWeight: '800' }}>{(e.name || '?').slice(0, 1)}</Text></View>}
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={{ fontWeight: '700', color: C.ink, fontSize: 15 }} numberOfLines={1}>{e.name}</Text>
                      <Text style={{ color: C.mute, fontSize: 13 }} numberOfLines={1}>{[e.source, e.reason, e.sharing, e.college, e.pg].filter(Boolean).join(' · ')}</Text>
                      <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}><Pill text={d.stages[e.stage]} t={TONE[e.stage]} />{e.next_follow_up ? <Pill text={`Follow up ${dtime(e.next_follow_up)}`} t={e.due ? 'bad' : 'muted'} /> : null}{e.assignee ? <Pill text={e.assignee} /> : null}</View>
                    </View>
                    {!picking && e.phone && Platform.OS !== 'web' && /\d{6}/.test(e.phone) ? <Pressable hitSlop={8} onPress={() => Linking.openURL('tel:' + e.phone)}><Icon name="call" size={20} color={P.green.fg} /></Pressable> : null}
                  </Pressable>
                );
              }} />
            </Card>
          ) : <Empty icon="people-outline" title="No enquiries here" text="TripArro visit requests appear here by themselves; calls and walk-ins added on the website too." />}
          {b.on ? <View style={{ height: 130 }} /> : null}
        </>
      )}</Page>
      {r.data ? <BulkBar n={b.sel.length} busy={b.busy} lost={r.data.lost_reasons || []}
        stages={(r.data.bulk_stages as string[]).map(k => ({ key: k, label: r.data.stages[k] }))}
        onContacted={b.contacted} onMove={(s, why) => b.move(s, r.data.stages[s], why)} onClear={() => { b.setSel([]); setSelecting(false); }}
        onAll={b.sel.length < r.data.items.length ? () => b.setSel(r.data.items.map((e: any) => e.id)) : undefined} /> : null}
    </View>
  );
}
