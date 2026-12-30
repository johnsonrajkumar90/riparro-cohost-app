import React, { useState } from 'react';
import { Linking, Platform, Text, View } from 'react-native';
import { Btn, Card, Dot, Field, H, Hero, List, Notice, Page, Row, T } from '../../components/ui';
import { DateField } from '../../components/pickers';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { ask } from '../../lib/confirm';
import { useFlash } from '../../lib/flash';
import { useStudent } from '../../lib/student';
import { C, dlong, dshort, inr, ymd } from '../../lib/theme';

/** Leave, move-out, the PG's details and rules, sign out. */
export default function StudentMore() {
  const q = useStudent();
  const { me, signOut } = useAuth();
  const flash = useFlash();
  const tmr = ymd(new Date(Date.now() + 864e5));
  const [from, setFrom] = useState(tmr);
  const [to, setTo] = useState(tmr);
  const [why, setWhy] = useState('');
  const [skipMeals, setSkipMeals] = useState(true);
  const [leaving, setLeaving] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState('');
  const post = async (k: string, path: string, body: any, after?: () => void) => {
    setBusy(k);
    try { const r = await api<{ message: string }>(path, { body }); flash(r.message); after?.(); q.reload(); }
    catch (e: any) { flash(e?.message || 'Could not save.', false); } finally { setBusy(''); }
  };
  return (
    <Page q={q}>{d => (
      <>
        <Hero title={d.me.name} sub={me?.user.email}>
          <View style={{ flexDirection: 'row', marginTop: 12, gap: 8, flexWrap: 'wrap' }}>
            {[`Resident · ${d.pg.title}`, d.me.move_in && `Since ${dshort(d.me.move_in)}`].filter(Boolean).map(x => (
              <Text key={x as string} style={{ backgroundColor: 'rgba(255,255,255,.18)', color: '#fff', fontWeight: '700', fontSize: 12.5, borderRadius: 999, paddingHorizontal: 11, paddingVertical: 5, overflow: 'hidden' }}>{x}</Text>
            ))}
          </View>
        </Hero>

        <Card>
          <H sub="Your PG knows you're away, and the kitchen cooks less" right={<Dot icon="airplane" hue="sky" size={34} />}>Going home / leave</H>
          <View style={{ gap: 12, marginTop: 10 }}>
            <View style={{ flexDirection: 'row', gap: 10 }}><View style={{ flex: 1 }}><DateField label="From" value={from} onChange={setFrom} /></View><View style={{ flex: 1 }}><DateField label="To" value={to} onChange={setTo} /></View></View>
            <Field label="Reason" hint="optional" value={why} onChangeText={setWhy} maxLength={160} placeholder="Going home for the weekend" />
            <Btn kind={skipMeals ? 'ok' : 'line'} small icon={skipMeals ? 'checkbox' : 'square-outline'} title="Skip my meals on these days" onPress={() => setSkipMeals(!skipMeals)} />
            <Btn title="Tell my PG" icon="send" busy={busy === 'leave'} onPress={() => post('leave', '/student/leave', { from_date: from, to_date: to, reason: why || null, skip_meals: skipMeals }, () => setWhy(''))} testID="leave" />
          </View>
          {d.leaves.length ? <List items={d.leaves} keyOf={l => l.id} render={l => <Row title={`${dshort(l.from)} → ${dshort(l.to)}`} sub={[l.reason, l.skip_meals && 'meals skipped'].filter(Boolean).join(' · ') || 'Leave'} />} /> : null}
        </Card>

        <Card>
          <H sub="Your PG gets your request and confirms your notice" right={<Dot icon="log-out" hue="orange" size={34} />}>Moving out</H>
          {d.me.moveout_request_on ? (
            <View style={{ gap: 10, marginTop: 10 }}>
              <Notice t="warn" text={`You asked to move out on ${dlong(d.me.moveout_request_on)}${d.me.moveout_reason ? ' — ' + d.me.moveout_reason : ''}. Waiting for your PG.`} />
              <Btn kind="line" title="Cancel my request" busy={busy === 'mo'} onPress={async () => { if (await ask('Cancel your move-out request?', 'Your PG will see that you are staying.', 'Cancel request')) post('mo', '/student/move-out', { cancel: 1 }); }} />
            </View>
          ) : d.me.status === 'notice' ? <Notice t="info" text={`You are on notice${d.me.leaving_on ? ', leaving on ' + dlong(d.me.leaving_on) : ''}.`} /> : (
            <View style={{ gap: 12, marginTop: 10 }}>
              <DateField label="Leaving on" value={leaving} onChange={setLeaving} />
              <Field label="Reason" hint="optional" value={reason} onChangeText={setReason} maxLength={190} />
              <Btn kind="navy" title="Ask to move out" busy={busy === 'mo'} onPress={() => post('mo', '/student/move-out', { leaving_on: leaving, reason: reason || null })} />
            </View>
          )}
        </Card>

        <Card>
          <H right={<Dot icon="business" hue="teal" size={34} />}>{d.pg.title}</H>
          <View style={{ gap: 6, marginTop: 8 }}>
            {d.pg.location ? <T mute>{d.pg.location}</T> : null}
            <T>Rent {inr(d.me.rent)} a month · deposit {inr(d.me.deposit)} (paid {inr(d.me.deposit_paid)})</T>
            {d.pg.gate_closes ? <T>Gate closes at {d.pg.gate_closes}</T> : null}
            {d.pg.rules ? <Text style={{ color: C.ink2, marginTop: 4 }}>{d.pg.rules}</Text> : null}
            {d.pg.phone && Platform.OS !== 'web' ? <Btn kind="ghost" icon="call" title="Call my PG" onPress={() => Linking.openURL('tel:' + d.pg.phone)} style={{ marginTop: 6 }} /> : null}
          </View>
        </Card>

        {!d.me.on_triparro ? <Notice t="info" text="Sign up on triparro.com with this same email to also see your PG in the TripArro app, with restaurants and services near you." /> : null}
        <Card style={{ paddingVertical: 4 }}>
          <Row left={<Dot icon="log-out" hue="red" size={38} />} title={<Text style={{ color: C.bad, fontWeight: '700', fontSize: 15 }}>Sign out</Text>} testID="signout"
            onPress={async () => { if (await ask('Sign out?', 'You can sign in again with the same email and password.', 'Sign out')) await signOut(); }} />
        </Card>
        <T mute style={{ textAlign: 'center' }}>TripArro Smart Service app 1.4.0 · Smart Service {me?.version}</T>
      </>
    )}</Page>
  );
}
