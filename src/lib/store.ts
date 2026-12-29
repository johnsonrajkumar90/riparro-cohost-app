import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// The sign-in token lives in the phone's secure storage (Keychain / Keystore). Web build (testing only): localStorage.
export const store = {
  async get(k: string): Promise<string | null> {
    if (Platform.OS === 'web') { try { return globalThis.localStorage?.getItem(k) ?? null; } catch { return null; } }
    return SecureStore.getItemAsync(k);
  },
  async set(k: string, v: string) {
    if (Platform.OS === 'web') { try { globalThis.localStorage?.setItem(k, v); } catch {} return; }
    await SecureStore.setItemAsync(k, v);
  },
  async del(k: string) {
    if (Platform.OS === 'web') { try { globalThis.localStorage?.removeItem(k); } catch {} return; }
    await SecureStore.deleteItemAsync(k);
  },
};
