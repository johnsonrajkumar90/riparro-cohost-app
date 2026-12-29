import React, { useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { FollowUp } from '../../components/pickers';
import { Btn, Card, Chips, Field, H, List, Page, Pill, Row, Seg, T } from '../../components/ui';
import { api } from '../../lib/api';
import { STAGE_TONE } from '../../lib/consts';
import { useFlash } from '../../lib/flash';
import { useLoad } from '../../lib/useLoad';
import { C, dlong, dtime, inr } from '../../lib/theme';

const KIND: Record<string, [string, any]> = { call: ['Call', 'call-outline'], whatsapp: ['WhatsApp', 'logo-whatsapp'], note: ['Note', 'document-text-outline'], system: ['Update', 'flag-outline'] };

export default function EnquiryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useLoad<any>(`/enquiries/${id}`);
  const flash = useFlash();
  const [mode, setMode] = useState<'call' | 'whatsapp' | 'note' | 'stage'>('call');
  const [text, setText] = useState(''); const [outcome, setOutcome] = useState('answered');
  const [fu, setFu] = useState(''); const [stage, setStage] = useState(''); const [lost, setLost] = useState(''); const [ref, setRef] = useState('');
  const [busy, setBusy] = useState(false);
  const act = async (body: any) => {
    setBusy(true);
    try { const r = await api<any>(`/enquiries/${id}/act`, { body }); flash(r.message); setText(''); setFu(''); q.reload(); }
    catch (e: any) { flash(e.message, false); } finally { setBusy(false); }
  };
  return (
    <>
      <Stack.Screen options={{ title: q.data?.enquiry?.label || 'Enquiry' }} />
      <Page q={q}>{d => {
        const e = d.enquiry;
        const wa = e.phone ? `https://wa.me/${e.phone.replace(/\D/g, '').replace(/^(?=\d{10}$)/, '91')}` : null;
        return (
          <>
            <Card style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}><Pill text={d.stages[e.stage]} t={STAGE_TONE[e.stage]} />{e.next_follow_up ? <Pill text={`Follow up ${dtime(e.next_follow_up)}`} t={e.due ? 'bad' : 'muted'} /> : null}</View>
              <Text style={{ fontSize: 20, fontWeight: '800', color: C.ink }}>{e.label}</Text>
              <T mute selectable>{e.phone}{e.email ? ' · ' + e.email : ''}</T>
              {e.property_title ? <Row title="Stay" right={<T b>{e.property_title}</T>} /> : null}
              {e.reason ? <Row title="Reason" right={<T b>{e.reason}</T>} /> : null}
              {e.check_in ? <Row title="Dates" right={<T b>{dlong(e.check_in)}{e.check_out ? ' → ' + dlong(e.check_out) : ''}</T>} /> : null}
              {e.guests || e.budget ? <Row title="Guests · budget" right={<T b>{e.guests || '—'} · {e.budget ? inr(e.budget) : '—'}</T>} /> : null}
              {e.needs ? <T mute>{e.needs}</T> : null}
              {e.stage === 'lost' && e.lost_reason ? <T mute>Lost: {e.lost_reason}</T> : null}
              {e.booking_ref ? <T mute>Booking {e.booking_ref}</T> : null}
            </Card>
            {e.phone ? <View style={{ flexDirection: 'row', gap: 8 }}>
              <Btn style={{ flex: 1 }} kind="navy" icon="call" title="Call" onPress={() => { Linking.openURL(`tel:${e.phone}`); setMode('call'); }} />
              {wa ? <Btn style={{ flex: 1 }} kind="ok" icon="logo-whatsapp" title="WhatsApp" onPress={() => { Linking.openURL(wa); setMode('whatsapp'); }} /> : null}
            </View> : null}
            <Card style={{ gap: 12 }}>
              <Seg value={mode} onChange={setMode} items={[{ key: 'call', label: 'Log call' }, { key: 'whatsapp', label: 'WhatsApp' }, { key: 'note', label: 'Note' }, { key: 'stage', label: 'Stage' }]} />
              {mode === 'stage' ? (
                <>
                  <Chips items={Object.entries(d.stages as Record<string, string>).map(([k, l]) => ({ key: k, label: l }))} value={stage || e.stage} onChange={setStage} />
                  {(stage || e.stage) === 'lost' ? <Chips items={d.lost.map((l: string) => ({ key: l, label: l }))} value={lost} onChange={setLost} /> : null}
                  {(stage || e.stage) === 'booked' ? <Field label="Booking ref" hint="optional" value={ref} onChangeText={setRef} /> : null}
                  <Btn title="Move" busy={busy} disabled={!stage || stage === e.stage} onPress={() => act({ do: 'stage', stage, lost_reason: lost || undefined, booking_ref: ref || undefined })} />
                </>
              ) : (
                <>
                  {mode === 'call' ? <Chips items={Object.entries(d.outcomes as Record<string, string>).map(([k, l]) => ({ key: k, label: l }))} value={outcome} onChange={setOutcome} /> : null}
                  <Field label={mode === 'whatsapp' ? 'Message sent' : mode === 'note' ? 'Note' : 'What was said'} hint={mode === 'call' ? 'optional' : undefined} value={text} onChangeText={setText} multiline />
                  {e.stage !== 'booked' && e.stage !== 'lost' ? <FollowUp label="Next follow-up" value={fu} onChange={setFu} /> : null}
                  <Btn title={mode === 'call' ? 'Save call' : mode === 'whatsapp' ? 'Save message' : 'Add note'} busy={busy} testID="enq-save"
                    onPress={() => act({ do: mode, text: text || undefined, outcome: mode === 'call' ? outcome : undefined, next_follow_up: fu || undefined })} />
                </>
              )}
            </Card>
            {e.stage !== 'booked' && e.stage !== 'lost' && e.next_follow_up ? <Btn kind="ghost" small title="Clear the follow-up" onPress={() => act({ do: 'follow_up' })} /> : null}
            <Card>
              <H>History</H>
              <List items={d.notes} keyOf={(n: any) => n.id} render={(n: any) => (
                <Row title={<Text style={{ fontWeight: '700', color: C.ink }}>{(KIND[n.kind] || [n.kind])[0]}{n.outcome ? ` · ${d.outcomes[n.outcome] || n.outcome}` : ''}</Text>}
                  sub={<View><Text style={{ color: C.ink2 }}>{n.text || ''}</Text><Text style={{ color: C.mute, fontSize: 12 }}>{dtime(n.at)}{n.by ? ' · ' + n.by : ''}</Text></View>} />
              )} />
            </Card>
          </>
        );
      }}</Page>
    </>
  );
}
