import React from 'react';
export type Place = { key: string; title: string; sub?: string; lat: number; lng: number; color?: string };
export function PlacesMap(props: { places: Place[]; height?: number; onPress?: (p: Place) => void }): React.JSX.Element;
