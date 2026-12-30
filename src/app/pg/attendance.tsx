import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Btn, Card, Empty, H, List, Notice, Page, Row } from '../../components/ui';
import { PgPick, usePgId } from '../../components/PgPick';
import { api } from '../../lib/api';
import { useFlash } from '../../lib/flash';
import { useLoad } from '../../lib/useLoad';
import { C, P, Hue, dlong, dtime, ymd } from '../../lib/theme';

const ST: { key: string; label: string; hue: Hue }[] = [{ key: 'present', label: 'In', hue: 'green' }, { key: 'late', label: 'Late', hue: 'amber' }, { key: 'leave', label: 'Leave', hue: 'sky' }, { key: 'absent', label: 'Absent', hue: 'red' }];

/** Tonight's roll call: tap In / Late / Leave / Absent for each resident, then save. */
export default function Attendance() {
  const [pg, setPg] = useState(usePgId());
  const [date, setDate] = useState(ymd(new Date()));
  const q = useLoad<any>('/pg/attendance', { pg, date });
  const flash = useFlash();
  const [marks, setMarks] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (q.data) setMarks(Object.fromEntries(q.data.residents.map((r: any) => [r.id, r.status || (r.on_leave ? 'leave' : '')])));
  }, [q.data]);
  const save = async () => {
    const status = Object.fromEntries(Object.entries(marks).filter(([, v]) => v));
    if (!Object.keys(status).length) { flash('Tap In, Late, Leave or Absent for at least one resident.', false); return; }
    setBusy(true);
    try { const r = await api<any>(`/pg/do/roll?pg=${pg}`, { body: { pg, date, status } }); flash(r.message); q.reload(); }
    catch (e: any) { flash(e?.message || 'Could not save.', false); } finally { setBusy(false); }
  };
  const all = (k: string) => q.data && setMarks(Object.fromEntries(q.data.residents.map((r: any) => [r.id, r.on_leave ? 'leave' : k])));
  return (
    <>
      <Stack.Screen options={{ title: 'Roll call' }} />
      <Page q={q} top={<PgPick value={pg} onChange={setPg} />}>{d => {
        const counts = ST.map(s => [s, Object.values(marks).filter(v => v === s.key).length] as const);
        return (
          <>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Btn small kind="line" icon="chevron-back" title="" onPress={() => { const x = new Date(date + 'T00:00:00'); x.setDate(x.getDate() - 1); setDate(ymd(x)); }} />
              <Text style={{ flex: 1, textAlign: 'center', fontSize: 16, fontWeight: '800', color: C.ink }}>{dlong(date)}</Text>
              <Btn small kind="line" icon="chevron-forward" title="" disabled={date >= ymd(new Date())} onPress={() => { const x = new Date(date + 'T00:00:00'); x.setDate(x.getDate() + 1); setDate(ymd(x)); }} />
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {counts.map(([s, n]) => <View key={s.key} style={{ flex: 1, backgroundColor: P[s.hue].bg, borderRadius: 14, padding: 10, alignItems: 'center' }}><Text style={{ color: P[s.hue].fg, fontSize: 20, fontWeight: '800' }}>{n}</Text><Text style={{ color: P[s.hue].fg, fontSize: 12, fontWeight: '700' }}>{s.label}</Text></View>)}
            </View>
            {d.residents.length ? (
              <Card style={{ paddingVertical: 4 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'flex-end', paddingTop: 8 }}><Pressable onPress={() => all('present')}><Text style={{ color: P.green.fg, fontWeight: '800' }}>Mark everyone in</Text></Pressable></View>
                <List items={d.residents} keyOf={(r: any) => r.id} render={(r: any) => (
                  <View style={{ paddingVertical: 10, gap: 8 }}>
                    <Text style={{ fontWeight: '700', color: C.ink, fontSize: 15 }}>{r.name} <Text style={{ color: C.mute, fontWeight: '400', fontSize: 13 }}>{r.room ? ` · ${r.room}${r.bed ? '-' + r.bed : ''}` : ''}{r.on_leave ? ' · on leave' : ''}</Text></Text>
                    <View style={{ flexDirection: 'row', gap: 6 }}>
                      {ST.map(s => {
                        const on = marks[r.id] === s.key;
                        return <Pressable key={s.key} onPress={() => setMarks({ ...marks, [r.id]: on ? '' : s.key })} testID={`roll-${r.id}-${s.key}`}
                          style={{ flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center', backgroundColor: on ? P[s.hue].fg : P[s.hue].bg }}>
                          <Text style={{ color: on ? '#fff' : P[s.hue].fg, fontWeight: '800', fontSize: 13 }}>{s.label}</Text></Pressable>;
                      })}
                    </View>
                  </View>
                )} />
              </Card>
            ) : <Empty icon="people-outline" title="No residents in this PG" />}
            {d.residents.length ? <Btn title="Save roll call" icon="checkmark-done" onPress={save} busy={busy} testID="rollsave" /> : null}
            {d.late.length ? <Card><H>Late entries</H><List items={d.late} keyOf={(l: any) => l.id} render={(l: any) => <Row title={l.name} sub={`${dtime(l.came_at)}${l.note ? ' · ' + l.note : ''}${l.guardian_told ? ' · guardian told' : ''}`} />} /></Card> : null}
            <Notice t="info" text="Residents on leave are marked Leave by themselves." />
          </>
        );
      }}</Page>
    </>
  );
}
