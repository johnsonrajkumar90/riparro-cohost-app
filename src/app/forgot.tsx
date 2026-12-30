import React, { useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Btn, Icon, Notice } from '../components/ui';
import { AuthInput, AuthShell } from '../components/AuthShell';
import { api } from '../lib/api';
import { C } from '../lib/theme';

/** Forgot password: 1. email → 6-digit code by email. 2. code + new password. All inside the app. */
export default function Forgot() {
  const q = useLocalSearchParams<{ email?: string; first?: string }>();
  const first = q.first === '1'; // a student setting their first password
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState(q.email || '');
  const [code, setCode] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const codeRef = useRef<any>(null);

  const send = async () => {
    const e = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(e)) { setErr('Type the email you sign in with.'); return; }
    setBusy(true); setErr(null);
    try {
      const r = await api<{ message: string }>('/password/forgot', { body: { email: e } });
      setInfo(r.message); setStep(2); setCode('');
      setTimeout(() => codeRef.current?.focus(), 300);
    } catch (x: any) { setErr(x?.message || 'Could not send the code.'); } finally { setBusy(false); }
  };
  const save = async () => {
    if (code.replace(/\D/g, '').length !== 6) { setErr('Type the 6-digit code from the email.'); return; }
    if (pw.length < 8 || !/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) { setErr('Use at least 8 characters, with letters and numbers.'); return; }
    if (pw !== pw2) { setErr('The two passwords are not the same.'); return; }
    setBusy(true); setErr(null);
    try {
      const r = await api<{ message: string }>('/password/reset', { body: { email: email.trim(), code: code.replace(/\D/g, ''), password: pw } });
      const to = { pathname: '/login' as const, params: { email: email.trim().toLowerCase(), ok: r.message } };
      if (router.canDismiss()) router.dismissTo(to); else router.replace(to); // back to the sign-in screen underneath
    } catch (x: any) { setErr(x?.message || 'Could not save the new password.'); } finally { setBusy(false); }
  };

  const back = (
    <Pressable onPress={() => (step === 2 ? (setStep(1), setErr(null), setInfo(null)) : router.back())} accessibilityRole="button" accessibilityLabel="Back" hitSlop={10}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 18, alignSelf: 'flex-start' }} testID="back">
      <Icon name="chevron-back" size={20} color="#fff" /><Text style={{ color: '#fff', fontWeight: '600' }}>{step === 2 ? 'Change email' : 'Back to sign in'}</Text>
    </Pressable>
  );

  return step === 1 ? (
    <AuthShell compact top={back} title={first ? 'Set your password' : 'Forgot your password?'} sub={first ? 'Type the email you gave your PG when you were admitted. We\'ll send a 6-digit code, then you choose your password.' : 'Type your email. We\'ll send a 6-digit code to set a new password.'}>
      {err ? <View style={{ marginBottom: 14 }}><Notice t="bad" text={err} /></View> : null}
      <View style={{ gap: 16 }}>
        <AuthInput label="Email" icon="mail-outline" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="username" placeholder="you@example.com" onSubmitEditing={send} returnKeyType="send" autoFocus={!q.email} testID="femail" />
        <Btn title="Send code" onPress={send} busy={busy} testID="send" style={{ height: 52, borderRadius: 14 }} />
      </View>
      <Text style={{ color: C.mute, fontSize: 12.5, lineHeight: 19, marginTop: 20 }}>If your password is on triparro.com, this changes it there too. No email arriving? Check spam, or ask the TripArro admin (or your PG owner) to set a new password.</Text>
    </AuthShell>
  ) : (
    <AuthShell compact top={back} title={first ? 'Choose your password' : 'Set a new password'} sub={'Type the 6-digit code we emailed to ' + email.trim().toLowerCase() + ', and your new password.'}>
      {err ? <View style={{ marginBottom: 14 }}><Notice t="bad" text={err} /></View> : info ? <View style={{ marginBottom: 14 }}><Notice t="ok" text={info} /></View> : null}
      <View style={{ gap: 16 }}>
        <View style={{ gap: 6 }}>
          <Text style={{ color: C.ink2, fontWeight: '600', fontSize: 13 }}>Code</Text>
          <TextInput ref={codeRef} value={code} onChangeText={t => setCode(t.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="sms-otp" maxLength={6}
            placeholder="000000" placeholderTextColor="#c3c7d6" accessibilityLabel="Code" testID="code"
            style={{ height: 60, borderRadius: 14, borderWidth: 1.5, borderColor: '#e3e6ef', backgroundColor: '#f6f7fb', textAlign: 'center', fontSize: 26, fontWeight: '800', letterSpacing: 10, color: C.ink }} />
        </View>
        <AuthInput label="New password" icon="lock-closed-outline" password value={pw} onChangeText={setPw} autoComplete="new-password" textContentType="newPassword" placeholder="8+ characters, letters and numbers" testID="pw1" />
        <AuthInput label="Type it again" icon="lock-closed-outline" password value={pw2} onChangeText={setPw2} autoComplete="new-password" textContentType="newPassword" onSubmitEditing={save} returnKeyType="done" testID="pw2" />
        <Btn title="Save new password" onPress={save} busy={busy} testID="save" style={{ height: 52, borderRadius: 14 }} />
      </View>
      <Pressable onPress={send} disabled={busy} hitSlop={8} style={{ marginTop: 18, alignSelf: 'center' }} testID="resend"><Text style={{ color: C.red, fontWeight: '700' }}>Send a new code</Text></Pressable>
      <Text style={{ color: C.mute, fontSize: 12.5, textAlign: 'center', marginTop: 12 }}>Saving signs you out of the Smart Service app on every phone.</Text>
    </AuthShell>
  );
}
