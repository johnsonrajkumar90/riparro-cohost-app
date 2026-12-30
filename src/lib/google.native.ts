import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { GoogleSignin, isErrorWithCode, statusCodes } from '@react-native-google-signin/google-signin';

// "Continue with Google": the phone's Google account picker (no web page). Smart Service checks the ID token on the server.
// Android: needs an Android OAuth client (package com.triparro.cohost + the upload key's and Play signing key's SHA-1)
// in the same Google Cloud project as the web client ID. iPhone: needs the iOS client ID at build time (GOOGLE_IOS_CLIENT_ID).
export const googleSupported = Platform.OS === 'android' || !!(Constants.expoConfig?.extra as any)?.googleIos;

export async function googleIdToken(cfg: { web_client_id: string; ios_client_id?: string | null }): Promise<string | null> {
  GoogleSignin.configure({ webClientId: cfg.web_client_id, iosClientId: cfg.ios_client_id || (Constants.expoConfig?.extra as any)?.googleIos || undefined, scopes: ['email', 'profile'] });
  try {
    if (Platform.OS === 'android') await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    try { await GoogleSignin.signOut(); } catch {} // always show the account picker, so another account can be chosen
    const r = await GoogleSignin.signIn();
    if (r.type !== 'success') return null;
    if (!r.data.idToken) throw new Error('Google did not send a sign-in. Please try again.');
    return r.data.idToken;
  } catch (e: any) {
    if (isErrorWithCode(e)) {
      if (e.code === statusCodes.SIGN_IN_CANCELLED) return null;
      if (e.code === statusCodes.IN_PROGRESS) return null;
      if (e.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) throw new Error('Google Play services are missing or out of date on this phone.');
      if (String(e.code) === '10' || /DEVELOPER_ERROR/i.test(String(e.message))) throw new Error('Google sign-in is not set up for this app yet. Sign in with email and password.');
    }
    throw new Error(e?.message || 'Google sign-in did not work. Please try again.');
  }
}
