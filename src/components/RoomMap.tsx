import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Icon } from './ui';
import { C, inr } from '../lib/theme';

type Bed = { id: number; label: string; status: string; rent: number; reserved_for?: string | null };
type Room = { id: number; number: string; sharing: string; ac: boolean; beds: Bed[] };
export type Floor = { floor: string; rooms: Room[] };

const TONE: Record<string, { bg: string; bd: string; fg: string }> = {
  vacant: { bg: '#ecfdf3', bd: '#86efac', fg: '#14532d' },
  reserved: { bg: '#fff8e5', bd: '#f6d47a', fg: '#6e4b00' },
  taken: { bg: '#eef1f9', bd: '#dfe4f3', fg: '#1d2652' },
};
const STATUS: Record<string, string> = { occupied: 'Taken', maintenance: 'Repair', blocked: 'Blocked' };

/** Bed picker drawn as a room map: floor → room cards → bed tiles. Free and reserved beds can be picked. */
export function RoomMap({ map, value, onPick }: { map: Floor[]; value?: string; onPick: (b: Bed, room: Room) => void }) {
  return (
    <View style={{ gap: 14 }}>
      <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}>
        {[['vacant', 'Free'], ['reserved', 'Reserved'], ['taken', 'Taken']].map(([k, l]) => (
          <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <View style={{ width: 12, height: 12, borderRadius: 4, borderWidth: 1.5, backgroundColor: TONE[k].bg, borderColor: TONE[k].bd }} />
            <Text style={{ color: C.mute, fontSize: 12 }}>{l}</Text>
          </View>
        ))}
      </View>
      {map.map(f => (
        <View key={f.floor} style={{ gap: 8 }}>
          <Text style={{ fontSize: 11.5, fontWeight: '800', letterSpacing: 1, color: C.mute, textTransform: 'uppercase' }}>{f.floor}</Text>
          {f.rooms.map(r => {
            const free = r.beds.filter(b => b.status === 'vacant' || b.status === 'reserved').length;
            return (
              <View key={r.id} style={{ borderWidth: 1, borderColor: C.line, borderRadius: 14, padding: 10, backgroundColor: '#fff', opacity: free ? 1 : 0.7 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <Text style={{ fontWeight: '800', color: C.ink, fontSize: 15 }}>Room {r.number}</Text>
                  <Text style={{ color: C.mute, fontSize: 12 }}>{r.sharing}{r.ac ? ' · AC' : ''} · {free} free</Text>
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  {r.beds.map(b => {
                    const can = b.status === 'vacant' || b.status === 'reserved';
                    const on = String(b.id) === value;
                    const t = TONE[can ? b.status : 'taken'];
                    return (
                      <Pressable key={b.id} disabled={!can} onPress={() => onPick(b, r)} testID={`bed-${b.id}`}
                        accessibilityRole="radio" accessibilityState={{ selected: on, disabled: !can }} accessibilityLabel={`Room ${r.number} bed ${b.label}${can ? ', ' + inr(b.rent) : ', taken'}`}
                        style={{ minWidth: 76, flexGrow: 1, flexBasis: '22%', borderRadius: 11, borderWidth: on ? 2 : 1.5, paddingVertical: 7, paddingHorizontal: 9,
                          backgroundColor: on ? '#fff' : t.bg, borderColor: on ? C.red : t.bd }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Text style={{ fontWeight: '800', fontSize: 13, color: on ? C.red : t.fg }}>{b.label}</Text>
                          {on ? <Icon name="checkmark-circle" size={16} color={C.red} /> : null}
                        </View>
                        <Text style={{ fontSize: 11, fontWeight: '600', color: on ? C.red : t.fg, opacity: 0.85 }} numberOfLines={1}>
                          {can ? inr(b.rent) : STATUS[b.status] || 'Taken'}
                        </Text>
                        {b.status === 'reserved' ? <Text style={{ fontSize: 10.5, color: t.fg }} numberOfLines={1}>{b.reserved_for || 'Reserved'}</Text> : null}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}
