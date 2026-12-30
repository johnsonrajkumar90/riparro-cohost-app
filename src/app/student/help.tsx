import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Btn, Card, Chips, Dot, Empty, Field, H, List, Notice, Page, Pill, Row } from '../../components/ui';
import { api } from '../../lib/api';
import { useFlash } from '../../lib/flash';
import { useStudent } from '../../lib/student';
import { C, Hue, dtime } from '../../lib/theme';

const CAT: Record<string, [string, Hue]> = { plumbing: ['water', 'sky'], electrical: ['flash', 'amber'], cleaning: ['sparkles', 'teal'], wifi: ['wifi', 'blue'], food: ['fast-food', 'orange'], furniture: ['bed', 'violet'], other: ['help-circle', 'navy'] };
const ST: Record<string, string> = { open: 'bad', assigned: 'info', progress: 'warn', done: 'ok', closed: 'muted' };

/** Complaints: tell the PG what's broken and follow it. */
export default function StudentHelp() {
  const q = useStudent();
  const flash = useFlash();
  const [cat, setCat] = useState('wifi');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const send = async () => {
    if (!title.trim()) { setErr('Write what the problem is.'); return; }
    setBusy(true); setErr(null);
    try { const r = await api<{ message: string }>('/student/complaints', { body: { category: cat, title: title.trim(), details: details.trim() || null } }); flash(r.message); setTitle(''); setDetails(''); q.reload(); }
    catch (e: any) { setErr(e?.message || 'Could not send.'); } finally { setBusy(false); }
  };
  return (
    <Page q={q}>{d => (
      <>
        <Card>
          <H sub="Your PG sees it straight away" right={<Dot icon="construct" hue="violet" size={34} />}>Tell your PG</H>
          <View style={{ gap: 12, marginTop: 10 }}>
            {err ? <Notice t="bad" text={err} /> : null}
            <Chips items={Object.entries(d.categories).map(([k, v]) => ({ key: k, label: v }))} value={cat} onChange={setCat} />
            <Field label="What's wrong?" value={title} onChangeText={setTitle} maxLength={160} placeholder="Wi-Fi not working in room 101" testID="ctitle" />
            <Field label="More details" hint="optional" value={details} onChangeText={setDetails} multiline maxLength={2000} />
            <Btn title="Send" icon="send" onPress={send} busy={busy} testID="csend" />
          </View>
        </Card>
        {d.complaints.length ? <Card><H>Your complaints</H><List items={d.complaints} keyOf={c => c.id} render={c => (
          <Row left={<Dot icon={(CAT[c.category] || CAT.other)[0]} hue={(CAT[c.category] || CAT.other)[1]} size={36} />} title={c.title}
            sub={<Text style={{ color: C.mute, fontSize: 13 }}>{c.category_label} · {dtime(c.created_at)}</Text>} right={<Pill text={c.status_label} t={ST[c.status] || 'muted'} />} />
        )} /></Card> : <Empty icon="happy-outline" title="No complaints" text="Everything working? Great." />}
      </>
    )}</Page>
  );
}
