import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Btn, Card, Chips, Field, H, Notice, Page } from '../../components/ui';
import { DateField } from '../../components/pickers';
import { PgPick, usePgId } from '../../components/PgPick';
import { api } from '../../lib/api';
import { useFlash } from '../../lib/flash';
import { useLoad } from '../../lib/useLoad';
import { C, inr, ymd } from '../../lib/theme';

/** Admit a resident: bed, rent, deposit, food plan, the student's details — and their email, so they can sign in to the app. */
export default function Admit() {
  const p = useLocalSearchParams<{ pg?: string; visit?: string }>();
  const [pg, setPg] = useState(Number(p.pg) || usePgId());
  const q = useLoad<any>('/pg/admit', { pg });
  const flash = useFlash();
  const [f, setF] = useState<Record<string, string>>({ move_in: ymd(new Date()), food_plan: 'included', deposit_paid: '0', deposit_method: 'cash', link_mypg: '1' });
  const set = (k: string) => (v: string) => setF(x => ({ ...x, [k]: v }));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    const d = q.data; if (!d) return;
    const bed = d.beds.find((b: any) => b.id === d.pick) || d.beds[0];
    setF(x => ({ ...x, bed_id: bed ? String(bed.id) : '', rent: bed ? String(Math.round(bed.rent)) : '', deposit: String(Math.round(d.pg.deposit)), notice_days: String(d.pg.notice_days) }));
  }, [q.data]);
  const save = async () => {
    setErr(null);
    if (!f.name?.trim() || !f.phone?.trim()) { setErr('Type the resident\'s name and mobile.'); return; }
    setBusy(true);
    try {
      const r = await api<any>(`/pg/admit?pg=${pg}`, { body: { ...f, pg_id: pg, food_charge: f.food_charge || 0, link_mypg: f.link_mypg === '1', visit_id: p.visit || undefined } });
      flash(r.message);
      router.replace((r.id ? `/pg/resident/${r.id}` : '/pg/residents') as any);
    } catch (e: any) { setErr(e?.message || 'Could not admit.'); } finally { setBusy(false); }
  };
  return (
    <>
      <Stack.Screen options={{ title: 'Admit resident' }} />
      <Page q={q} top={<PgPick value={pg} onChange={setPg} />}>{d => (
        <>
          {err ? <Notice t="bad" text={err} /> : null}
          <Card>
            <H sub={d.pg.title}>Bed and rent</H>
            <View style={{ gap: 12, marginTop: 10 }}>
              <Chips items={d.beds.map((b: any) => ({ key: String(b.id), label: `${b.label} · ${inr(b.rent)}${b.status === 'reserved' ? ' · reserved' : ''}` }))} value={f.bed_id || ''}
                onChange={k => { const b = d.beds.find((x: any) => String(x.id) === k); setF(x => ({ ...x, bed_id: k, rent: b ? String(Math.round(b.rent)) : x.rent })); }} />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}><DateField label="Move-in" value={f.move_in} onChange={set('move_in')} /></View>
                <View style={{ flex: 1 }}><Field label="Rent / month (₹)" value={f.rent || ''} onChangeText={set('rent')} keyboardType="numeric" /></View>
              </View>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}><Field label="Deposit (₹)" value={f.deposit || ''} onChangeText={set('deposit')} keyboardType="numeric" /></View>
                <View style={{ flex: 1 }}><Field label="Paid now (₹)" value={f.deposit_paid} onChangeText={set('deposit_paid')} keyboardType="numeric" /></View>
              </View>
              <Chips items={[{ key: 'cash', label: 'Cash' }, { key: 'upi', label: 'UPI' }, { key: 'bank', label: 'Bank' }]} value={f.deposit_method} onChange={set('deposit_method')} />
              <Field label="Notice period (days)" value={f.notice_days || ''} onChangeText={set('notice_days')} keyboardType="numeric" />
              <Text style={{ color: C.ink2, fontWeight: '600', fontSize: 13 }}>Food</Text>
              <Chips items={[{ key: 'included', label: 'Included in rent' }, { key: 'veg', label: 'Veg — extra' }, { key: 'nonveg', label: 'Non-veg — extra' }, { key: 'none', label: 'No food' }]} value={f.food_plan}
                onChange={k => setF(x => ({ ...x, food_plan: k, food_charge: k === 'veg' ? String(d.food.veg || '') : k === 'nonveg' ? String(d.food.nonveg || '') : '' }))} />
              {f.food_plan === 'veg' || f.food_plan === 'nonveg' ? <Field label="Food charge / month (₹)" value={f.food_charge || ''} onChangeText={set('food_charge')} keyboardType="numeric" /> : null}
            </View>
          </Card>
          <Card>
            <H>The resident</H>
            <View style={{ gap: 12, marginTop: 10 }}>
              <Field label="Name" value={f.name || ''} onChangeText={set('name')} maxLength={120} testID="aname" />
              <Field label="Mobile" value={f.phone || ''} onChangeText={set('phone')} keyboardType="phone-pad" testID="aphone" />
              <Field label="Email" hint="so they can sign in to the app" value={f.email || ''} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" testID="aemail" />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}><Field label="Guardian" hint="optional" value={f.guardian_name || ''} onChangeText={set('guardian_name')} /></View>
                <View style={{ flex: 1 }}><Field label="Guardian mobile" value={f.guardian_phone || ''} onChangeText={set('guardian_phone')} keyboardType="phone-pad" /></View>
              </View>
              <Field label="College" hint="optional" value={f.college || ''} onChangeText={set('college')} />
              <Text style={{ color: C.ink2, fontWeight: '600', fontSize: 13 }}>ID proof <Text style={{ color: C.mute, fontWeight: '400' }}>— last 4 characters only</Text></Text>
              <Chips items={Object.entries(d.id_types).map(([k, v]) => ({ key: k, label: v as string }))} value={f.id_type || ''} onChange={set('id_type')} />
              <Field label="Last 4 characters" value={f.id_last4 || ''} onChangeText={v => set('id_last4')(v.toUpperCase().slice(0, 4))} maxLength={4} autoCapitalize="characters" />
              <Btn small kind={f.link_mypg === '1' ? 'ok' : 'line'} icon={f.link_mypg === '1' ? 'checkbox' : 'square-outline'} title='Link "My PG" on triparro.com (by email)' onPress={() => set('link_mypg')(f.link_mypg === '1' ? '0' : '1')} />
            </View>
          </Card>
          <Btn title="Admit resident" icon="person-add" onPress={save} busy={busy} testID="admitsave" />
          <Notice t="info" text="With an email, the student can sign in to this app at once (Student? First time here) and see their room, rent and food menu." />
        </>
      )}</Page>
    </>
  );
}
