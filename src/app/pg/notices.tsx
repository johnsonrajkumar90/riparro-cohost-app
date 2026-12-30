import React, { useState } from 'react';
import { Pressable, Share, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Btn, Card, Dot, Empty, Field, H, Icon, List, Page, Pill, Row } from '../../components/ui';
import { DateField } from '../../components/pickers';
import { PgPick, usePgId } from '../../components/PgPick';
import { api } from '../../lib/api';
import { ask } from '../../lib/confirm';
import { useFlash } from '../../lib/flash';
import { useLoad } from '../../lib/useLoad';
import { C, dshort } from '../../lib/theme';

/** Notices to residents: they see them in the student app (with an alert) and on their page; share on WhatsApp too. */
export default function Notices() {
  const q = useLoad<any>('/pg/notices');
  const flash = useFlash();
  const [pg, setPg] = useState(usePgId());
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [until, setUntil] = useState('');
  const [busy, setBusy] = useState(false);
  const add = async () => {
    if (!title.trim() || !body.trim()) { flash('Write a title and the notice.', false); return; }
    setBusy(true);
    try { const r = await api<any>(`/pg/do/notice?pg=${pg}`, { body: { pg, title: title.trim(), body: body.trim(), expires_on: until || null } }); flash('Notice sent to your residents.'); setTitle(''); setBody(''); setUntil(''); q.reload(); }
    catch (e: any) { flash(e?.message || 'Could not save.', false); } finally { setBusy(false); }
  };
  return (
    <>
      <Stack.Screen options={{ title: 'Notices' }} />
      <Page q={q}>{d => (
        <>
          <Card>
            <H sub="Residents see it in their app at once" right={<Dot icon="megaphone" hue="violet" size={32} />}>New notice</H>
            <View style={{ gap: 12, marginTop: 10 }}>
              <PgPick value={pg} onChange={setPg} />
              <Field label="Title" value={title} onChangeText={setTitle} maxLength={160} placeholder="Water supply off on Sunday" testID="ntitle" />
              <Field label="Notice" value={body} onChangeText={setBody} multiline maxLength={3000} placeholder="No water from 10 am to 1 pm for tank cleaning." testID="nbody" />
              <DateField label="Show until" hint="optional, YYYY-MM-DD" value={until} onChange={setUntil} />
              <Btn title="Send notice" icon="send" onPress={add} busy={busy} testID="nsend" />
            </View>
          </Card>
          {d.items.length ? <Card><H>Notices</H><List items={d.items} keyOf={(n: any) => n.id} render={(n: any) => (
            <Row left={<Dot icon="megaphone" hue={n.expired ? 'navy' : 'violet'} size={36} />} title={n.title}
              sub={<View style={{ gap: 4 }}><Text style={{ color: C.mute, fontSize: 13 }} numberOfLines={3}>{n.body}</Text><View style={{ flexDirection: 'row', gap: 6 }}>{n.expired ? <Pill text="Ended" /> : n.expires_on ? <Pill text={`Until ${dshort(n.expires_on)}`} t="info" /> : null}</View></View>}
              right={<View style={{ flexDirection: 'row', gap: 14 }}>
                <Pressable hitSlop={8} onPress={() => Share.share({ message: `📢 ${n.title}\n\n${n.body}` })}><Icon name="share-social-outline" size={19} color={C.ok} /></Pressable>
                <Pressable hitSlop={8} onPress={async () => { if (await ask('Delete this notice?', n.title, 'Delete')) { try { await api(`/pg/do/notice-delete/${n.id}`, { body: {} }); flash('Deleted.'); q.reload(); } catch (x: any) { flash(x.message, false); } } }}><Icon name="trash-outline" size={19} color={C.bad} /></Pressable>
              </View>} />
          )} /></Card> : <Empty icon="megaphone-outline" title="No notices yet" />}
        </>
      )}</Page>
    </>
  );
}
