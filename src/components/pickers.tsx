import React from 'react';
import { Text, View } from 'react-native';
import { Chips, Field } from './ui';
import { C, ymd } from '../lib/theme';

/** Follow-up time: quick choices plus an exact date and time (YYYY-MM-DD HH:MM). */
export function FollowUp({ value, onChange, label = 'Follow up on' }: { value: string; onChange: (v: string) => void; label?: string }) {
  const at = (days: number, h: number) => { const d = new Date(); d.setDate(d.getDate() + days); return `${ymd(d)} ${String(h).padStart(2, '0')}:00`; };
  const later = () => { const d = new Date(Date.now() + 2 * 3600e3); return `${ymd(d)} ${String(d.getHours()).padStart(2, '0')}:00`; };
  const opts = [{ key: '', label: 'No follow-up' }, { key: later(), label: 'In 2 hours' }, { key: at(0, 18), label: 'This evening' }, { key: at(1, 10), label: 'Tomorrow 10 AM' }, { key: at(3, 10), label: 'In 3 days' }, { key: at(7, 10), label: 'Next week' }];
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: C.ink2, fontWeight: '600', fontSize: 13 }}>{label}</Text>
      <Chips items={opts} value={opts.some(o => o.key === value) ? value : '__'} onChange={onChange} />
      <Field label="Or an exact time" hint="YYYY-MM-DD HH:MM" value={value} onChangeText={onChange} placeholder="2027-01-05 10:30" autoCapitalize="none" />
    </View>
  );
}

export const DateField = ({ label, value, onChange, hint }: { label: string; value: string; onChange: (v: string) => void; hint?: string }) =>
  <Field label={label} hint={hint || 'YYYY-MM-DD'} value={value} onChangeText={onChange} placeholder="2027-01-05" autoCapitalize="none" keyboardType="numbers-and-punctuation" />;
