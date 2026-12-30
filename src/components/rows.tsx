import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Icon, Pill, Row } from './ui';
import { C, P, dshort, inr, platformHue } from '../lib/theme';

export type Booking = {
  source: string; id: number; ref: string; kind: string; property_id: number; property_title: string; platform: string; guest_name: string; guest_phone: string;
  guests: number; check_in: string; check_out: string; nights: number; amount: number; paid: number | null; payment_status: string; cancelled: boolean; pending: boolean;
  state?: string; is_in?: boolean; is_out?: boolean; id_docs?: number; stay_value?: number; ota_code?: string | null; location?: string;
};

export const platformName = (p: string) => ({ triparro: 'TripArro', resort: 'Resort', airbnb: 'Airbnb', booking: 'Booking.com', 'booking.com': 'Booking.com', agoda: 'Agoda', mmt: 'MakeMyTrip', makemytrip: 'MakeMyTrip', goibibo: 'Goibibo' } as Record<string, string>)[p] || (p ? p.charAt(0).toUpperCase() + p.slice(1) : 'Other');

export function bookingState(b: Booking): [string, string] {
  if (b.cancelled) return ['Cancelled', 'muted'];
  if (b.pending) return ['Awaiting payment', 'warn'];
  if (b.is_out) return ['Checked out', 'muted'];
  if (b.is_in) return ['Checked in', 'ok'];
  return ['Confirmed', 'info'];
}

export function BookingRow({ b, note }: { b: Booking; note?: string }) {
  const [label, t] = bookingState(b);
  const open = b.source === 'ota' ? undefined : () => router.push(`/booking/${b.source}/${b.id}` as any);
  return (
    <Row onPress={open} testID={`booking-${b.id}`}
      left={<View style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: P[platformHue(b.platform)].bg, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={b.kind === 'resort' ? 'business' : 'home'} size={19} color={P[platformHue(b.platform)].fg} /></View>}
      title={b.guest_name || (b.source === 'ota' ? platformName(b.platform) + ' guest' : 'Guest')}
      sub={<View style={{ gap: 4 }}>
        <Text style={{ color: C.mute, fontSize: 13 }} numberOfLines={1}>{b.property_title} · {dshort(b.check_in)} → {dshort(b.check_out)} · {b.nights}N{b.guests ? ` · ${b.guests} guests` : ''}</Text>
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}><Pill text={label} t={t} /><PlatformPill p={b.platform} />{note ? <Pill text={note} t="yel" /> : null}</View>
      </View>}
      right={<Text style={{ fontWeight: '800', color: C.ink }}>{inr(b.stay_value ?? b.amount)}</Text>} />
  );
}

export function PlatformPill({ p }: { p: string }) {
  const h = P[platformHue(p)];
  return <View style={{ backgroundColor: h.bg, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3 }}><Text style={{ color: h.fg, fontSize: 12, fontWeight: '800' }}>{platformName(p)}</Text></View>;
}
