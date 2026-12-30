import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Card, Dot, H, Hero, Icon, List, Notice, Row, Screen, T } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { ask } from '../../lib/confirm';
import { C } from '../../lib/theme';

export default function More() {
  const { me, signOut, can } = useAuth();
  if (!me) return null;
  const links = [
    me.features.stays && { icon: 'stats-chart', hue: 'green', title: 'Finance & reports', sub: 'Commission, bookings value, payouts', to: '/finance' },
    me.user.role !== 'pg_staff' && { icon: 'map', hue: 'sky', title: 'Map', sub: 'Your stays, resorts and PGs on Google Maps', to: '/map' },
    me.features.stays && !me.user.admin && { icon: 'receipt', hue: 'orange', title: 'Bills to pay', sub: 'Pay your co-host\'s bills with Razorpay', to: '/bills' },
    me.features.pg && me.user.role !== 'pg_staff' && !me.user.admin && { icon: 'ribbon', hue: 'amber', title: 'PG plan & Sponsored', sub: 'Renew or upgrade with Razorpay', to: '/pg/plan' },
    me.features.pg && can('profit') && { icon: 'trending-up', hue: 'green', title: 'PG finance', sub: 'Collected, expenses, surplus', to: '/pg/finance' },
    me.features.pg && can('reports') && { icon: 'document-text', hue: 'navy', title: 'PG reports', sub: 'Share as PDF or Excel', to: '/pg/reports' },
    me.features.pg && can('residents') && { icon: 'people', hue: 'blue', title: 'Residents', sub: 'PG Manager', to: '/pg/residents' },
    me.features.pg && can('residents') && { icon: 'person-add', hue: 'red', title: 'Admit a resident', sub: 'Bed, rent, deposit, food', to: '/pg/admit' },
    me.features.pg && can('inbox') && { icon: 'mail-unread', hue: 'sky', title: 'TripArro inbox', sub: 'Visit and My PG requests', to: '/pg/inbox' },
    me.features.pg && can('expenses') && { icon: 'receipt', hue: 'orange', title: 'Expenses', sub: 'Add bills and spending', to: '/pg/expenses' },
    me.features.pg && can('notices') && { icon: 'megaphone', hue: 'violet', title: 'Notices', sub: 'Tell your residents', to: '/pg/notices' },
    me.features.pg && can('attendance') && { icon: 'checkmark-done', hue: 'teal', title: 'Roll call', sub: 'Tonight\'s attendance', to: '/pg/attendance' },
    me.features.pg && can('visitors') && { icon: 'person', hue: 'sky', title: 'Visitors', sub: 'Who is inside', to: '/pg/visitors' },
    me.features.pg && (can('payments') || can('invoices')) && { icon: 'wallet', hue: 'green', title: 'Rent', sub: 'Bills and payments', to: '/pg/rent' },
    me.features.pg && can('food') && { icon: 'fast-food', hue: 'orange', title: 'Food orders', sub: 'Orders from residents', to: '/pg/food-orders' },
    me.features.pg && can('food') && { icon: 'restaurant', hue: 'pink', title: 'Kitchen', sub: 'How many to cook', to: '/pg/kitchen' },
    me.features.pg && (can('complaints') || can('complaints_own')) && { icon: 'construct', hue: 'violet', title: 'Complaints', sub: 'Repairs and issues', to: '/pg/complaints' },
  ].filter(Boolean) as any[];
  links.unshift({ icon: 'calendar', hue: 'violet', title: 'Month calendar', sub: me.features.stays ? 'Bookings, blocks' + (me.features.pg ? ', PG move-ins and rent' : '') : 'Move-ins, move-outs and rent due', to: '/calendar' });
  return (
    <Screen>
      <Hero title={me.user.name} sub={me.user.email}>
        <View style={{ flexDirection: 'row', marginTop: 12 }}><Text style={{ backgroundColor: 'rgba(255,255,255,.18)', color: '#fff', fontWeight: '700', fontSize: 12.5, borderRadius: 999, paddingHorizontal: 11, paddingVertical: 5, overflow: 'hidden' }}>
          {me.user.admin ? 'TripArro admin' : me.user.role === 'pg_staff' ? `PG staff${me.user.staff_role ? ' · ' + me.user.staff_role : ''}` : [me.features.stays && 'Host / co-host', me.features.pg && 'PG owner'].filter(Boolean).join(' · ')}</Text></View>
      </Hero>
      {me.plan ? <Notice t={me.plan.open ? (me.plan.trial ? 'warn' : 'ok') : 'bad'} text={me.plan.open ? `PG plan: ${me.plan.name || 'active'}${me.plan.trial ? ' (free trial)' : ''}` : 'Your PG plan has ended. Subscribe to use PG Manager again.'} /> : null}
      {links.length ? <Card style={{ paddingVertical: 4 }}><List items={links} keyOf={l => l.to} render={l => <Row left={<Dot icon={l.icon} hue={l.hue} size={38} />} title={l.title} sub={l.sub} onPress={() => router.push(l.to)} />} /></Card> : null}
      <Card style={{ paddingVertical: 4 }}><Row left={<Dot icon="notifications" hue="red" size={38} />} title="Alerts" sub="Push alerts on this phone, test, devices" onPress={() => router.push('/alerts' as any)} testID="alerts-link" /></Card>
      <Card style={{ paddingVertical: 4 }}>
        <Row left={<Icon name="log-out-outline" size={22} color={C.bad} />} title={<Text style={{ color: C.bad, fontWeight: '700', fontSize: 15 }}>Sign out</Text>} testID="signout"
          onPress={async () => { if (await ask('Sign out?', 'You can sign in again with the same email and password.', 'Sign out')) await signOut(); }} />
      </Card>
      <T mute style={{ textAlign: 'center' }}>TripArro Smart Service app 1.4.1 · Smart Service {me.version}</T>
    </Screen>
  );
}
