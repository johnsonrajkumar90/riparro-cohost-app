import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Btn, Card, Chips, Dot, Empty, Field, H, List, Page, Row } from '../../components/ui';
import { api } from '../../lib/api';
import { useFlash } from '../../lib/flash';
import { useLoad } from '../../lib/useLoad';
import { C, P, dtime } from '../../lib/theme';

/** Visitor register: who is inside now, sign a visitor in (meeting which resident) and out. ID: last 4 characters only. */
export default function Visitors() {
  const q = useLoad<any>('/pg/visitors');
  const flash = useFlash();
  const [tid, setTid] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [rel, setRel] = useState('');
  const [busy, setBusy] = useState(false);
  const add = async () => {
    const t = q.data?.residents.find((r: any) => String(r.id) === tid);
    if (!t || !name.trim()) { flash('Choose the resident and type the visitor\'s name.', false); return; }
    setBusy(true);
    try { const r = await api<any>(`/pg/do/visitor?pg=${t.pg_id}`, { body: { pg: t.pg_id, tenant_id: t.id, name: name.trim(), phone: phone || null, relation: rel || null } }); flash(r.message); setName(''); setPhone(''); setRel(''); q.reload(); }
    catch (e: any) { flash(e?.message || 'Could not save.', false); } finally { setBusy(false); }
  };
  const out = async (id: number) => { try { const r = await api<any>(`/pg/do/visitor-out/${id}`, { body: {} }); flash(r.message); q.reload(); } catch (e: any) { flash(e.message, false); } };
  return (
    <>
      <Stack.Screen options={{ title: 'Visitors' }} />
      <Page q={q}>{d => (
        <>
          <Card style={{ borderLeftWidth: 5, borderLeftColor: P.sky.fg }}>
            <Text style={{ color: C.mute, fontWeight: '600' }}>Inside now</Text>
            <Text style={{ fontSize: 28, fontWeight: '800', color: P.sky.fg }}>{d.inside.length}</Text>
          </Card>
          {d.inside.length ? <Card><H>Inside now</H><List items={d.inside} keyOf={(v: any) => v.id} render={(v: any) => (
            <Row left={<Dot icon="person" hue="sky" size={36} />} title={v.name} sub={`Meeting ${v.resident || ''}${v.relation ? ' · ' + v.relation : ''} · in ${dtime(v.in_at)}`}
              right={<Pressable onPress={() => out(v.id)} style={{ backgroundColor: P.orange.bg, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 }}><Text style={{ color: P.orange.fg, fontWeight: '800' }}>Out</Text></Pressable>} />
          )} /></Card> : null}
          <Card>
            <H right={<Dot icon="person-add" hue="sky" size={32} />}>Visitor in</H>
            <View style={{ gap: 12, marginTop: 10 }}>
              <Text style={{ color: C.ink2, fontWeight: '600', fontSize: 13 }}>Meeting</Text>
              <Chips items={d.residents.map((r: any) => ({ key: String(r.id), label: r.name }))} value={tid} onChange={setTid} />
              <Field label="Visitor's name" value={name} onChangeText={setName} maxLength={120} testID="vname" />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}><Field label="Phone" hint="optional" value={phone} onChangeText={setPhone} keyboardType="phone-pad" /></View>
                <View style={{ flex: 1 }}><Field label="Relation" hint="optional" value={rel} onChangeText={setRel} placeholder="Father" /></View>
              </View>
              <Btn title="Sign in visitor" icon="log-in" onPress={add} busy={busy} testID="vsave" />
            </View>
          </Card>
          {d.today.length ? <Card><H sub="Today">Register</H><List items={d.today} keyOf={(v: any) => v.id} render={(v: any) => <Row title={v.name} sub={`${v.resident || ''} · in ${dtime(v.in_at)}${v.out_at ? ' · out ' + dtime(v.out_at) : ''}`} />} /></Card> : <Empty icon="people-outline" title="No visitors today" />}
        </>
      )}</Page>
    </>
  );
}
