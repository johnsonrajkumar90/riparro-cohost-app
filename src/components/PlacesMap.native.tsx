import React, { useEffect, useRef } from 'react';
import { Platform, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import Constants from 'expo-constants';
import { C } from '../lib/theme';

export type Place = { key: string; title: string; sub?: string; lat: number; lng: number; color?: string };

// Google Maps (Android always; iPhone when an iOS Maps key is in the build, else Apple Maps).
const iosGoogle = !!(Constants.expoConfig?.extra as any)?.iosGoogleMaps;

export function PlacesMap({ places, height = 260, onPress }: { places: Place[]; height?: number; onPress?: (p: Place) => void }) {
  const ref = useRef<MapView>(null);
  useEffect(() => {
    if (!places.length) return;
    const t = setTimeout(() => ref.current?.fitToCoordinates(places.map(p => ({ latitude: p.lat, longitude: p.lng })), { edgePadding: { top: 50, right: 50, bottom: 50, left: 50 }, animated: false }), 300);
    return () => clearTimeout(t);
  }, [places]);
  const first = places[0];
  return (
    <View style={{ height, borderRadius: 16, overflow: 'hidden', backgroundColor: C.navy50 }}>
      <MapView ref={ref} style={{ flex: 1 }} provider={Platform.OS === 'android' || iosGoogle ? PROVIDER_GOOGLE : undefined}
        initialRegion={{ latitude: first?.lat ?? 11.1, longitude: first?.lng ?? 78.6, latitudeDelta: places.length > 1 ? 4 : 0.02, longitudeDelta: places.length > 1 ? 4 : 0.02 }}
        toolbarEnabled={false} showsUserLocation={false}>
        {places.map(p => <Marker key={p.key} coordinate={{ latitude: p.lat, longitude: p.lng }} title={p.title} description={p.sub} pinColor={p.color || C.red} onCalloutPress={onPress ? () => onPress(p) : undefined} />)}
      </MapView>
    </View>
  );
}
