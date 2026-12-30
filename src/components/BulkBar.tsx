import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from './ui';
import { C, P } from '../lib/theme';

/**
 * Bottom bar for bulk select: "N selected · Mark contacted · Move to… · Clear".
 * "Move to" opens a row of stages; "Lost" then asks why.
 */
export function BulkBar({ n, stages, lost, busy, onContacted, onMove, onClear, onAll }: {
  n: number; stages: { key: string; label: string }[]; lost: string[]; busy?: boolean;
  onContacted: () => void; onMove: (stage: string, why?: string) => void; onClear: () => void; onAll?: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<'main' | 'move' | 'lost'>('main');
  if (!n) return null;
  const chip = (label: string, on: () => void, tone: 'light' | 'red' = 'light', testID?: string) => (
    <Pressable key={label} onPress={on} disabled={busy} testID={testID}
      style={{ paddingHorizontal: 13, paddingVertical: 9, borderRadius: 999, backgroundColor: tone === 'red' ? C.red : 'rgba(255,255,255,.14)', opacity: busy ? 0.6 : 1 }}>
      <Text style={{ color: '#fff', fontWeight: '800', fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
  return (
    <View style={{ position: 'absolute', left: 12, right: 12, bottom: insets.bottom + 10, backgroundColor: C.navy9, borderRadius: 18, padding: 12, gap: 10,
      shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ backgroundColor: P.violet.fg, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}><Text style={{ color: '#fff', fontWeight: '800' }} testID="bulkcount">{n} selected</Text></View>
        {onAll ? <Pressable onPress={onAll}><Text style={{ color: 'rgba(255,255,255,.8)', fontWeight: '700' }}>Select all</Text></Pressable> : null}
        <View style={{ flex: 1 }} />
        <Pressable onPress={() => { setStep('main'); onClear(); }} hitSlop={8} accessibilityLabel="Clear selection" testID="bulkclear"><Icon name="close" size={22} color="#fff" /></Pressable>
      </View>
      {step === 'main' ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable onPress={onContacted} disabled={busy} testID="bulkcontacted" style={{ flex: 1, flexDirection: 'row', gap: 6, justifyContent: 'center', alignItems: 'center', paddingVertical: 11, borderRadius: 12, backgroundColor: C.ok, opacity: busy ? 0.6 : 1 }}>
            <Icon name="checkmark-done" size={18} color="#fff" /><Text style={{ color: '#fff', fontWeight: '800' }}>Mark contacted</Text>
          </Pressable>
          <Pressable onPress={() => setStep('move')} disabled={busy} testID="bulkmove" style={{ flex: 1, flexDirection: 'row', gap: 6, justifyContent: 'center', alignItems: 'center', paddingVertical: 11, borderRadius: 12, backgroundColor: C.red }}>
            <Icon name="swap-horizontal" size={18} color="#fff" /><Text style={{ color: '#fff', fontWeight: '800' }}>Move to…</Text>
          </Pressable>
        </View>
      ) : step === 'move' ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {chip('‹ Back', () => setStep('main'))}
          {stages.map(s => chip(s.label, () => (s.key === 'lost' ? setStep('lost') : (setStep('main'), onMove(s.key))), s.key === 'lost' ? 'red' : 'light', `bulkto-${s.key}`))}
        </ScrollView>
      ) : (
        <View style={{ gap: 6 }}>
          <Text style={{ color: 'rgba(255,255,255,.8)', fontWeight: '700' }}>Why were they lost?</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {chip('‹ Back', () => setStep('move'))}
            {lost.map(r => chip(r, () => { setStep('main'); onMove('lost', r); }))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

/** A round tick box for list rows in select mode. */
export function Tick({ on }: { on: boolean }) {
  return (
    <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: on ? P.violet.fg : C.line2, backgroundColor: on ? P.violet.fg : '#fff', alignItems: 'center', justifyContent: 'center' }}>
      {on ? <Icon name="checkmark" size={16} color="#fff" /> : null}
    </View>
  );
}
