import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, TextInputProps, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from './ui';
import { C } from '../lib/theme';

/** Sign-in, forgot and new-password screens: navy top with the brand, white sheet with the form (same look as the website). */
export function AuthShell({ title, sub, children, top, compact }: { title: string; sub?: string; children: React.ReactNode; top?: React.ReactNode; compact?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: '#fff' }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" bounces={false}>
        <View style={{ backgroundColor: C.navy9, paddingTop: insets.top + 18, paddingHorizontal: 24, paddingBottom: compact ? 54 : 70, overflow: 'hidden' }}>
          <View style={{ position: 'absolute', right: -90, top: insets.top + 40, width: 230, height: 230, borderRadius: 115, borderWidth: 38, borderColor: 'rgba(211,18,47,.18)' }} />
          <View style={{ position: 'absolute', left: -60, top: -60, width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(42,53,112,.55)' }} />
          {top}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 7 }}><Text style={{ color: C.red, fontWeight: '800', fontSize: 19, letterSpacing: -0.4 }}>TripArro</Text></View>
            <View style={{ borderWidth: 1, borderColor: 'rgba(247,181,0,.5)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 }}><Text style={{ color: C.yel, fontWeight: '800', fontSize: 11, letterSpacing: 1.2 }}>CO HOST</Text></View>
          </View>
          {!compact ? <>
            <Text style={{ color: C.yel, fontWeight: '700', fontSize: 13, marginTop: 30 }}>For hosts, co-hosts and PG owners</Text>
            <Text style={{ color: '#fff', fontSize: 27, fontWeight: '800', letterSpacing: -0.6, lineHeight: 33, marginTop: 6 }}>Every stay and every PG bed, in your pocket.</Text>
          </> : null}
        </View>
        <View style={{ flex: 1, backgroundColor: '#fff', marginTop: -30, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 24, paddingTop: 28, paddingBottom: insets.bottom + 24 }}>
          <Text style={{ color: C.ink, fontSize: 26, fontWeight: '800', letterSpacing: -0.5 }}>{title}</Text>
          {sub ? <Text style={{ color: C.mute, marginTop: 5, marginBottom: 20, lineHeight: 20 }}>{sub}</Text> : <View style={{ height: 16 }} />}
          {children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** Big input with an icon; passwords get Show / Hide. */
export function AuthInput({ label, icon, password, right, ...p }: TextInputProps & { label: string; icon: any; password?: boolean; right?: React.ReactNode }) {
  const [show, setShow] = useState(false);
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Text style={{ color: C.ink2, fontWeight: '650' as any, fontSize: 13 }}>{label}</Text>{right}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: focus ? '#fff' : '#f6f7fb', borderWidth: 1.5, borderColor: focus ? C.navy6 : '#e3e6ef', borderRadius: 14, paddingLeft: 14, minHeight: 52, overflow: 'hidden' }}>
        <Icon name={icon} size={19} color={focus ? C.navy7 : C.mute} />
        <TextInput placeholderTextColor="#9aa0b8" {...p} accessibilityLabel={label} secureTextEntry={password && !show}
          onFocus={e => { setFocus(true); p.onFocus?.(e); }} onBlur={e => { setFocus(false); p.onBlur?.(e); }}
          style={[{ flex: 1, minWidth: 0, fontSize: 16, color: C.ink, paddingHorizontal: 10, paddingVertical: Platform.OS === 'ios' ? 15 : 11 }, Platform.OS === 'web' ? ({ outlineStyle: 'none', width: '100%' } as any) : null, p.style]} />
        {password ? (
          <Pressable onPress={() => setShow(!show)} accessibilityRole="button" accessibilityLabel={show ? 'Hide password' : 'Show password'} hitSlop={8} style={{ paddingHorizontal: 14, paddingVertical: 10, flexShrink: 0 }}>
            <Text style={{ color: C.ink2, fontWeight: '700', fontSize: 13 }}>{show ? 'Hide' : 'Show'}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function Or({ text }: { text: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 18 }}>
      <View style={{ flex: 1, height: 1, backgroundColor: C.line }} /><Text style={{ color: C.mute, fontSize: 12.5 }}>{text}</Text><View style={{ flex: 1, height: 1, backgroundColor: C.line }} />
    </View>
  );
}
