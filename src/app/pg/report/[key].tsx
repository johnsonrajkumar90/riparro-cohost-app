import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Btn, Card, Chips, Notice, Page } from '../../../components/ui';
import { useLoad } from '../../../lib/useLoad';
import { useFlash } from '../../../lib/flash';
import { canShareFiles, shareFile } from '../../../lib/share';
import { C, P } from '../../../lib/theme';

type Rep = { report: string; title: string; scope: string; months: number; head: string[]; rows: (string | number)[][]; totals: (string | number)[] | null };

/** One report as a table, with "Share PDF" / "Share Excel". */
export default function Report() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const [months, setMonths] = useState('12');
  const q = useLoad<Rep>(`/pg/reports/${key}`, { months, format: 'json' });
  const flash = useFlash();
  const [busy, setBusy] = useState('');
  const share = async (fmt: 'pdf' | 'csv') => {
    setBusy(fmt);
    try { await shareFile(`/pg/reports/${key}?format=${fmt}&months=${months}`, `pg-${key}.${fmt}`, fmt === 'pdf' ? 'application/pdf' : 'text/csv'); }
    catch (e: any) { flash(e?.message || 'Could not share.', false); } finally { setBusy(''); }
  };
  const monthly = ['occupancy', 'collections', 'expenses', 'profit', 'income', 'food', 'complaints', 'conversion'].includes(String(key));
  return (
    <>
      <Stack.Screen options={{ title: q.data?.title || 'Report' }} />
      <Page q={q}>{d => {
        const w = d.head.map((h, i) => Math.min(220, Math.max(90, Math.max(h.length, ...d.rows.slice(0, 50).map(r => String(r[i] ?? '').length)) * 8)));
        const num = (v: any) => /^[−-]?[₹\d]/.test(String(v));
        return (
          <>
            <Text style={{ color: C.mute }}>{d.scope}{monthly ? ` · last ${d.months} months` : ''} · {d.rows.length} row{d.rows.length === 1 ? '' : 's'}</Text>
            {monthly ? <Chips items={[{ key: '3', label: '3 months' }, { key: '6', label: '6 months' }, { key: '12', label: '12 months' }, { key: '24', label: '24 months' }]} value={months} onChange={setMonths} /> : null}
            {canShareFiles ? (
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Btn title="Share PDF" icon="document" style={{ flex: 1 }} busy={busy === 'pdf'} onPress={() => share('pdf')} testID="sharepdf" />
                <Btn title="Share Excel" icon="grid" kind="ok" style={{ flex: 1 }} busy={busy === 'csv'} onPress={() => share('csv')} />
              </View>
            ) : <Notice t="info" text="On your phone you can share this report as a PDF or Excel file." />}
            <Card style={{ padding: 0, overflow: 'hidden' }}>
              <ScrollView horizontal>
                <View>
                  <View style={{ flexDirection: 'row', backgroundColor: P.violet.fg }}>
                    {d.head.map((h, i) => <Text key={i} style={{ width: w[i], padding: 10, color: '#fff', fontWeight: '800', fontSize: 12.5, textAlign: i && num(d.rows[0]?.[i]) ? 'right' : 'left' }}>{h}</Text>)}
                  </View>
                  {d.rows.length ? d.rows.map((r, k) => (
                    <View key={k} style={{ flexDirection: 'row', backgroundColor: k % 2 ? '#faf8ff' : '#fff' }}>
                      {r.map((v, i) => <Text key={i} style={{ width: w[i], paddingHorizontal: 10, paddingVertical: 9, color: String(v).startsWith('−') ? C.bad : C.ink, fontSize: 13, textAlign: i && num(v) ? 'right' : 'left' }}>{String(v ?? '')}</Text>)}
                    </View>
                  )) : <Text style={{ padding: 16, color: C.mute }}>Nothing to show yet.</Text>}
                  {d.totals ? (
                    <View style={{ flexDirection: 'row', backgroundColor: P.violet.bg }}>
                      {d.totals.map((v, i) => <Text key={i} style={{ width: w[i], padding: 10, fontWeight: '800', color: P.violet.fg, fontSize: 13, textAlign: i && num(v) ? 'right' : 'left' }}>{String(v ?? '')}</Text>)}
                    </View>
                  ) : null}
                </View>
              </ScrollView>
            </Card>
          </>
        );
      }}</Page>
    </>
  );
}
