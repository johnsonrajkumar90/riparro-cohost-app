import React, { useEffect, useState } from 'react';
import { Platform, Switch, View } from 'react-native';
import { Stack } from 'expo-router';
import { Btn, Card, H, Icon, List, Notice, Page, Row, T } from '../components/ui';
import { api } from '../lib/api';
import { useFlash } from '../lib/flash';
import { pushOff, pushOn } from '../lib/push';
import { store } from '../lib/store';
import { useLoad } from '../lib/useLoad';
import { C, dtime } from '../lib/theme';

export default function Alerts() {
  const q = useLoad<any>('/alerts');
  const flash = useFlash();
  const [on, setOn] = useState(false); const [why, setWhy] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  useEffect(() => { store.get('cohost.push.token').then(t => setOn(!!t)); }, []);
  const toggle = async (v: boolean) => {
    if (v) { const r = await pushOn(true); setOn(r.on); setWhy(r.on ? null : r.why || null); }
    else { await pushOff(true); setOn(false); setWhy(null); }
    q.reload();
  };
  const test = async () => { setBusy(true); try { const r = await api<any>('/alerts/test', { body: {} }); flash(r.message); } catch (e: any) { flash(e.message, false); } finally { setBusy(false); } };
  const remove = async (id: number) => { try { const r = await api<any>(`/alerts/devices/${id}/delete`, { body: {} }); flash(r.message); q.reload(); } catch (e: any) { flash(e.message, false); } };
  return (
    <>
      <Stack.Screen options={{ title: 'Alerts' }} />
      <Page q={q}>{d => (
        <>
          <Card style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Icon name="notifications-outline" size={22} color={C.red} />
              <T b style={{ flex: 1 }}>Alerts on this phone</T>
              <Switch value={on} onValueChange={toggle} trackColor={{ true: C.red }} accessibilityLabel="Alerts on this phone" />
            </View>
            {why ? <Notice t="warn" text={why} /> : null}
            {!d.ready ? <Notice t="warn" text="Alerts aren't set up in Smart Service yet (Admin → Settings → Firebase). Ask TripArro." /> : null}
            <Btn small kind="ghost" icon="paper-plane-outline" title="Send me a test alert" busy={busy} onPress={test} />
            {Platform.OS === 'web' ? <T mute>Alerts work in the Android and iPhone app.</T> : null}
          </Card>
          <Card>
            <H sub="Set by TripArro for everyone">What you get alerts for</H>
            <List items={d.kinds} keyOf={(k: any) => k.key} render={(k: any) => (
              <Row left={<Icon name={k.on ? 'checkmark-circle' : 'remove-circle-outline'} size={20} color={k.on ? C.ok : C.mute} />} title={<T b>{k.title}</T>} sub={k.who} />
            )} />
          </Card>
          {d.devices.length ? (
            <Card>
              <H>Your devices with alerts</H>
              <List items={d.devices} keyOf={(x: any) => x.id} render={(x: any) => (
                <Row left={<Icon name={x.platform?.startsWith('app') ? 'phone-portrait-outline' : 'globe-outline'} size={20} color={C.ink2} />} title={x.label}
                  sub={`${x.platform === 'app-ios' ? 'iPhone app' : x.platform === 'app-android' ? 'Android app' : 'Browser'}${x.last_sent ? ' · last alert ' + dtime(x.last_sent) : ''}`}
                  right={<Btn small kind="line" title="Remove" onPress={() => remove(x.id)} />} />
              )} />
            </Card>
          ) : null}
        </>
      )}</Page>
    </>
  );
}
