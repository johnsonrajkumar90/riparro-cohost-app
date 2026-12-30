import React from 'react';
import { Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Card, Dot, Grid, H, Notice, Page, Row, Stat } from '../../components/ui';
import { useLoad } from '../../lib/useLoad';
import { C, P, inr } from '../../lib/theme';

type Rep = { head: string[]; rows: string[][]; totals: string[] | null };
const money = (s: string) => Number(String(s).replace(/[^\d.−-]/g, '').replace('−', '-')) || 0;

/** PG finance: collected, expenses and operating surplus for 6 months, with a bar chart, and shortcuts to expenses and reports. */
export default function PgFinance() {
  const q = useLoad<Rep>('/pg/reports/profit', { months: 6, format: 'json' });
  return (
    <>
      <Stack.Screen options={{ title: 'PG finance' }} />
      <Page q={q}>{d => {
        const rows = d.rows.map(r => ({ m: r[0], inc: money(r[1]), exp: money(r[2]), net: money(r[3]) }));
        const cur = rows[rows.length - 1] || { m: '', inc: 0, exp: 0, net: 0 };
        const max = Math.max(1, ...rows.map(r => Math.max(r.inc, r.exp)));
        const tot = rows.reduce((a, r) => ({ inc: a.inc + r.inc, exp: a.exp + r.exp, net: a.net + r.net }), { inc: 0, exp: 0, net: 0 });
        return (
          <>
            <Text style={{ color: C.mute }}>{cur.m} so far</Text>
            <Grid>
              <Stat label="Collected" value={inr(cur.inc)} hue="green" icon="cash" />
              <Stat label="Expenses" value={inr(cur.exp)} hue="orange" icon="receipt" />
            </Grid>
            <Card style={{ borderLeftWidth: 5, borderLeftColor: cur.net >= 0 ? C.ok : C.bad }}>
              <Text style={{ color: C.mute, fontWeight: '600' }}>Operating surplus this month</Text>
              <Text style={{ fontSize: 28, fontWeight: '800', color: cur.net >= 0 ? C.ok : C.bad }}>{cur.net < 0 ? '−' : ''}{inr(Math.abs(cur.net))}</Text>
            </Card>
            <Card>
              <H sub="Collected vs expenses">Last 6 months</H>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 150, gap: 10, marginTop: 14 }}>
                {rows.map(r => (
                  <View key={r.m} style={{ flex: 1, alignItems: 'center' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 128 }}>
                      <View style={{ width: 11, height: Math.max(2, (r.inc / max) * 128), backgroundColor: P.green.fg, borderRadius: 4 }} />
                      <View style={{ width: 11, height: Math.max(2, (r.exp / max) * 128), backgroundColor: P.orange.fg, borderRadius: 4 }} />
                    </View>
                    <Text style={{ fontSize: 11, color: C.mute, marginTop: 4 }}>{r.m.split(' ')[0]}</Text>
                  </View>
                ))}
              </View>
              <View style={{ flexDirection: 'row', gap: 14, marginTop: 10 }}>
                <Text style={{ color: P.green.fg, fontWeight: '700', fontSize: 12 }}>■ Collected {inr(tot.inc)}</Text>
                <Text style={{ color: P.orange.fg, fontWeight: '700', fontSize: 12 }}>■ Expenses {inr(tot.exp)}</Text>
              </View>
            </Card>
            <Card style={{ paddingVertical: 4 }}>
              <Row left={<Dot icon="receipt" hue="orange" size={38} />} title="Expenses" sub="Add and see this month's spending" onPress={() => router.push('/pg/expenses' as any)} />
              <Row left={<Dot icon="wallet" hue="green" size={38} />} title="Rent & payments" sub="Bills, dues and payments" onPress={() => router.push('/pg/rent' as any)} />
              <Row left={<Dot icon="document-text" hue="violet" size={38} />} title="Reports" sub="Income statement, collections, dues… share as PDF" onPress={() => router.push('/pg/reports' as any)} />
            </Card>
            <Notice t="info" text="Surplus = rent and other income collected minus operating expenses (not deposits)." />
          </>
        );
      }}</Page>
    </>
  );
}
