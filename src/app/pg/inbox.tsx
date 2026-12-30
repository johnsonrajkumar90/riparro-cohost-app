import React from 'react';
import { Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Btn, Card, Dot, Empty, H, List, Notice, Page, Pill } from '../../components/ui';
import { api } from '../../lib/api';
import { ask } from '../../lib/confirm';
import { useFlash } from '../../lib/flash';
import { useLoad } from '../../lib/useLoad';
import { C, dshort } from '../../lib/theme';

/** TripArro inbox: visit requests from students (confirm / decline / visited / moved in) and "My PG" requests (accept / decline). */
export default function Inbox() {
  const q = useLoad<any>('/pg/inbox');
  const flash = useFlash();
  const visit = async (v: any, action: string) => {
    if (action === 'moved_in') { router.push({ pathname: '/pg/admit', params: { pg: String(v.pg_id), visit: String(v.id) } } as any); return; }
    if (action === 'declined' && !(await ask('Decline this visit?', `${v.name} · ${dshort(v.date)}`, 'Decline'))) return;
    try { const r = await api<any>(`/pg/do/visit/${v.id}`, { body: { action } }); flash(r.message); q.reload(); } catch (e: any) { flash(e.message, false); }
  };
  const link = async (l: any, action: string) => {
    try { const r = await api<any>(`/pg/do/link/${l.id}`, { body: { action } }); flash(r.message); q.reload(); } catch (e: any) { flash(e.message, false); }
  };
  const V = (v: any, up: boolean) => (
    <View style={{ paddingVertical: 10, gap: 8 }}>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
        <Dot icon="walk" hue={up ? 'green' : 'blue'} size={36} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontWeight: '700', color: C.ink, fontSize: 15 }}>{v.name}</Text>
          <Text style={{ color: C.mute, fontSize: 13 }}>{v.pg} · {dshort(v.date, true)}{v.time ? ' · ' + v.time : ''}{v.sharing ? ' · ' + v.sharing : ''}{v.phone && !v.hidden ? ' · ' + v.phone : ''}</Text>
          {v.note ? <Text style={{ color: C.ink2, fontSize: 13 }}>“{v.note}”</Text> : null}
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {!up ? <><Btn small kind="ok" title="Confirm" onPress={() => visit(v, 'confirmed')} /><Btn small kind="line" title="Decline" onPress={() => visit(v, 'declined')} /></>
          : <><Btn small kind="navy" title="Visited" onPress={() => visit(v, 'done')} /><Btn small title="Moved in" icon="bed" onPress={() => visit(v, 'moved_in')} /></>}
      </View>
    </View>
  );
  return (
    <>
      <Stack.Screen options={{ title: 'TripArro inbox' }} />
      <Page q={q}>{d => (
        <>
          {d.visits.length ? <Card><H sub="Students asking to visit">Visit requests</H><List items={d.visits} keyOf={(v: any) => v.id} render={(v: any) => V(v, false)} /></Card> : null}
          {d.upcoming.length ? <Card><H sub="Confirmed visits">Coming to visit</H><List items={d.upcoming} keyOf={(v: any) => v.id} render={(v: any) => V(v, true)} /></Card> : null}
          {d.links.length ? <Card><H sub='Students who say they live in your PG'>"My PG" requests</H><List items={d.links} keyOf={(l: any) => l.id} render={(l: any) => (
            <View style={{ paddingVertical: 10, gap: 8 }}>
              <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                <Dot icon="home" hue="violet" size={36} />
                <View style={{ flex: 1 }}><Text style={{ fontWeight: '700', color: C.ink, fontSize: 15 }}>{l.name}</Text><Text style={{ color: C.mute, fontSize: 13 }}>{l.pg} · asked {dshort(l.asked_at)}</Text></View>
                {l.is_resident ? <Pill text="Your resident" t="ok" /> : null}
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}><Btn small kind="ok" title="Accept" onPress={() => link(l, 'accept')} /><Btn small kind="line" title="Decline" onPress={() => link(l, 'decline')} /></View>
            </View>
          )} /></Card> : null}
          {!d.visits.length && !d.upcoming.length && !d.links.length ? <Empty icon="mail-open-outline" title="Inbox is empty" text="Visit requests and My PG requests from TripArro show up here." /> : null}
          <Notice t="info" text="Confirming a visit shows the student your address. During the free trial, names stay hidden until you subscribe." />
        </>
      )}</Page>
    </>
  );
}
