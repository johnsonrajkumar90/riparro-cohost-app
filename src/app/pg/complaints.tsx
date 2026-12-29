import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { AuthImage } from '../../components/AuthImage';
import { Btn, Card, Chips, Empty, Field, Notice, Page, Pill, Seg, T } from '../../components/ui';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { STATUS_TONE } from '../../lib/consts';
import { useFlash } from '../../lib/flash';
import { useLoad } from '../../lib/useLoad';
import { C, dtime } from '../../lib/theme';

const PRI: Record<string, string> = { high: 'bad', normal: 'muted', low: 'muted' };

function Item({ c, d, done }: { c: any; d: any; done: () => void }) {
  const flash = useFlash();
  const [open, setOpen] = useState(false); const [photo, setPhoto] = useState(false);
  const [status, setStatus] = useState(c.status); const [who, setWho] = useState(String(c.assigned_to || ''));
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try { const r = await api<any>(`/pg/complaints/${c.id}`, { body: { status, ...(d.all ? { assigned_to: who ? Number(who) : null } : {}) } }); flash(r.message); setOpen(false); done(); }
    catch (e: any) { flash(e.message, false); } finally { setBusy(false); }
  };
  const statuses = Object.entries(d.statuses as Record<string, string>).filter(([k]) => d.all || k !== 'closed').map(([k, l]) => ({ key: k, label: l }));
  return (
    <Card style={{ gap: 6 }} onPress={() => setOpen(!open)} testID={`cmp-${c.id}`}>
      <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}><Pill text={d.statuses[c.status]} t={STATUS_TONE[c.status]} />{c.priority === 'high' ? <Pill text="High priority" t={PRI[c.priority]} /> : null}<Pill text={d.categories[c.category] || c.category} t="ind" />{c.by_resident ? <Pill text="From resident" t="yel" /> : null}</View>
      <Text style={{ fontWeight: '800', fontSize: 15, color: C.ink }}>{c.title}</Text>
      <T mute>{[c.room ? 'Room ' + c.room : null, c.tenant, c.assignee ? '→ ' + c.assignee : 'Not assigned', dtime(c.created_at)].filter(Boolean).join(' · ')}</T>
      {open ? (
        <View style={{ gap: 10, marginTop: 6 }}>
          {c.details ? <T>{c.details}</T> : null}
          {c.has_photo ? (photo ? <AuthImage path={`/pg/complaints/${c.id}/photo`} /> : <Btn small kind="ghost" icon="image-outline" title="See the photo" onPress={() => setPhoto(true)} />) : null}
          <Chips items={statuses} value={status} onChange={setStatus} />
          {d.all && d.staff.length ? <><T mute>Assign to</T><Chips items={[{ key: '', label: 'Nobody' }, ...d.staff.map((s: any) => ({ key: String(s.id), label: s.name }))]} value={who} onChange={setWho} /></> : null}
          <Btn small title="Save" busy={busy} onPress={save} />
        </View>
      ) : null}
    </Card>
  );
}

function Add({ d, pg, done }: { d: any; pg: number; done: () => void }) {
  const { me } = useAuth();
  const flash = useFlash();
  const [f, setF] = useState<any>({ pg_id: pg || (me?.pgs[0]?.id ?? 0), category: 'plumbing', priority: 'normal', title: '', details: '', room_id: '', assigned_to: '' });
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null);
  const set = (k: string) => (v: any) => setF((x: any) => ({ ...x, [k]: v }));
  const save = async () => {
    setBusy(true); setErr(null);
    try { const r = await api<any>('/pg/complaints', { body: { ...f, room_id: f.room_id || undefined, assigned_to: f.assigned_to || undefined, details: f.details || undefined } }); flash(r.message); done(); }
    catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };
  return (
    <Card style={{ gap: 12 }}>
      {err ? <Notice t="bad" text={err} /> : null}
      {me && me.pgs.length > 1 ? <Chips items={me.pgs.map(p => ({ key: String(p.id), label: p.title }))} value={String(f.pg_id)} onChange={v => set('pg_id')(Number(v))} /> : null}
      <Field label="What's wrong" value={f.title} onChangeText={set('title')} placeholder="e.g. Tap leaking in room 204" testID="cmp-title" />
      <Chips items={Object.entries(d.categories as Record<string, string>).map(([k, l]) => ({ key: k, label: l }))} value={f.category} onChange={set('category')} />
      <Chips items={[{ key: 'low', label: 'Low' }, { key: 'normal', label: 'Normal' }, { key: 'high', label: 'High priority' }]} value={f.priority} onChange={set('priority')} />
      <Chips items={[{ key: '', label: 'No room' }, ...d.rooms.filter((r: any) => r.pg_id === Number(f.pg_id)).slice(0, 40).map((r: any) => ({ key: String(r.id), label: 'Room ' + r.number }))]} value={String(f.room_id)} onChange={set('room_id')} />
      <Field label="Details" hint="optional" value={f.details} onChangeText={set('details')} multiline />
      {d.all && d.staff.length ? <Chips items={[{ key: '', label: 'Assign later' }, ...d.staff.map((s: any) => ({ key: String(s.id), label: s.name }))]} value={String(f.assigned_to)} onChange={set('assigned_to')} /> : null}
      <Btn title="Add complaint" busy={busy} disabled={!f.title.trim()} onPress={save} testID="cmp-save" />
    </Card>
  );
}

export default function Complaints() {
  const { pg } = useAuth();
  const [status, setStatus] = useState('open');
  const [adding, setAdding] = useState(false);
  const q = useLoad<any>('/pg/complaints', { pg: pg || undefined, status });
  return (
    <>
      <Stack.Screen options={{ title: 'Complaints' }} />
      <Page q={q}>{d => (
        <>
          <Btn title={adding ? 'Close' : 'New complaint'} kind={adding ? 'ghost' : 'red'} icon={adding ? 'close' : 'add'} onPress={() => setAdding(!adding)} testID="cmp-new" />
          {adding ? <Add d={d} pg={pg} done={() => { setAdding(false); q.reload(); }} /> : null}
          <Seg scroll value={status} onChange={setStatus} items={[{ key: 'open', label: 'Open' }, { key: 'done', label: 'Resolved' }, { key: 'closed', label: 'Closed' }, { key: 'all', label: 'All' }]} />
          {!d.all ? <T mute>Showing complaints assigned to you.</T> : null}
          {d.items.length ? d.items.map((c: any) => <Item key={c.id} c={c} d={d} done={q.reload} />) : <Empty icon="construct-outline" title="No complaints here" text="Nothing to fix. 👍" />}
        </>
      )}</Page>
    </>
  );
}
