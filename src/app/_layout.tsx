import React, { useEffect } from 'react';
import { Stack, router, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../lib/auth';
import { FlashProvider } from '../lib/flash';
import { Loading } from '../components/ui';
import { C } from '../lib/theme';
import { appRoute } from '../lib/links';
import { onAlertOpened } from '../lib/push';

function Gate() {
  const { ready, me } = useAuth();
  const seg = useSegments();
  useEffect(() => {
    if (!ready) return;
    const atLogin = seg[0] === 'login' || seg[0] === 'forgot'; // signed-out screens
    const student = !!me?.features.student; // students (residents) get their own tabs under /student
    if (!me && !atLogin) router.replace('/login');
    else if (me && atLogin) router.replace(student ? '/student' : '/');
    else if (me && student && seg[0] !== 'student') router.replace('/student');
    else if (me && !student && seg[0] === 'student') router.replace('/');
  }, [ready, me, seg]);

  // tapping an alert opens the matching screen
  useEffect(() => {
    return onAlertOpened(url => router.push(appRoute(url) as any));
  }, []);

  if (!ready) return <Loading />;
  return (
    <Stack screenOptions={{ headerStyle: { backgroundColor: C.navy8 }, headerTintColor: '#fff', headerTitleStyle: { fontWeight: '700' }, contentStyle: { backgroundColor: C.bg } }}>
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="forgot" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="student" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function Root() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <FlashProvider>
          <StatusBar style="light" />
          <Gate />
        </FlashProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
