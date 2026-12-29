import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Btn, Field, Notice } from '../components/ui';
import { useAuth } from '../lib/auth';
import { C } from '../lib/theme';

export default function Login() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const insets = useSafeAreaInsets();
  const go = async () => {
    if (!email.trim() || !password) { setErr('Enter your email and password.'); return; }
    setBusy(true); setErr(null);
    try { await signIn(email.trim(), password); } catch (e: any) { setErr(e?.message || 'Could not sign in.'); } finally { setBusy(false); }
  };
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: C.navy9 }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 22, paddingTop: insets.top + 30 }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 26 }}>
          <View style={{ backgroundColor: '#fff', borderRadius: 11, paddingHorizontal: 12, paddingVertical: 7 }}><Text style={{ color: C.red, fontWeight: '800', fontSize: 20, letterSpacing: -0.4 }}>TripArro</Text></View>
          <View style={{ borderWidth: 1, borderColor: 'rgba(247,181,0,.5)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 }}><Text style={{ color: C.yel, fontWeight: '800', fontSize: 11, letterSpacing: 1 }}>CO HOST</Text></View>
        </View>
        <Text style={{ color: '#fff', fontSize: 26, fontWeight: '800', letterSpacing: -0.5 }}>Sign in</Text>
        <Text style={{ color: '#aab1d6', marginTop: 4, marginBottom: 20 }}>Hosts, co-hosts, PG owners and PG staff. Use your triparro.com email and password, or the one TripArro gave you.</Text>
        <View style={{ backgroundColor: '#fff', borderRadius: 18, padding: 18, gap: 14 }}>
          {err ? <Notice t="bad" text={err} /> : null}
          <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="username" placeholder="you@example.com" testID="email" />
          <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" textContentType="password" placeholder="Your password" onSubmitEditing={go} testID="password" />
          <Btn title="Sign in" onPress={go} busy={busy} testID="signin" />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
