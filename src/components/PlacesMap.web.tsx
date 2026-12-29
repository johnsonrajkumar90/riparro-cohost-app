import React from 'react';
import { Text, View } from 'react-native';
import { C } from '../lib/theme';

export type Place = { key: string; title: string; sub?: string; lat: number; lng: number; color?: string };

// Web build (testing only): a simple box instead of the Google map. The phone app shows the real map.
export function PlacesMap({ places, height = 260 }: { places: Place[]; height?: number; onPress?: (p: Place) => void }) {
  return (
    <View testID="map-box" style={{ height, borderRadius: 16, backgroundColor: C.navy50, alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <Text style={{ fontWeight: '700', color: C.ink2 }}>🗺️ Google map · {places.length} place{places.length === 1 ? '' : 's'}</Text>
      <Text style={{ color: C.mute, textAlign: 'center', marginTop: 4 }}>{places.map(p => p.title).join(' · ')}</Text>
    </View>
  );
}
