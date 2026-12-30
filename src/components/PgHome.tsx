import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Btn, Card, Chips, Dot, Empty, Grid, H, Icon, List, Notice, Page, Pill, Row, Stat } from './ui';
import { useAuth } from '../lib/auth';
import { useLoad } from '../lib/useLoad';
import { C, Hue, dshort, inr } from '../lib/theme';
import { appRoute } from '../lib/links';

/** PG Manager home: beds, money due, today's work and shortcuts — the website's PG desk. */
export function PgHome() {
  const { me, pg, setPg, can } = useAuth();
  const q = useLoad<any>('/pg', { pg: pg || undefined });
  const tiles = [
    can('residents') && { icon: 'people', label: 'Residents', to: '/pg/residents', hue: 'blue' },
    (can('payments') || can('invoices')) && { icon: 'wallet', label: 'Rent', to: '/pg/rent', hue: 'green' },
    can('food') && { icon: 'fast-food', label: 'Food orders', to: '/pg/food-orders', badge: q.data?.food_new, hue: 'orange' },
    can('food') && { icon: 'restaurant', label: 'Kitchen', to: '/pg/kitchen', hue: 'pink' },
    (can('complaints') || can('complaints_own')) && { icon: 'construct', label: 'Complaints', to: '/pg/complaints', badge: q.data?.complaints, hue: 'violet' },
    can('residents') && { icon: 'person-add', label: 'Admit', to: '/pg/admit', hue: 'red' },
    can('inbox') && { icon: 'mail-unread', label: 'Inbox', to: '/pg/inbox', hue: 'sky' },
    can('attendance') && { icon: 'checkmark-done', label: 'Roll call', to: '/pg/attendance', hue: 'teal' },
    can('visitors') && { icon: 'person', label: 'Visitors', to: '/pg/visitors', hue: 'sky' },
    can('notices') && { icon: 'megaphone', label: 'Notices', to: '/pg/notices', hue: 'violet' },
    can('expenses') && { icon: 'receipt', label: 'Expenses', to: '/pg/expenses', hue: 'orange' },
    can('profit') && { icon: 'trending-up', label: 'Finance', to: '/pg/finance', hue: 'green' },
    can('reports') && { icon: 'document-text', label: 'Reports', to: '/pg/reports', hue: 'navy' },
    { icon: 'calendar', label: 'Calendar', to: '/calendar', hue: 'teal' },
    me && me.user.role !== 'pg_staff' && !me.user.admin && { icon: 'ribbon', label: 'Plan & pay', to: '/pg/plan', hue: 'amber' },
  ].filter(Boolean) as { icon: any; label: string; to: string; badge?: number; hue: Hue }[];

  if (me?.plan && !me.plan.open && me.user.role !== 'pg_staff' && !me.user.admin) return (
    <View style={{ padding: 16, gap: 12 }}>
      <Notice t="bad" text="Your PG plan has ended. Renew it to use PG Manager again — your data is kept." />
      <Btn title="See plans and pay" icon="card-outline" onPress={() => router.push('/pg/plan' as any)} />
    </View>
  );
  return (
    <Page q={q}>{d => (
      <>
        {me && me.pgs.length > 1 ? <Chips items={[{ key: '0', label: 'All my PGs' }, ...me.pgs.map(p => ({ key: String(p.id), label: p.title }))]} value={String(pg)} onChange={k => setPg(Number(k))} /> : null}
        {me?.plan?.trial ? <Card onPress={me.user.role !== 'pg_staff' ? () => router.push('/pg/plan' as any) : undefined}><Notice t="warn" text="Free trial: students' contact details stay hidden until you subscribe. Tap to see plans." /></Card> : null}
        <Grid>
          {tiles.map(t => (
            <Card key={t.to} onPress={() => router.push(t.to as any)} style={{ width: 104, alignItems: 'center', gap: 6, paddingVertical: 14, paddingHorizontal: 6 }} testID={`tile-${t.label}`}>
              <Dot icon={t.icon} hue={t.hue} size={44} />
              <Text style={{ fontWeight: '700', color: C.ink, fontSize: 13, textAlign: 'center' }}>{t.label}</Text>
              {t.badge ? <View style={{ position: 'absolute', top: 8, right: 8, backgroundColor: C.red, borderRadius: 999, paddingHorizontal: 6 }}><Text style={{ fontSize: 11, fontWeight: '800', color: '#fff' }}>{t.badge}</Text></View> : null}
            </Card>
          ))}
        </Grid>
        <Grid>
          <Stat label="Residents now" value={d.active} hue="blue" icon="people" />
          <Stat label="Beds free" value={`${d.beds?.vacant ?? 0} / ${d.beds?.total ?? 0}`} hue="teal" icon="bed" />
          {d.beds?.total ? <Stat label="Occupancy" value={`${Math.round(((d.beds.occupied + d.beds.reserved) / d.beds.total) * 100)}%`} hue="violet" icon="pie-chart" /> : null}
          {d.kpis ? <Stat label="Collected this month" value={inr(d.kpis.collected)} hue="green" icon="cash" /> : null}
          <Stat label="Open complaints" value={d.complaints} hue={d.complaints ? 'orange' : 'navy'} icon="construct" />
        </Grid>
        {d.not_set_up?.length ? <Notice t="warn" text={`${d.not_set_up.length} PG not set up yet — add its rooms and beds on triparro.com and sync.`} /> : null}
        {d.overdue.length || d.due_today.length ? (
          <Card>
            <H sub="Rent bills overdue or due today">Money to collect</H>
            <List items={[...d.overdue, ...d.due_today]} keyOf={(i: any) => i.id} render={(i: any) => (
              <Row onPress={() => router.push(`/pg/invoice/${i.id}` as any)} title={i.tenant || 'Resident'} sub={`${i.number || 'Bill'} · due ${dshort(i.due_date)}${i.room ? ' · room ' + i.room : ''}`}
                right={<View style={{ alignItems: 'flex-end', gap: 3 }}><Text style={{ fontWeight: '800' }}>{inr(i.balance)}</Text><Pill text={i.status_label} t={i.status === 'overdue' ? 'bad' : 'warn'} /></View>} />
            )} />
          </Card>
        ) : null}
        {d.moving_in.length || d.moving_out.length ? (
          <Card>
            <H>This week</H>
            <List items={[...d.moving_in.map((t: any) => ({ ...t, w: 'in' })), ...d.moving_out.map((t: any) => ({ ...t, w: 'out' }))]} keyOf={(t: any) => t.w + t.id} render={(t: any) => (
              <Row onPress={() => router.push(`/pg/resident/${t.id}` as any)} title={t.name} sub={t.w === 'in' ? `Moving in ${dshort(t.move_in, true)}` : `Leaving ${dshort(t.leaving_on, true)}`}
                right={<Pill text={t.w === 'in' ? 'Moving in' : 'Leaving'} t={t.w === 'in' ? 'ok' : 'warn'} />} />
            )} />
          </Card>
        ) : null}
        {d.insights?.length ? <Card><H>Tips for your PG</H><List items={d.insights.slice(0, 5).map((x: any, i: number) => ({ i, text: Array.isArray(x) ? x[1] : String(x), to: Array.isArray(x) ? appRoute(x[2]) : '/pg' }))} keyOf={(x: any) => x.i}
          render={(x: any) => <Row title={<Text style={{ color: C.ink2 }}>{x.text}</Text>} onPress={() => router.push(x.to as any)} />} /></Card> : null}
        {!tiles.length ? <Empty title="Nothing to show" text="Your account has no PG permissions yet. Ask the PG owner." /> : null}
      </>
    )}</Page>
  );
}
