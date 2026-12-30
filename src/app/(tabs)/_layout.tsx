import React from 'react';
import { View } from 'react-native';
import { Tabs } from 'expo-router/tabs';
import { Icon } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { C, P, Hue } from '../../lib/theme';

export default function TabsLayout() {
  const { me, can } = useAuth();
  const stays = !!me?.features.stays;
  const pg = !!me?.features.pg;
  const pgFirst = me?.home === 'pg'; // PG owners: PG Manager is the first tab
  // each tab has its own colour; the chosen tab gets a soft pill behind its icon
  const ic = (name: string, hue: Hue) => ({ focused }: { focused: boolean }) => (
    <View style={{ paddingHorizontal: 12, borderRadius: 999, height: 24, justifyContent: 'center', backgroundColor: focused ? P[hue].bg : 'transparent' }}>
      <Icon name={(focused ? name : name + '-outline') as any} size={19} color={focused ? P[hue].fg : C.mute} />
    </View>
  );
  const tint = (hue: Hue) => ({ tabBarActiveTintColor: P[hue].fg });
  return (
    <Tabs screenOptions={{ headerStyle: { backgroundColor: C.navy8 }, headerTintColor: '#fff', headerTitleStyle: { fontWeight: '700' },
      tabBarInactiveTintColor: C.mute, tabBarStyle: { borderTopColor: C.line }, tabBarLabelStyle: { fontWeight: '700' } }}>
      <Tabs.Screen name="index" options={{ title: pgFirst || !stays ? 'PG Manager' : 'Today', tabBarLabel: pgFirst || !stays ? 'PG' : 'Today', tabBarIcon: ic(pgFirst || !stays ? 'bed' : 'today', pgFirst || !stays ? 'teal' : 'red'), ...tint(pgFirst || !stays ? 'teal' : 'red') }} />
      <Tabs.Screen name="bookings" options={{ title: 'Bookings', tabBarIcon: ic('bookmarks', 'blue'), href: stays ? undefined : null, ...tint('blue') }} />
      <Tabs.Screen name="calendar" options={{ title: 'Calendar', tabBarIcon: ic('calendar', 'violet'), href: stays || pg ? undefined : null, ...tint('violet') }} />
      <Tabs.Screen name="enquiries" options={{ title: 'Enquiries', tabBarIcon: ic('call', 'orange'), href: stays || (pg && can('enquiries')) ? undefined : null, ...tint('orange') }} />
      <Tabs.Screen name="pg" options={{ title: pgFirst ? 'Stays' : 'PG Manager', tabBarLabel: pgFirst ? 'Stays' : 'PG', tabBarIcon: ic(pgFirst ? 'home' : 'bed', pgFirst ? 'red' : 'teal'), href: stays && pg ? undefined : null, ...tint(pgFirst ? 'red' : 'teal') }} />
      <Tabs.Screen name="more" options={{ title: 'More', tabBarIcon: ic('grid', 'navy'), ...tint('navy') }} />
    </Tabs>
  );
}
