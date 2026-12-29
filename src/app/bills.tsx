import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Btn, Card, Empty, Grid, Notice, Page, Pill, Row, Stat, T } from '../components/ui';
import { ask } from '../lib/confirm';
import { useFlash } from '../lib/flash';
import { payWithRazorpay } from '../lib/razorpay';
import { useLoad } from '../lib/useLoad';
import { C, dlong, inr, monthName } from '../lib/theme';

const TONE: Record<string, string> = { running: 'info', due: 'warn', overdue: 'bad', paid: 'ok' };

/** Bills your co-host sends you (commission, ads, agent fees) — pay them with Razorpay. */
export default function Bills() {
  const q = useLoad<any>('/my-bills');
  const flash = useFlash();
  const [busy, setBusy] = useState<number | null>(null);
  const pay = async (b: any) => {
    if (!(await ask('Pay with Razorpay?', `${inr(b.balance, 2)} for ${b.number} — your co-host ${b.cohost || ''} is told straight away.`, 'Pay now'))) return;
    setBusy(b.id);
    const r = await payWithRazorpay(`/my-bills/${b.id}/razorpay-order`, `/my-bills/${b.id}/razorpay`);
    flash(r.message, r.ok); setBusy(null); q.reload();
  };
  return (
    <>
      <Stack.Screen options={{ title: 'Bills to pay' }} />
      <Page q={q}>{d => (
        <>
          <Grid><Stat label="Due now" value={inr(d.due)} t={d.due ? 'bad' : 'ok'} /></Grid>
          {!d.razorpay ? <Notice t="warn" text="Online payment in the app uses Razorpay, which TripArro hasn't set up. Pay your co-host by UPI or cash." /> : d.mode === 'test' ? <Notice text="Razorpay is in test mode: no real money is taken." /> : null}
          {d.items.length ? d.items.map((b: any) => (
            <Card key={b.id} style={{ gap: 6 }} testID={`bill-${b.id}`}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flex: 1 }}><Text style={{ fontWeight: '800', fontSize: 16, color: C.ink }}>{monthName(b.month)}</Text><T mute>{b.number}{b.cohost ? ' · ' + b.cohost : ''}</T></View>
                <Pill text={b.status_label} t={TONE[b.status] || 'muted'} />
              </View>
              {b.commission ? <Row title="Co-host commission" right={<T>{inr(b.commission, 2)}</T>} /> : null}
              {b.ads ? <Row title="TripArro advertising" right={<T>{inr(b.ads, 2)}</T>} /> : null}
              {b.agent ? <Row title="Agent fees" right={<T>{inr(b.agent, 2)}</T>} /> : null}
              <Row title="Total" right={<T b>{inr(b.total, 2)}</T>} />
              {b.status === 'paid' ? <T mute>Paid{b.paid_via ? ' · ' + b.paid_via : ''}</T> : b.status === 'running' ? <T mute>Still adding this month's bookings — pay once it's due.</T> : (
                <>
                  <T mute>Pay by {dlong(b.pay_by)}{b.claimed ? ' · you said you paid; your co-host will confirm' : ''}</T>
                  <Btn title={`Pay ${inr(b.balance, 2)}`} icon="card-outline" busy={busy === b.id} disabled={!d.razorpay || busy !== null} onPress={() => pay(b)} testID={`pay-bill-${b.id}`} />
                </>
              )}
            </Card>
          )) : <Empty icon="receipt-outline" title="No bills" text="Bills from your co-host show here." />}
        </>
      )}</Page>
    </>
  );
}
