import React, { useState } from 'react';
import { Linking, Share, Text, View } from 'react-native';
import { ask } from '../../../lib/confirm';
import { PlacesMap } from '../../../components/PlacesMap';
import { openDirections } from '../../../lib/maps';
import { Stack, useLocalSearchParams } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { bookingState, platformName } from '../../../components/rows';
import { Btn, Card, Field, H, Notice, Page, Pill, Row, Sep, T } from '../../../components/ui';
import { api } from '../../../lib/api';
import { useFlash } from '../../../lib/flash';
import { useLoad } from '../../../lib/useLoad';
import { C, dlong, dtime, inr } from '../../../lib/theme';


export default function BookingScreen() {
  const { source, id } = useLocalSearchParams<{ source: string; id: string }>();
  const q = useLoad<any>(`/bookings/${source}/${id}`);
  const flash = useFlash();
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const checkout = async () => {
    if (!(await ask('Check out this guest?', 'TripArro is updated and the commission is worked out.'))) return;
    setBusy(true);
    try { const r = await api<any>(`/checkout/${source}/${id}`, { body: { checkout_note: note || undefined } }); flash(r.message); q.reload(); }
    catch (e: any) { flash(e.message, false); } finally { setBusy(false); }
  };
  return (
    <>
      <Stack.Screen options={{ title: q.data?.booking?.ref || 'Booking' }} />
      <Page q={q}>{d => {
        const b = d.booking; const [label, t] = bookingState(b);
        return (
          <>
            <Card style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}><Pill text={label} t={t} /><Pill text={platformName(b.platform)} t="ind" /></View>
              <Text style={{ fontSize: 20, fontWeight: '800', color: C.ink }}>{b.guest_name || 'Guest'}</Text>
              <T mute>{b.property_title}{b.location ? ' · ' + b.location : ''}</T>
              <Sep />
              <Row title="Check-in" right={<T b>{dlong(b.check_in)}</T>} />
              <Row title="Check-out" right={<T b>{dlong(b.check_out)}</T>} />
              <Row title="Nights · guests" right={<T b>{b.nights} · {b.guests || '—'}</T>} />
              <Row title="Total" right={<T b>{inr(b.amount)}</T>} />
              {b.paid !== null ? <Row title="Paid" right={<T b>{inr(b.paid)}</T>} /> : null}
              {b.stay_value !== undefined ? <Row title="Stay amount" sub="What your commission is worked out on" right={<T b>{inr(b.stay_value)}</T>} /> : null}
            </Card>
            {d.place && (d.place.lat != null || d.place.map || d.place.address) ? (
              <Card style={{ gap: 10 }}>
                <H sub={d.place.address || b.location || undefined}>Location</H>
                {d.place.lat != null && d.place.lng != null ? <PlacesMap height={180} places={[{ key: 'p', title: b.property_title, sub: d.place.address || undefined, lat: d.place.lat, lng: d.place.lng }]} /> : null}
                <Btn small kind="ghost" icon="navigate-outline" title="Directions in Google Maps" onPress={() => openDirections({ ...d.place, title: b.property_title })} />
              </Card>
            ) : null}
            {b.guest_phone ? (
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Btn style={{ flex: 1 }} kind="navy" icon="call" title="Call" onPress={() => Linking.openURL(`tel:${b.guest_phone}`)} />
                <Btn style={{ flex: 1 }} kind="ok" icon="logo-whatsapp" title="WhatsApp" onPress={() => Linking.openURL(`https://wa.me/${b.guest_phone.replace(/\D/g, '').replace(/^(?=\d{10}$)/, '91')}${d.share ? '?text=' + encodeURIComponent(d.share) : ''}`)} />
              </View>
            ) : null}
            {d.share ? (
              <Card style={{ gap: 10 }}>
                <H sub="Booking details, host contact, map and the payment link when something is due">Share with the guest</H>
                <View style={{ backgroundColor: C.navy50, borderRadius: 12, padding: 12 }}><Text selectable style={{ color: C.ink2, fontSize: 13.5 }}>{d.share}</Text></View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Btn style={{ flex: 1 }} small kind="ghost" icon="copy-outline" title="Copy" onPress={async () => { await Clipboard.setStringAsync(d.share); flash('Copied.'); }} />
                  <Btn style={{ flex: 1 }} small kind="ghost" icon="share-social-outline" title="Share" onPress={() => Share.share({ message: d.share })} />
                </View>
              </Card>
            ) : null}
            {d.pay_link ? <Card style={{ gap: 8 }}><H sub={d.pay_link.what === 'balance' ? 'Balance due' : 'To confirm the booking'}>Payment link · {inr(d.pay_link.amount)}</H>
              <Btn small kind="ghost" icon="copy-outline" title="Copy payment link" onPress={async () => { await Clipboard.setStringAsync(d.pay_link.url); flash('Payment link copied.'); }} /></Card> : null}
            {d.finance ? <Card><H>{d.finance.mine === false ? `Commission · ${d.finance.cohost ?? 'co-host'} (your stay)` : 'Your commission'}</H><Row title={d.finance.status === 'upcoming' ? 'Worked out after check-out' : `${d.finance.rate}% of ${inr(d.finance.base)}`} right={<T b>{d.finance.status === 'upcoming' ? '—' : inr(d.finance.commission)}</T>} /></Card> : null}
            {!d.in_finance && !b.cancelled && (!b.pending || b.is_out) ? (
              <Card style={{ gap: 10 }}>
                <H sub={b.pending ? 'Checked out — TripArro still says "awaiting payment" (e.g. paid at the property)' : 'Not in Finance & reports yet'}>Add to Finance</H>
                <Btn title="Add to Finance" icon="add-circle" kind="ok" busy={busy} testID="addfinance" onPress={async () => {
                  setBusy(true);
                  try { const r = await api<any>('/finance/add', { body: { source: b.source, id: b.id } }); flash(r.message); q.reload(); }
                  catch (e: any) { flash(e?.message || 'Could not add it.', false); } finally { setBusy(false); }
                }} />
              </Card>
            ) : null}
            {!b.cancelled ? (
              <Card style={{ gap: 10 }}>
                <H sub={b.is_in ? `Checked in${d.checkin?.in_at ? ' ' + dtime(d.checkin.in_at) : ''}${b.id_docs ? ` · ${b.id_docs} ID photo${b.id_docs === 1 ? '' : 's'}` : ''}` : 'Not checked in yet'}>Front desk</H>
                {b.is_out ? <Notice t="ok" text={`Checked out${d.checkin?.out_at ? ' ' + dtime(d.checkin.out_at) : ''}.`} /> : (
                  <>
                    <Field label="Check-out note" hint="optional" value={note} onChangeText={setNote} placeholder="e.g. Room left clean, keys returned" />
                    <Btn title="Check out" icon="log-out-outline" onPress={checkout} busy={busy} testID="checkout" />
                  </>
                )}
              </Card>
            ) : null}
          </>
        );
      }}</Page>
    </>
  );
}
