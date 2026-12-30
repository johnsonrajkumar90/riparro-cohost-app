import React from 'react';
import { Image, ImageStyle, StyleProp } from 'react-native';
import { SITE } from '../lib/api';
import { store } from '../lib/store';

/** A private picture from Smart Service (payment proof, complaint photo), loaded with the sign-in token. */
export function AuthImage({ path, style }: { path: string; style?: StyleProp<ImageStyle> }) {
  const [token, setToken] = React.useState<string | null>(null);
  React.useEffect(() => { store.get('cohost.token').then(setToken); }, []);
  if (!token) return null;
  return <Image accessibilityIgnoresInvertColors source={{ uri: `${SITE}/api/app${path}`, headers: { Authorization: `Bearer ${token}` } }} style={[{ width: '100%', height: 220, borderRadius: 12, backgroundColor: '#eef1f9' }, style]} resizeMode="contain" />;
}
