import React, { useState } from 'react';
import { Image, Platform, Pressable, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Btn, Card, Chips, Dot, Empty, Field, H, Icon, List, Notice, Page, Row } from '../../components/ui';
import { DateField } from '../../components/pickers';
import { PgPick, usePgId } from '../../components/PgPick';
import { api } from '../../lib/api';
import { ask } from '../../lib/confirm';
import { useFlash } from '../../lib/flash';
import { useLoad } from '../../lib/useLoad';
import { C, Hue, dshort, inr, monthName, ymd } from '../../lib/theme';

const ICON: Record<string, [string, Hue]> = { groceries: ['cart', 'green'], salaries: ['people', 'blue'], rent: ['home', 'violet'], electricity: ['flash', 'amber'], water: ['water', 'sky'],
  internet: ['wifi', 'teal'], maintenance: ['build', 'orange'], cleaning: ['sparkles', 'pink'], repairs: ['hammer', 'red'], other: ['ellipsis-horizontal', 'navy'] };
const shift = (ym: string, n: number) => { const [y, m] = ym.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };

export default function Expenses() {
  const [month, setMonth] = useState(ymd(new Date()).slice(0, 7));
  const q = useLoad<any>('/pg/expenses', { month });
  const flash = useFlash();
  const [pg, setPg] = useState(usePgId());
  const [cat, setCat] = useState('groceries');
  const [amount, setAmount] = useState('');
  const [on, setOn] = useState(ymd(new Date()));
  const [note, setNote] = useState('');
  const [bill, setBill] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [busy, setBusy] = useState(false);
  const add = async () => {
    if (!(Number(amount) > 0)) { flash('Type the amount.', false); return; }
    const f = new FormData();
    f.append('pg', String(pg)); f.append('category', cat); f.append('amount', amount); f.append('spent_on', on); if (note) f.append('note', note);
    if (bill) {
      if (Platform.OS === 'web') f.append('bill', await (await fetch(bill.uri)).blob(), bill.fileName || 'bill.jpg');
      else f.append('bill', { uri: bill.uri, name: bill.fileName || 'bill.jpg', type: bill.mimeType || 'image/jpeg' } as any);
    }
    setBusy(true);
    try { const r = await api<any>(`/pg/do/expense?pg=${pg}`, { body: f }); flash(r.message); setAmount(''); setNote(''); setBill(null); q.reload(); }
    catch (e: any) { flash(e?.message || 'Could not save.', false); } finally { setBusy(false); }
  };
  return (
    <>
      <Stack.Screen options={{ title: 'Expenses' }} />
      <Page q={q}>{d => (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Btn small kind="line" icon="chevron-back" title="" onPress={() => setMonth(shift(month, -1))} />
            <Text style={{ flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '800', color: C.ink }}>{monthName(month)}</Text>
            <Btn small kind="line" icon="chevron-forward" title="" onPress={() => setMonth(shift(month, 1))} />
          </View>
          <Card style={{ borderLeftWidth: 5, borderLeftColor: C.warn }}>
            <Text style={{ color: C.mute, fontWeight: '600' }}>Spent in {monthName(month)}</Text>
            <Text style={{ fontSize: 28, fontWeight: '800', color: C.ink }}>{inr(d.total)}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
              {d.by_category.map((c: any) => <Text key={c.key} style={{ backgroundColor: C.navy50, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, fontSize: 12.5, color: C.ink2, overflow: 'hidden' }}>{c.label} {inr(c.amount)}</Text>)}
            </View>
          </Card>
          <Card>
            <H right={<Dot icon="add" hue="orange" size={32} />}>Add an expense</H>
            <View style={{ gap: 12, marginTop: 10 }}>
              <PgPick value={pg} onChange={setPg} />
              <Chips items={Object.entries(d.categories).map(([k, v]) => ({ key: k, label: v as string }))} value={cat} onChange={setCat} />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}><Field label="Amount (₹)" value={amount} onChangeText={setAmount} keyboardType="numeric" testID="examount" /></View>
                <View style={{ flex: 1 }}><DateField label="Spent on" value={on} onChange={setOn} /></View>
              </View>
              <Field label="Note" hint="optional" value={note} onChangeText={setNote} maxLength={190} placeholder="Vegetables for the week" />
              <Pressable onPress={async () => { const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 }); if (!r.canceled) setBill(r.assets[0]); }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.line2, borderRadius: 12, padding: 12 }}>
                {bill ? <Image source={{ uri: bill.uri }} style={{ width: 40, height: 40, borderRadius: 8 }} /> : <Icon name="camera-outline" size={22} color={C.mute} />}
                <Text style={{ flex: 1, color: C.ink2 }}>{bill ? 'Bill photo added' : 'Add a photo of the bill (optional)'}</Text>
              </Pressable>
              <Btn title="Save expense" icon="checkmark" onPress={add} busy={busy} testID="exsave" />
            </View>
          </Card>
          {d.items.length ? <Card><H sub={`${d.items.length} this month`}>Expenses</H><List items={d.items} keyOf={(e: any) => e.id} render={(e: any) => (
            <Row left={<Dot icon={(ICON[e.category] || ICON.other)[0]} hue={(ICON[e.category] || ICON.other)[1]} size={36} />} title={`${e.category_label} · ${inr(e.amount)}`}
              sub={[dshort(e.spent_on), e.note, e.staff].filter(Boolean).join(' · ')}
              right={<Pressable hitSlop={8} onPress={async () => { if (await ask('Delete this expense?', `${e.category_label} ${inr(e.amount)} on ${dshort(e.spent_on)}`, 'Delete')) { try { const r = await api<any>(`/pg/do/expense-delete/${e.id}`, { body: {} }); flash(r.message); q.reload(); } catch (x: any) { flash(x.message, false); } } }}><Icon name="trash-outline" size={18} color={C.bad} /></Pressable>} />
          )} /></Card> : <Empty icon="receipt-outline" title="No expenses this month" />}
          <Notice t="info" text="Expenses count in PG finance and the reports straight away." />
        </>
      )}</Page>
    </>
  );
}
