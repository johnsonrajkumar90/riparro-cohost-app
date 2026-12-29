import React from 'react';
import { Linking, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Btn, Card, H, List, Page, Pill, Row, Sep, T } from '../../../components/ui';
import { STATUS_TONE } from '../../../lib/consts';
import { useLoad } from '../../../lib/useLoad';
import { C, dlong, dshort, inr, monthName } from '../../../lib/theme';

export default function Resident() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useLoad<any>(`/pg/residents/${id}`);
  return (
    <>
      <Stack.Screen options={{ title: q.data?.resident?.name || 'Resident' }} />
      <Page q={q}>{d => {
        const t = d.resident;
        const wa = t.phone ? `https://wa.me/${t.phone.replace(/\D/g, '').replace(/^(?=\d{10}$)/, '91')}` : null;
        return (
          <>
            <Card style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', gap: 6 }}><Pill text={t.status_label} t={STATUS_TONE[t.status]} />{t.on_triparro ? <Pill text="On TripArro" t="ind" /> : null}</View>
              <Text style={{ fontSize: 20, fontWeight: '800', color: C.ink }}>{t.name}</Text>
              <T mute>{d.pg.title} · {t.room ? `Room ${t.room}, bed ${t.bed}` : 'No bed'}</T>
              <Sep />
              <Row title="Rent" right={<T b>{inr(t.rent)} / month</T>} />
              <Row title="Deposit" right={<T b>{inr(t.deposit_paid)} of {inr(t.deposit)}</T>} />
              <Row title="Dues now" right={<T b style={{ color: t.dues > 0 ? C.bad : C.ok }}>{inr(t.dues)}</T>} />
              {t.credit > 0 ? <Row title="Advance credit" right={<T b>{inr(t.credit)}</T>} /> : null}
              <Row title="Moved in" right={<T b>{dlong(t.move_in)}</T>} />
              {t.leaving_on ? <Row title="Leaving" right={<T b>{dlong(t.leaving_on)}</T>} /> : null}
            </Card>
            {t.phone ? <View style={{ flexDirection: 'row', gap: 8 }}>
              <Btn style={{ flex: 1 }} kind="navy" icon="call" title="Call" onPress={() => Linking.openURL(`tel:${t.phone}`)} />
              {wa ? <Btn style={{ flex: 1 }} kind="ok" icon="logo-whatsapp" title="WhatsApp" onPress={() => Linking.openURL(wa)} /> : null}
            </View> : null}
            <Card>
              <H>Details</H>
              {[['Mobile', t.phone], ['Email', t.email], ['College', [t.college, t.course].filter(Boolean).join(' · ')], ['Guardian', [t.guardian_name, t.guardian_phone].filter(Boolean).join(' · ')],
                ['Emergency contact', t.emergency_contact], ['Blood group', t.blood_group], ['ID', t.id_type ? `${t.id_type}${t.id_last4 ? ' ·•••• ' + t.id_last4 : ''}` : null], ['Home address', t.home_address], ['Note', t.note]]
                .filter(([, v]) => v).map(([k, v]) => <Row key={k as string} title={k as string} sub={<Text selectable style={{ color: C.ink2 }}>{v as string}</Text>} />)}
            </Card>
            <Card>
              <H>Rent bills</H>
              {d.invoices.length ? <List items={d.invoices} keyOf={(i: any) => i.id} render={(i: any) => (
                <Row onPress={() => router.push(`/pg/invoice/${i.id}` as any)} title={monthName(i.period)} sub={`${i.number || ''} · due ${dshort(i.due_date)}`}
                  right={<View style={{ alignItems: 'flex-end', gap: 3 }}><Text style={{ fontWeight: '800' }}>{inr(i.total)}</Text><Pill text={i.status_label} t={STATUS_TONE[i.status]} /></View>} />
              )} /> : <T mute>No bills yet.</T>}
            </Card>
            {d.payments.length ? <Card><H>Payments</H><List items={d.payments} keyOf={(p: any) => p.id} render={(p: any) => (
              <Row title={inr(p.amount)} sub={`${p.kind_label} · ${p.method_label} · ${dshort(p.paid_on)}${p.receipt ? ' · ' + p.receipt : ''}`} />
            )} /></Card> : null}
          </>
        );
      }}</Page>
    </>
  );
}
