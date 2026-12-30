import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { getInitialNotification, getMessaging, getToken, onMessage, onNotificationOpenedApp, onTokenRefresh, requestPermission, AuthorizationStatus } from '@react-native-firebase/messaging';
import { api } from './api';
import { store } from './store';

// Alerts: the same Smart Service alerts as the website's browser alerts (new bookings, food orders, complaints, payments…).
// Smart Service sends them through Firebase (TripArro's Firebase project) to this phone — Android and iPhone.
// Android shows them on the "Smart Service alerts" channel; while the app is open they appear as a banner too.
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

const msg = () => getMessaging();
let wired = false;

/** Turn alerts on for this phone (asks for permission when `ask`). */
export async function pushOn(ask = false): Promise<{ on: boolean; why?: string }> {
  try {
    if ((await store.get('cohost.push.off')) === '1' && !ask) return { on: false, why: 'You turned alerts off.' };
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('cohost', { name: 'Smart Service alerts', importance: Notifications.AndroidImportance.HIGH, lightColor: '#D3122F', sound: 'default' });
      let perm = await Notifications.getPermissionsAsync();
      if (!perm.granted && (ask || perm.canAskAgain)) perm = await Notifications.requestPermissionsAsync();
      if (!perm.granted) return { on: false, why: 'Alerts are blocked for this app in the phone\'s settings.' };
    } else {
      const st = await requestPermission(msg());
      if (st !== AuthorizationStatus.AUTHORIZED && st !== AuthorizationStatus.PROVISIONAL) return { on: false, why: 'Alerts are blocked for this app in the iPhone\'s settings.' };
    }
    const token = await getToken(msg());
    await save(token);
    await store.del('cohost.push.off');
    if (!wired) {
      wired = true;
      onTokenRefresh(msg(), t => { save(t).catch(() => {}); });
      // app open: show the alert as a banner (Firebase doesn't while the app is in front)
      onMessage(msg(), async m => {
        await Notifications.scheduleNotificationAsync({
          content: { title: m.notification?.title || 'TripArro Smart Service', body: m.notification?.body || '', data: { url: (m.data as any)?.url || '' } },
          trigger: Platform.OS === 'android' ? { channelId: 'cohost' } as any : null,
        });
      });
    }
    return { on: true };
  } catch (e: any) {
    const m = String(e?.message || '');
    return { on: false, why: /No Firebase App|google-services|GoogleService/i.test(m) ? 'Alerts need the Firebase file in this build (see the README).' : m || 'Alerts could not be turned on.' };
  }
}

async function save(token: string) {
  await api('/push', { body: { token, platform: Platform.OS === 'ios' ? 'ios' : 'android', label: 'Smart Service app' } });
  await store.set('cohost.push.token', token);
}

export async function pushOff(keepChoice = false): Promise<string | undefined> {
  const t = (await store.get('cohost.push.token')) || undefined;
  if (t) { try { await api('/push', { body: { token: t, platform: Platform.OS === 'ios' ? 'ios' : 'android', off: true } }); } catch {} }
  await store.del('cohost.push.token');
  if (keepChoice) await store.set('cohost.push.off', '1');
  return t;
}

/** Opened from an alert: when the app was closed, or in the background. */
export function onAlertOpened(go: (url?: string) => void): () => void {
  const subs: (() => void)[] = [];
  try {
    getInitialNotification(msg()).then(m => { if (m) go((m.data as any)?.url); }).catch(() => {});
    subs.push(onNotificationOpenedApp(msg(), m => go((m.data as any)?.url)));
  } catch {}
  const s = Notifications.addNotificationResponseReceivedListener(r => go((r.notification.request.content.data as any)?.url));
  subs.push(() => s.remove());
  return () => subs.forEach(f => f());
}
