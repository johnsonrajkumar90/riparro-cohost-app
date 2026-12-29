import { Linking, Platform } from 'react-native';

/** Open Google Maps: directions to a point, or the place's map link from TripArro. */
export function openDirections(p: { lat?: number | null; lng?: number | null; map?: string | null; title?: string; address?: string | null }) {
  if (p.lat != null && p.lng != null) {
    const dest = `${p.lat},${p.lng}`;
    const g = `https://www.google.com/maps/dir/?api=1&destination=${dest}`;
    if (Platform.OS === 'ios') return Linking.openURL(`comgooglemaps://?daddr=${dest}&directionsmode=driving`).catch(() => Linking.openURL(g));
    return Linking.openURL(`google.navigation:q=${dest}`).catch(() => Linking.openURL(g));
  }
  if (p.map) return Linking.openURL(p.map);
  const q = [p.title, p.address].filter(Boolean).join(', ');
  return Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`);
}
