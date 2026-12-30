import React, { useEffect, useState } from 'react';
import { Image, Linking, Platform, Pressable, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';
import { Btn, Card, Chips, Dot, Empty, Field, H, Icon, List, Notice, Page, Pill, Row } from '../../components/ui';
import { DateField } from '../../components/pickers';
import { api } from '../../lib/api';
import { useFlash } from '../../lib/flash';
import { useStudent } from '../../lib/student';
import { C, P, dshort, inr, ymd } from '../../lib/theme';

const CLAIM: Record<string, [string, string]> = { pending: ['Waiting for your PG', 'warn'], verified: ['Confirmed', 'ok'], rejected: ['Not found', 'bad'] };

/** Rent: open bills, pay the PG by UPI, then tell the PG (with the UTR and an optional screenshot). Nothing is "paid" until the PG confirms. */
export default function StudentRent() {
  const q = useStudent();
  const flash = useFlash();
  const [bill, setBill] = useState<string>('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('upi');
  const [ref, setRef] = useState('');
  const [paidOn, setPaidOn] = useState(ymd(new Date()));
  const [shot, setShot] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const first = q.data?.open[0];
    if (first && !bill) { setBill(String(first.id)); setAmount(String(Math.round(first.balance))); }
  }, [q.data]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7, allowsEditing: false });
    if (!r.canceled && r.assets[0]) setShot(r.assets[0]);
  };
  const send = async () => {
    setErr(null);
    if (!bill) { setErr('Choose the bill you paid.'); return; }
    if (!(Number(amount) > 0)) { setErr('Type the amount you paid.'); return; }
    if (!ref.trim()) { setErr('Type the UPI or bank reference (UTR) so your PG can find the payment.'); return; }
    const f = new FormData();
    f.append('invoice_id', bill); f.append('amount', amount); f.append('method', method); f.append('reference', ref.trim()); f.append('paid_on', paidOn);
    if (shot) {
      if (Platform.OS === 'web') { const b = await (await fetch(shot.uri)).blob(); f.append('proof', b, shot.fileName || 'payment.jpg'); }
      else f.append('proof', { uri: shot.uri, name: shot.fileName || 'payment.jpg', type: shot.mimeType || 'image/jpeg' } as any);
    }
    setBusy(true);
    try {
      const r = await api<{ message: string }>('/student/claim', { body: f });
      flash(r.message); setRef(''); setShot(null); q.reload();
    } catch (e: any) { setErr(e?.message || 'Could not send.'); } finally { setBusy(false); }
  };

  return (
    <Page q={q}>{d => {
      const upiUrl = d.pg.upi ? `upi://pay?pa=${encodeURIComponent(d.pg.upi)}&pn=${encodeURIComponent(d.pg.title)}&am=${encodeURIComponent(amount || '')}&cu=INR&tn=${encodeURIComponent('Rent ' + (d.open.find(i => String(i.id) === bill)?.number || ''))}` : null;
      return (
        <>
          <Card style={{ borderLeftWidth: 5, borderLeftColor: d.due > 0 ? C.red : C.ok }}>
            <Text style={{ color: C.mute, fontWeight: '600' }}>To pay now</Text>
            <Text style={{ fontSize: 30, fontWeight: '800', color: d.due > 0 ? C.red : C.ok }}>{d.due > 0 ? inr(d.due) : 'All paid ✓'}</Text>
          </Card>
          {d.open.length ? (
            <Card><H sub="Bills from your PG">Open bills</H>
              <List items={d.open} keyOf={i => i.id} render={i => (
                <Row left={<Dot icon="document-text" hue={i.status === 'overdue' ? 'red' : 'amber'} size={36} />} title={`${i.number || 'Bill'}${i.period ? ' · ' + i.period : ''}`}
                  sub={`Due ${dshort(i.due_date)} · rent ${inr(i.rent)}${i.food ? ' · food ' + inr(i.food) : ''}${i.electricity ? ' · power ' + inr(i.electricity) : ''}${i.late_fee ? ' · late fee ' + inr(i.late_fee) : ''}`}
                  right={<View style={{ alignItems: 'flex-end', gap: 3 }}><Text style={{ fontWeight: '800' }}>{inr(i.balance)}</Text><Pill text={i.status_label} t={i.status === 'overdue' ? 'bad' : 'warn'} /></View>} />
              )} />
            </Card>
          ) : null}

          {d.open.length ? (
            <Card>
              <H sub="Pay your PG directly, then tell them below" right={<Dot icon="phone-portrait" hue="green" size={34} />}>Pay by UPI</H>
              {d.pg.upi ? (
                <View style={{ gap: 10, marginTop: 10 }}>
                  <Pressable onPress={async () => { await Clipboard.setStringAsync(d.pg.upi!); flash('UPI ID copied'); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: P.green.bg, borderRadius: 12, padding: 12 }} testID="copyupi">
                    <Text style={{ flex: 1, fontWeight: '800', color: P.green.fg, fontSize: 16 }} selectable>{d.pg.upi}</Text>
                    <Icon name="copy-outline" size={18} color={P.green.fg} /><Text style={{ color: P.green.fg, fontWeight: '700' }}>Copy</Text>
                  </Pressable>
                  {Platform.OS !== 'web' && upiUrl ? <Btn title={`Open a UPI app${amount ? ' · ' + inr(Number(amount)) : ''}`} kind="ok" icon="open-outline" onPress={() => Linking.openURL(upiUrl).catch(() => flash('No UPI app found on this phone. Copy the UPI ID instead.', false))} /> : null}
                </View>
              ) : <Notice t="info" text="Your PG hasn't added a UPI ID. Pay them as they tell you, then report it below." />}
            </Card>
          ) : null}

          {d.open.length ? (
            <Card>
              <H sub="Your PG checks it and confirms. Until then it shows as waiting." right={<Dot icon="paper-plane" hue="blue" size={34} />}>I've paid — tell my PG</H>
              <View style={{ gap: 12, marginTop: 10 }}>
                {err ? <Notice t="bad" text={err} /> : null}
                <Text style={{ color: C.ink2, fontWeight: '600', fontSize: 13 }}>Bill</Text>
                <Chips items={d.open.map(i => ({ key: String(i.id), label: `${i.number || 'Bill'} · ${inr(i.balance)}` }))} value={bill} onChange={k => { setBill(k); const i = d.open.find(x => String(x.id) === k); if (i) setAmount(String(Math.round(i.balance))); }} />
                <Field label="Amount paid" value={amount} onChangeText={setAmount} keyboardType="numeric" testID="amount" />
                <Chips items={[{ key: 'upi', label: 'UPI' }, { key: 'bank', label: 'Bank transfer' }]} value={method} onChange={setMethod} />
                <Field label="UPI / bank reference (UTR)" value={ref} onChangeText={setRef} autoCapitalize="characters" placeholder="12-digit UTR from your UPI app" testID="utr" />
                <DateField label="Paid on" value={paidOn} onChange={setPaidOn} />
                <Pressable onPress={pick} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.line2, borderRadius: 12, padding: 12 }} testID="shot">
                  {shot ? <Image source={{ uri: shot.uri }} style={{ width: 44, height: 44, borderRadius: 8 }} /> : <Icon name="image-outline" size={24} color={C.mute} />}
                  <Text style={{ flex: 1, color: C.ink2 }}>{shot ? 'Screenshot added · tap to change' : 'Add a screenshot of the payment (optional)'}</Text>
                </Pressable>
                <Btn title="Send to my PG" icon="send" onPress={send} busy={busy} testID="sendclaim" />
              </View>
            </Card>
          ) : null}

          {d.claims.length ? <Card><H>Payments you reported</H><List items={d.claims} keyOf={c => c.id} render={c => (
            <Row left={<Dot icon={c.status === 'verified' ? 'checkmark' : c.status === 'rejected' ? 'close' : 'time'} hue={c.status === 'verified' ? 'green' : c.status === 'rejected' ? 'red' : 'amber'} size={34} />}
              title={inr(c.amount)} sub={`${c.method.toUpperCase()} · ${c.reference} · ${dshort(c.paid_on)}${c.note ? ' · ' + c.note : ''}`} right={<Pill text={CLAIM[c.status][0]} t={CLAIM[c.status][1]} />} />
          )} /></Card> : null}
          {d.payments.length ? <Card><H sub="Recorded by your PG">Receipts</H><List items={d.payments} keyOf={p => p.id} render={p => (
            <Row left={<Dot icon="receipt" hue="teal" size={34} />} title={inr(p.amount)} sub={`${p.receipt_no} · ${p.kind === 'deposit' ? 'Deposit' : 'Rent'} · ${p.method.toUpperCase()} · ${dshort(p.paid_on)}`} />
          )} /></Card> : null}
          {!d.open.length && !d.payments.length ? <Empty icon="wallet-outline" title="No bills yet" text="Your PG's rent bills show up here." /> : null}
        </>
      );
    }}</Page>
  );
}
