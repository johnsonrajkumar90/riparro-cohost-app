import React from 'react';
import { Tabs } from 'expo-router/tabs';
import { Icon } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { C } from '../../lib/theme';

export default function TabsLayout() {
  const { me } = useAuth();
  const stays = !!me?.features.stays;
  const pg = !!me?.features.pg;
  const ic = (name: any) => ({ color, size }: { color: any; size: number }) => <Icon name={name} size={size - 2} color={color as string} />;
  return (
    <Tabs screenOptions={{ headerStyle: { backgroundColor: C.navy8 }, headerTintColor: '#fff', headerTitleStyle: { fontWeight: '700' },
      tabBarActiveTintColor: C.red, tabBarInactiveTintColor: C.mute, tabBarStyle: { borderTopColor: C.line }, tabBarLabelStyle: { fontWeight: '600' } }}>
      <Tabs.Screen name="index" options={{ title: stays ? 'Today' : 'PG Manager', tabBarLabel: 'Today', tabBarIcon: ic('today-outline') }} />
      <Tabs.Screen name="bookings" options={{ title: 'Bookings', tabBarIcon: ic('calendar-outline'), href: stays ? undefined : null }} />
      <Tabs.Screen name="enquiries" options={{ title: 'Enquiries', tabBarIcon: ic('call-outline'), href: stays ? undefined : null }} />
      <Tabs.Screen name="pg" options={{ title: 'PG Manager', tabBarLabel: 'PG', tabBarIcon: ic('bed-outline'), href: stays && pg ? undefined : null }} />
      <Tabs.Screen name="more" options={{ title: 'More', tabBarIcon: ic('menu-outline') }} />
    </Tabs>
  );
}
