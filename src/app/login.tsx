import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Btn, Notice } from '../components/ui';
import { AuthInput, AuthShell, Or } from '../components/AuthShell';
import { useAuth } from '../lib/auth';
import { api } from '../lib/api';
import { googleIdToken, googleSupported } from '../lib/google';
import { C } from '../lib/theme';

type Opts = { google: { web_client_id: string; ios_client_id?: string | null } | null };

export default function Login() {
  const { signIn, signInGoogle } = useAuth();
  const q = useLocalSearchParams<{ email?: string; ok?: string }>();
  const [email, setEmail] = useState(q.email || '');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [gBusy, setGBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [opts, setOpts] = useState<Opts | null>(null);

  useEffect(() => { api<Opts>('/login/options').then(setOpts).catch(() => setOpts({ google: null })); }, []);
  useEffect(() => { if (q.email) setEmail(q.email); }, [q.email]);

  const go = async () => {
    if (!email.trim() || !password) { setErr('Enter your email and password.'); return; }
    setBusy(true); setErr(null);
    try { await signIn(email.trim(), password); } catch (e: any) { setErr(e?.message || 'Could not sign in.'); } finally { setBusy(false); }
  };
  const google = async () => {
    if (!opts?.google) return;
    setGBusy(true); setErr(null);
    try {
      const t = await googleIdToken(opts.google);
      if (t) await signInGoogle(t);
    } catch (e: any) { setErr(e?.message || 'Google sign-in did not work.'); } finally { setGBusy(false); }
  };
  const showGoogle = !!opts?.google && googleSupported;

  return (
    <AuthShell title="Sign in" sub="For hosts, PG owners, staff and students. Use your triparro.com account, or the login you were given.">
      {q.ok ? <View style={{ marginBottom: 14 }}><Notice t="ok" text={q.ok} /></View> : null}
      {err ? <View style={{ marginBottom: 14 }}><Notice t="bad" text={err} /></View> : null}

      {showGoogle ? <>
        <Pressable onPress={google} disabled={gBusy || busy} accessibilityRole="button" testID="google"
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, height: 52, borderRadius: 26, borderWidth: 1, borderColor: '#dadce0', backgroundColor: pressed ? '#f7f8fa' : '#fff', opacity: gBusy ? 0.7 : 1 })}>
          {gBusy ? <ActivityIndicator color={C.ink2} /> : <Image source={require('../../assets/google-g.png')} style={{ width: 20, height: 20 }} />}
          <Text style={{ color: '#1f1f1f', fontWeight: '600', fontSize: 15.5 }}>Continue with Google</Text>
        </Pressable>
        <Or text="or sign in with email" />
      </> : null}

      <View style={{ gap: 16 }}>
        <AuthInput label="Email" icon="mail-outline" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="username" placeholder="you@example.com" returnKeyType="next" testID="email" />
        <AuthInput label="Password" icon="lock-closed-outline" password value={password} onChangeText={setPassword} autoComplete="password" textContentType="password" placeholder="Your password" onSubmitEditing={go} returnKeyType="go" testID="password"
          right={<Pressable onPress={() => router.push({ pathname: '/forgot', params: email.trim() ? { email: email.trim() } : {} })} hitSlop={10} testID="forgot"><Text style={{ color: C.red, fontWeight: '700', fontSize: 13 }}>Forgot password?</Text></Pressable>} />
        <Btn title="Sign in" onPress={go} busy={busy} disabled={gBusy} testID="signin" style={{ height: 52, borderRadius: 14, marginTop: 4 }} />
      </View>

      <Pressable onPress={() => router.push({ pathname: '/forgot', params: { first: '1', ...(email.trim() ? { email: email.trim() } : {}) } })} testID="first"
        style={{ marginTop: 18, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, backgroundColor: '#fff4e5', borderWidth: 1, borderColor: '#fed7aa' }}>
        <Text style={{ fontSize: 22 }}>🎓</Text>
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#9a3412', fontWeight: '800' }}>Student? Your PG admitted you?</Text>
          <Text style={{ color: '#9a3412', fontSize: 12.5, marginTop: 2 }}>First time here — set a password with the email you gave your PG.</Text>
        </View>
        <Text style={{ color: '#9a3412', fontWeight: '800' }}>›</Text>
      </Pressable>

      <View style={{ marginTop: 14, padding: 14, borderRadius: 14, backgroundColor: C.navy50 }}>
        <Text style={{ color: C.ink2, fontSize: 12.5, lineHeight: 19 }}><Text style={{ fontWeight: '700' }}>Hosts, resort owners and PG owners:</Text> your triparro.com login works here, and your stays and PGs come with you.</Text>
        <Text style={{ color: C.mute, fontSize: 12.5, lineHeight: 19, marginTop: 4 }}>Co-hosts and PG staff: use the password you were given, or "Forgot password?". Students: your triparro.com login works too.</Text>
      </View>
    </AuthShell>
  );
}
