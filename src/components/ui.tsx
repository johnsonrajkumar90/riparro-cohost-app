import React from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle, StyleProp, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { C, R, tone, P, Hue, HERO } from '../lib/theme';

export const Icon = Ionicons;

export function Screen({ children, refreshing, onRefresh, pad = true, style }: { children: React.ReactNode; refreshing?: boolean; onRefresh?: () => void; pad?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={[pad && { padding: 16, paddingBottom: 40 }, { gap: 12 }, style]}
      keyboardShouldPersistTaps="handled"
      refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} colors={[C.red]} tintColor={C.red} /> : undefined}>
      {children}
    </ScrollView>
  );
}

export function Card({ children, style, onPress, testID }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; testID?: string }) {
  const body = <View testID={onPress ? undefined : testID} style={[s.card, style]}>{children}</View>;
  return onPress ? <Pressable testID={testID} accessibilityRole="button" onPress={onPress} style={({ pressed }) => pressed && { opacity: 0.85 }}>{body}</Pressable> : body;
}

export function H({ children, sub, right }: { children: React.ReactNode; sub?: React.ReactNode; right?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
      <View style={{ flex: 1 }}>
        <Text style={s.h}>{children}</Text>
        {sub ? <Text style={s.sub}>{sub}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export const T = ({ children, style, mute, b, size, numberOfLines, selectable }: { children: React.ReactNode; style?: any; mute?: boolean; b?: boolean; size?: number; numberOfLines?: number; selectable?: boolean }) =>
  <Text selectable={selectable} numberOfLines={numberOfLines} style={[{ color: mute ? C.mute : C.ink, fontSize: size ?? (mute ? 13 : 14.5), fontWeight: b ? '700' : '400' }, style]}>{children}</Text>;

export function Pill({ text, t = 'muted' }: { text: string; t?: string }) {
  const [bg, fg] = tone[t] || tone.muted;
  return <View style={{ backgroundColor: bg, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3, alignSelf: 'flex-start' }}><Text style={{ color: fg, fontSize: 12, fontWeight: '700' }}>{text}</Text></View>;
}

export function Btn({ title, onPress, kind = 'red', small, icon, disabled, busy, style, testID }: { title: string; onPress?: () => void; kind?: 'red' | 'navy' | 'ghost' | 'ok' | 'line'; small?: boolean; icon?: any; disabled?: boolean; busy?: boolean; style?: StyleProp<ViewStyle>; testID?: string }) {
  const bg = { red: C.red, navy: C.navy8, ghost: C.navy50, ok: C.ok, line: '#fff' }[kind];
  const fg = kind === 'ghost' || kind === 'line' ? C.ink : '#fff';
  return (
    <Pressable testID={testID} accessibilityRole="button" accessibilityState={{ disabled: disabled || busy }} disabled={disabled || busy} onPress={onPress}
      style={({ pressed }) => [{ backgroundColor: bg, borderRadius: R.s, paddingVertical: small ? 8 : 13, paddingHorizontal: small ? 12 : 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
        opacity: disabled ? 0.5 : pressed ? 0.85 : 1, borderWidth: kind === 'line' ? 1 : 0, borderColor: C.line2 }, style]}>
      {busy ? <ActivityIndicator color={fg} size="small" /> : icon ? <Icon name={icon} size={small ? 15 : 18} color={fg} /> : null}
      <Text style={{ color: fg, fontWeight: '700', fontSize: small ? 13 : 15 }}>{title}</Text>
    </Pressable>
  );
}

export function Field({ label, hint, error, ...p }: TextInputProps & { label: string; hint?: string; error?: string }) {
  return (
    <View style={{ gap: 5 }}>
      <Text style={{ color: C.ink2, fontWeight: '600', fontSize: 13 }}>{label}{hint ? <Text style={{ color: C.mute, fontWeight: '400' }}>  {hint}</Text> : null}</Text>
      <TextInput placeholderTextColor={C.mute} {...p} accessibilityLabel={label}
        style={[{ backgroundColor: C.navy50, borderRadius: R.s, paddingHorizontal: 13, paddingVertical: Platform.OS === 'ios' ? 13 : 10, fontSize: 15, color: C.ink, minHeight: p.multiline ? 80 : undefined, textAlignVertical: p.multiline ? 'top' : 'center' }, p.style]} />
      {error ? <Text style={{ color: C.bad, fontSize: 12.5 }}>{error}</Text> : null}
    </View>
  );
}

export function Seg<K extends string>({ items, value, onChange, scroll }: { items: { key: K; label: string; count?: number }[]; value: K; onChange: (k: K) => void; scroll?: boolean }) {
  const inner = items.map(it => {
    const on = it.key === value;
    return (
      <Pressable key={it.key} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => onChange(it.key)}
        style={{ paddingHorizontal: 13, paddingVertical: 8, borderRadius: 10, backgroundColor: on ? C.red : 'transparent', flexDirection: 'row', alignItems: 'center', gap: 6, flexGrow: scroll ? 0 : 1, justifyContent: 'center' }}>
        <Text style={{ color: on ? '#fff' : C.ink2, fontWeight: '700', fontSize: 13 }}>{it.label}</Text>
        {it.count ? <View style={{ backgroundColor: on ? '#fff' : P.red.bg, borderRadius: 999, paddingHorizontal: 6 }}><Text style={{ fontSize: 11, fontWeight: '800', color: P.red.fg }}>{it.count}</Text></View> : null}
      </Pressable>
    );
  });
  const box = { backgroundColor: '#fff', borderRadius: 14, padding: 4, flexDirection: 'row' as const, gap: 4 };
  return scroll ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={box}>{inner}</ScrollView> : <View style={box}>{inner}</View>;
}

export function Chips({ items, value, onChange }: { items: { key: string; label: string }[]; value: string; onChange: (k: string) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {items.map(it => {
        const on = it.key === value;
        return (
          <Pressable key={it.key} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => onChange(it.key)}
            style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: on ? P.violet.fg : P.violet.bg }}>
            <Text style={{ color: on ? '#fff' : P.violet.fg, fontWeight: '700', fontSize: 13 }}>{it.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Row({ title, sub, right, onPress, left, testID }: { title: React.ReactNode; sub?: React.ReactNode; right?: React.ReactNode; onPress?: () => void; left?: React.ReactNode; testID?: string }) {
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
      {left}
      <View style={{ flex: 1, gap: 2 }}>
        {typeof title === 'string' ? <Text style={{ fontWeight: '700', color: C.ink, fontSize: 15 }} numberOfLines={1}>{title}</Text> : title}
        {sub ? (typeof sub === 'string' ? <Text style={{ color: C.mute, fontSize: 13 }} numberOfLines={2}>{sub}</Text> : sub) : null}
      </View>
      {right}
      {onPress ? <Icon name="chevron-forward" size={18} color={C.line2} /> : null}
    </View>
  );
  return onPress ? <Pressable testID={testID} accessibilityRole="button" onPress={onPress} style={({ pressed }) => pressed && { opacity: 0.7 }}>{body}</Pressable> : body;
}

export const Sep = () => <View style={{ height: 1, backgroundColor: C.line }} />;

export function List<X>({ items, render, keyOf }: { items: X[]; render: (x: X) => React.ReactNode; keyOf: (x: X) => string | number }) {
  return <>{items.map((x, i) => <React.Fragment key={keyOf(x)}>{i > 0 ? <Sep /> : null}{render(x)}</React.Fragment>)}</>;
}

export function Stat({ label, value, t, hue, icon }: { label: string; value: React.ReactNode; t?: string; hue?: Hue; icon?: any }) {
  const h = hue ? P[hue] : null;
  const fg = h ? h.fg : t ? (tone[t] || tone.muted)[1] : C.ink;
  return (
    <View style={[s.card, { flex: 1, minWidth: 140, paddingVertical: 14, overflow: 'hidden' }, h && { backgroundColor: '#fff', borderLeftWidth: 4, borderLeftColor: h.fg }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {h && icon ? <View style={{ width: 28, height: 28, borderRadius: 9, backgroundColor: h.bg, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={15} color={h.fg} /></View> : null}
        <Text style={{ color: C.mute, fontSize: 12.5, fontWeight: '600', flex: 1 }} numberOfLines={2}>{label}</Text>
      </View>
      <Text style={{ color: fg, fontSize: 22, fontWeight: '800', marginTop: 6 }}>{value}</Text>
    </View>
  );
}

/** A coloured round icon (menu rows, tiles). */
export function Dot({ icon, hue, size = 40 }: { icon: any; hue: Hue; size?: number }) {
  return (
    <LinearGradient colors={P[hue].g as any} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: size, height: size, borderRadius: size * 0.32, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={size * 0.5} color="#fff" />
    </LinearGradient>
  );
}

/** The colourful top card: gradient, title, line and children (chips, numbers). */
export function Hero({ title, sub, children, colors }: { title: string; sub?: string; children?: React.ReactNode; colors?: readonly string[] }) {
  return (
    <LinearGradient colors={(colors || HERO) as any} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 22, padding: 18, overflow: 'hidden' }}>
      <View style={{ position: 'absolute', right: -40, top: -50, width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(255,255,255,.08)' }} />
      <View style={{ position: 'absolute', right: 40, bottom: -70, width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,.06)' }} />
      <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800', letterSpacing: -0.3 }}>{title}</Text>
      {sub ? <Text style={{ color: 'rgba(255,255,255,.78)', marginTop: 2 }}>{sub}</Text> : null}
      {children}
    </LinearGradient>
  );
}

export const Grid = ({ children }: { children: React.ReactNode }) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{children}</View>;

export function Empty({ icon = 'file-tray-outline', title, text, children }: { icon?: any; title: string; text?: string; children?: React.ReactNode }) {
  return (
    <View style={[s.card, { alignItems: 'center', paddingVertical: 30, gap: 6 }]}>
      <Icon name={icon} size={34} color={C.line2} />
      <Text style={{ fontWeight: '700', fontSize: 16, color: C.ink, textAlign: 'center' }}>{title}</Text>
      {text ? <Text style={{ color: C.mute, textAlign: 'center' }}>{text}</Text> : null}
      {children}
    </View>
  );
}

export function Loading() {
  return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, backgroundColor: C.bg }}><ActivityIndicator color={C.red} size="large" /></View>;
}

export function Notice({ text, t = 'info', onRetry }: { text: string; t?: string; onRetry?: () => void }) {
  const [bg, fg] = tone[t] || tone.info;
  return (
    <View accessibilityRole="alert" style={{ backgroundColor: bg, borderRadius: R.s, padding: 12, flexDirection: 'row', gap: 10, alignItems: 'center' }}>
      <Icon name={t === 'ok' ? 'checkmark-circle' : t === 'bad' ? 'alert-circle' : 'information-circle'} size={20} color={fg} />
      <Text style={{ color: fg, flex: 1, fontWeight: '600' }}>{text}</Text>
      {onRetry ? <Pressable accessibilityRole="button" onPress={onRetry}><Text style={{ color: fg, fontWeight: '800' }}>Retry</Text></Pressable> : null}
    </View>
  );
}

/** Loading / error wrapper for a loaded page. */
export function Page<Dt>({ q, children, top }: { q: { data: Dt | null; error: string | null; loading: boolean; refreshing: boolean; pull: () => void; reload: () => void }; children: (d: Dt) => React.ReactNode; top?: React.ReactNode }) {
  if (q.loading && !q.data && !top) return <Loading />;
  if (!q.data) return <Screen onRefresh={q.pull} refreshing={q.refreshing}>{top}{q.loading ? <Loading /> : <Notice t="bad" text={q.error || 'Could not load.'} onRetry={q.reload} />}</Screen>;
  return <Screen onRefresh={q.pull} refreshing={q.refreshing}>{top}{q.error ? <Notice t="bad" text={q.error} onRetry={q.reload} /> : null}{children(q.data)}</Screen>;
}

export const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: R.card, padding: 16, shadowColor: '#3b2a8a', shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  h: { fontSize: 18, fontWeight: '800', color: C.ink, letterSpacing: -0.2 },
  sub: { color: C.mute, fontSize: 13, marginTop: 1 },
});
