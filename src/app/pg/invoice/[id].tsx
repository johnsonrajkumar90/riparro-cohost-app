import React, { useState } from 'react';
import { Linking, Share, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { DateField } from '../../../components/pickers';
import { Btn, Card, Chips, Field, H, List, Notice, Page, Pill, Row, Sep, T } from '../../../components/ui';
import { api } from '../../../lib/api';
import { useAuth } from '../../../lib/auth';
import { STATUS_TONE } from '../../../lib/consts';
import { useFlash } from '../../../lib/flash';
import { useLoad } from '../../../lib/useLoad';
import { C, dlong, dshort, inr, monthName, ymd } from '../../../lib/theme';

const METHODS = [{ key: 'cash', label: 'Cash' }, { key: 'upi', label: 'UPI' }, { key: 'bank', label: 'Bank transfer' }, { key: 'other', label: 'Other' }];

export default function Invoice() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { can } = useAuth();
  const q = useLoad<any>(`/pg/invoices/${id}`);
  const flash = useFlash();
  const [f, setF] = useState<any>({ amount: '', method: 'upi', paid_on: ymd(new Date()), reference: '', note: '' });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: string) => (v: string) => setF((x: any) => ({ ...x, [k]: v }));
  const pay = async (balance: number) => {
    setBusy(true); setErrors({});
    try { const r = await api<any>(`/pg/invoices/${id}/pay`, { body: { ...f, amount: f.amount || balance, reference: f.reference || undefined, note: f.note || undefined } }); flash(r.message); setF((x: any) => ({ ...x, amount: '', reference: '', note: '' })); q.reload(); }
    catch (e: any) { setErrors(e.errors || {}); flash(e.message, false); } finally { setBusy(false); }
  };
  return (
    <>
      <Stack.Screen options={{ title: q.data ? `${monthName(q.data.invoice.period)} bill` : 'Bill' }} />
      <Page q={q}>{d => {
        const i = d.invoice; const open = !['paid', 'void', 'refunded'].includes(i.status);
        const lines = [['Rent', i.rent], ['Food', i.food], ['Electricity', i.electricity], [i.other_note ? `Other · ${i.other_note}` : 'Other', i.other], ['Late fee', i.late_fee], ['Discount', -i.discount]].filter(([, v]) => Number(v));
        return (
          <>
            <Card style={{ gap: 6 }}>
              <Pill text={i.status_label} t={STATUS_TONE[i.status]} />
              <Text style={{ fontSize: 20, fontWeight: '800', color: C.ink }}>{i.tenant}</Text>
              <T mute>{i.number} · {monthName(i.period)}{i.room ? ' · room ' + i.room : ''} · due {dlong(i.due_date)}</T>
              <Sep />
              {lines.map(([k, v]) => <Row key={k as string} title={<Text style={{ color: C.ink2 }}>{k as string}</Text>} right={<T>{inr(v as number)}</T>} />)}
              <Sep />
              <Row title="Total" right={<T b>{inr(i.total)}</T>} />
              <Row title="Paid" right={<T b style={{ color: C.ok }}>{inr(i.paid)}</T>} />
              {open ? <Row title="Still due" right={<T b style={{ color: C.bad }}>{inr(i.balance)}</T>} /> : null}
            </Card>
            {open && d.reminder ? <Btn kind="ok" icon="logo-whatsapp" title="Send a reminder" onPress={() => d.reminder.startsWith('http') ? Linking.openURL(d.reminder) : Share.share({ message: d.reminder })} /> : null}
            {open && can('payments') ? (
              <Card style={{ gap: 12 }}>
                <H sub="Money you received outside the app">Record a payment</H>
                <Field label="Amount ₹" value={f.amount} onChangeText={set('amount')} keyboardType="decimal-pad" placeholder={String(i.balance)} error={errors.amount?.[0]} testID="pay-amount" />
                <Chips items={METHODS} value={f.method} onChange={set('method')} />
                <DateField label="Paid on" value={f.paid_on} onChange={set('paid_on')} />
                {errors.paid_on ? <Text style={{ color: C.bad }}>{errors.paid_on[0]}</Text> : null}
                {f.method !== 'cash' ? <Field label="UTR / reference" value={f.reference} onChangeText={set('reference')} autoCapitalize="characters" error={errors.reference?.[0]} testID="pay-ref" /> : null}
                <Field label="Note" hint="optional" value={f.note} onChangeText={set('note')} />
                <Btn title={`Record ${inr(Number(f.amount) || i.balance)}`} icon="checkmark" busy={busy} onPress={() => pay(i.balance)} testID="pay-save" />
              </Card>
            ) : null}
            {!open ? <Notice t="ok" text="This bill is closed." /> : null}
            {d.payments.length ? <Card><H>Payments</H><List items={d.payments} keyOf={(p: any) => p.id} render={(p: any) => <Row title={inr(p.amount)} sub={`${p.method_label} · ${dshort(p.paid_on)}${p.reference ? ' · ' + p.reference : ''}${p.receipt ? ' · ' + p.receipt : ''}`} />} /></Card> : null}
          </>
        );
      }}</Page>
    </>
  );
}
