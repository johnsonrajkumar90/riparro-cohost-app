import React, { useState } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { PlacesMap, Place } from '../components/PlacesMap';
import { Btn, Card, Chips, Empty, Icon, List, Notice, Page, Row, T } from '../components/ui';
import { openDirections } from '../lib/maps';
import { useLoad } from '../lib/useLoad';
import { C } from '../lib/theme';

const KIND: Record<string, [string, string, any]> = { stay: ['Stay', C.red, 'home-outline'], resort: ['Resort', '#d89c00', 'business-outline'], pg: ['PG', C.navy7, 'bed-outline'] };

export default function MapScreen() {
  const q = useLoad<any>('/map');
  const [kind, setKind] = useState('all');
  return (
    <>
      <Stack.Screen options={{ title: 'Map' }} />
      <Page q={q}>{d => {
        const list = d.places.filter((p: any) => kind === 'all' || p.kind === kind);
        const pins: Place[] = list.filter((p: any) => p.lat != null && p.lng != null).map((p: any) => ({ key: p.kind + p.id, title: p.title, sub: p.address || undefined, lat: p.lat, lng: p.lng, color: KIND[p.kind][1] }));
        const kinds = Array.from(new Set(d.places.map((p: any) => p.kind))) as string[];
        return (
          <>
            {kinds.length > 1 ? <Chips items={[{ key: 'all', label: 'All' }, ...kinds.map(k => ({ key: k, label: KIND[k][0] + 's' }))]} value={kind} onChange={setKind} /> : null}
            {pins.length ? <PlacesMap places={pins} height={320} /> : null}
            {list.length && pins.length < list.length ? <Notice t="info" text={`${list.length - pins.length} of ${list.length} have no map pin on TripArro yet — add the location on triparro.com. Directions still open Google Maps by address.`} /> : null}
            {list.length ? (
              <Card style={{ paddingVertical: 4 }}>
                <List items={list} keyOf={(p: any) => p.kind + p.id} render={(p: any) => (
                  <Row left={<View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: C.navy50, alignItems: 'center', justifyContent: 'center' }}><Icon name={KIND[p.kind][2]} size={18} color={KIND[p.kind][1]} /></View>}
                    title={p.title} sub={[KIND[p.kind][0], p.address, p.beds_free != null ? `${p.beds_free} beds free` : null].filter(Boolean).join(' · ')}
                    right={<Btn small kind="ghost" icon="navigate-outline" title="Directions" onPress={() => openDirections(p)} />} />
                )} />
              </Card>
            ) : <Empty icon="map-outline" title="No places yet" text="Your stays, resorts and PGs show on the map." />}
            <T mute style={{ textAlign: 'center' }}>Locations come from triparro.com.</T>
          </>
        );
      }}</Page>
    </>
  );
}
