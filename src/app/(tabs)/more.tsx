import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Card, H, Icon, List, Notice, Row, Screen, T } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { ask } from '../../lib/confirm';
import { C } from '../../lib/theme';

export default function More() {
  const { me, signOut, can } = useAuth();
  if (!me) return null;
  const links = [
    me.features.stays && { icon: 'stats-chart-outline', title: 'Finance & reports', sub: 'Commission, bookings value, payouts', to: '/finance' },
    me.user.role !== 'pg_staff' && { icon: 'map-outline', title: 'Map', sub: 'Your stays, resorts and PGs on Google Maps', to: '/map' },
    me.features.stays && !me.user.admin && { icon: 'receipt-outline', title: 'Bills to pay', sub: 'Pay your co-host\'s bills with Razorpay', to: '/bills' },
    me.features.pg && me.user.role !== 'pg_staff' && !me.user.admin && { icon: 'ribbon-outline', title: 'PG plan & Sponsored', sub: 'Renew or upgrade with Razorpay', to: '/pg/plan' },
    me.features.pg && can('residents') && { icon: 'people-outline', title: 'Residents', sub: 'PG Manager', to: '/pg/residents' },
    me.features.pg && (can('payments') || can('invoices')) && { icon: 'wallet-outline', title: 'Rent', sub: 'Bills and payments', to: '/pg/rent' },
    me.features.pg && can('food') && { icon: 'fast-food-outline', title: 'Food orders', sub: 'Orders from residents', to: '/pg/food-orders' },
    me.features.pg && can('food') && { icon: 'restaurant-outline', title: 'Kitchen', sub: 'How many to cook', to: '/pg/kitchen' },
    me.features.pg && (can('complaints') || can('complaints_own')) && { icon: 'construct-outline', title: 'Complaints', sub: 'Repairs and issues', to: '/pg/complaints' },
  ].filter(Boolean) as any[];
  return (
    <Screen>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: C.navy8, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#fff', fontWeight: '800', fontSize: 18 }}>{me.user.name.slice(0, 1).toUpperCase()}</Text></View>
        <View style={{ flex: 1 }}><T b size={16}>{me.user.name}</T><T mute>{me.user.email}</T><T mute>{me.user.admin ? 'TripArro admin' : me.user.role === 'pg_staff' ? `PG staff${me.user.staff_role ? ' · ' + me.user.staff_role : ''}` : [me.features.stays && 'Host / co-host', me.features.pg && 'PG owner'].filter(Boolean).join(' · ')}</T></View>
      </Card>
      {me.plan ? <Notice t={me.plan.open ? (me.plan.trial ? 'warn' : 'ok') : 'bad'} text={me.plan.open ? `PG plan: ${me.plan.name || 'active'}${me.plan.trial ? ' (free trial)' : ''}` : 'Your PG plan has ended. Subscribe to use PG Manager again.'} /> : null}
      {links.length ? <Card style={{ paddingVertical: 4 }}><List items={links} keyOf={l => l.to} render={l => <Row left={<Icon name={l.icon} size={22} color={C.red} />} title={l.title} sub={l.sub} onPress={() => router.push(l.to)} />} /></Card> : null}
      <Card style={{ paddingVertical: 4 }}><Row left={<Icon name="notifications-outline" size={22} color={C.red} />} title="Alerts" sub="Push alerts on this phone, test, devices" onPress={() => router.push('/alerts' as any)} testID="alerts-link" /></Card>
      <Card style={{ paddingVertical: 4 }}>
        <Row left={<Icon name="log-out-outline" size={22} color={C.bad} />} title={<Text style={{ color: C.bad, fontWeight: '700', fontSize: 15 }}>Sign out</Text>} testID="signout"
          onPress={async () => { if (await ask('Sign out?', 'You can sign in again with the same email and password.', 'Sign out')) await signOut(); }} />
      </Card>
      <T mute style={{ textAlign: 'center' }}>TripArro Co host app 1.1.0 · Co host {me.version}</T>
    </Screen>
  );
}
