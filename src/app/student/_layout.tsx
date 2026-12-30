import React from 'react';
import { View } from 'react-native';
import { Tabs } from 'expo-router/tabs';
import { Icon } from '../../components/ui';
import { C, P, Hue } from '../../lib/theme';

/** The students' app: their own PG — home, rent, food, help and more. */
export default function StudentTabs() {
  const ic = (name: string, hue: Hue) => ({ focused }: { focused: boolean }) => (
    <View style={{ paddingHorizontal: 12, borderRadius: 999, height: 24, justifyContent: 'center', backgroundColor: focused ? P[hue].bg : 'transparent' }}>
      <Icon name={(focused ? name : name + '-outline') as any} size={19} color={focused ? P[hue].fg : C.mute} />
    </View>
  );
  return (
    <Tabs screenOptions={{ headerStyle: { backgroundColor: C.navy8 }, headerTintColor: '#fff', headerTitleStyle: { fontWeight: '700' }, tabBarInactiveTintColor: C.mute, tabBarLabelStyle: { fontWeight: '700' } }}>
      <Tabs.Screen name="index" options={{ title: 'My PG', tabBarIcon: ic('home', 'red'), tabBarActiveTintColor: P.red.fg }} />
      <Tabs.Screen name="rent" options={{ title: 'Rent', tabBarIcon: ic('wallet', 'green'), tabBarActiveTintColor: P.green.fg }} />
      <Tabs.Screen name="food" options={{ title: 'Food', tabBarIcon: ic('fast-food', 'orange'), tabBarActiveTintColor: P.orange.fg }} />
      <Tabs.Screen name="help" options={{ title: 'Help', tabBarIcon: ic('construct', 'violet'), tabBarActiveTintColor: P.violet.fg }} />
      <Tabs.Screen name="more" options={{ title: 'More', tabBarIcon: ic('grid', 'navy'), tabBarActiveTintColor: P.navy.fg }} />
    </Tabs>
  );
}
