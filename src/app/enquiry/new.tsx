import React, { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { FollowUp, DateField } from '../../components/pickers';
import { Btn, Card, Chips, Field, Notice, Page } from '../../components/ui';
import { api } from '../../lib/api';
import { useFlash } from '../../lib/flash';
import { useLoad } from '../../lib/useLoad';
import { C } from '../../lib/theme';

export default function NewEnquiry() {
  const meta = useLoad<any>('/enquiries', { stage: 'booked' });
  const flash = useFlash();
  const [f, setF] = useState<any>({ channel: 'mobile', reason: '', phone: '', name: '', property_id: '', check_in: '', check_out: '', guests: '', budget: '', needs: '', next_follow_up: '' });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const [hit, setHit] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: string) => (v: string) => setF((x: any) => ({ ...x, [k]: v }));
  const t = useRef<any>(null);
  useEffect(() => {
    clearTimeout(t.current);
    const digits = f.phone.replace(/\D/g, '');
    if (digits.length < 10) { setHit(null); return; }
    t.current = setTimeout(async () => { try { const r = await api<any>('/enquiries/lookup', { query: { phone: f.phone } }); setHit(r.hit); } catch {} }, 400);
  }, [f.phone]);
  const save = async () => {
    setBusy(true); setErrors({}); setMsg(null);
    try {
      const r = await api<any>('/enquiries', { body: { ...f, reason: f.reason === 'Other' ? 'Other' : f.reason, guests: f.guests || undefined, budget: f.budget || undefined } });
      flash(r.message); router.replace(`/enquiry/${r.id}` as any);
    } catch (e: any) { setErrors(e.errors || {}); setMsg(e.message); } finally { setBusy(false); }
  };
  const err = (k: string) => errors[k]?.[0];
  return (
    <>
      <Stack.Screen options={{ title: 'New enquiry' }} />
      <Page q={meta}>{d => (
        <Card style={{ gap: 14 }}>
          {msg ? <Notice t="bad" text={msg} /> : null}
          <Field label="Mobile number" value={f.phone} onChangeText={set('phone')} keyboardType="phone-pad" placeholder="98765 43210" error={err('phone')} testID="phone" />
          {hit ? <Notice t="warn" text={hit.type === 'enquiry' ? `Already in your record: ${hit.name} · ${hit.stage}${hit.pg ? ' · ' + hit.pg : ''} · added ${hit.added}${hit.by ? ' by ' + hit.by : ''}` : `Booked before: ${hit.name} · ${hit.pg || ''} ${hit.dates ? '· ' + hit.dates : ''}`} /> : null}
          <Field label="Name" hint="optional" value={f.name} onChangeText={set('name')} placeholder="Guest's name" />
          <View style={{ gap: 6 }}><Text style={{ color: C.ink2, fontWeight: '600', fontSize: 13 }}>Call from</Text><Chips items={Object.entries(d.channels as Record<string, string>).map(([k, l]) => ({ key: k, label: l }))} value={f.channel} onChange={set('channel')} /></View>
          <View style={{ gap: 6 }}><Text style={{ color: C.ink2, fontWeight: '600', fontSize: 13 }}>Reason for calling</Text><Chips items={(d.reasons || []).map((r: string) => ({ key: r, label: r }))} value={f.reason} onChange={set('reason')} />{err('reason') ? <Text style={{ color: C.bad }}>{err('reason')}</Text> : null}</View>
          {d.properties.length ? <View style={{ gap: 6 }}><Text style={{ color: C.ink2, fontWeight: '600', fontSize: 13 }}>Stay or resort</Text><Chips items={[{ key: '', label: 'Not decided' }, ...d.properties.map((p: any) => ({ key: p.key, label: p.title }))]} value={f.property_id} onChange={set('property_id')} /></View> : null}
          <View style={{ flexDirection: 'row', gap: 10 }}><View style={{ flex: 1 }}><DateField label="Check-in" value={f.check_in} onChange={set('check_in')} /></View><View style={{ flex: 1 }}><DateField label="Check-out" value={f.check_out} onChange={set('check_out')} /></View></View>
          {err('check_out') ? <Text style={{ color: C.bad }}>{err('check_out')}</Text> : null}
          <View style={{ flexDirection: 'row', gap: 10 }}><View style={{ flex: 1 }}><Field label="Guests" value={f.guests} onChangeText={set('guests')} keyboardType="number-pad" /></View><View style={{ flex: 1 }}><Field label="Budget ₹" value={f.budget} onChangeText={set('budget')} keyboardType="number-pad" /></View></View>
          <Field label="Notes" value={f.needs} onChangeText={set('needs')} multiline placeholder="What they asked for" />
          <FollowUp value={f.next_follow_up} onChange={set('next_follow_up')} />
          <Btn title="Save enquiry" onPress={save} busy={busy} testID="save-enquiry" />
        </Card>
      )}</Page>
    </>
  );
}
