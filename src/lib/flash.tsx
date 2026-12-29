import React, { createContext, useContext, useRef, useState } from 'react';
import { Animated, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from './theme';

// The website's "✓ Saved" / error message, as a toast at the top of the app.
const Ctx = createContext<(msg: string, ok?: boolean) => void>(() => {});
export const useFlash = () => useContext(Ctx);

export function FlashProvider({ children }: { children: React.ReactNode }) {
  const [m, setM] = useState<{ msg: string; ok: boolean } | null>(null);
  const a = useRef(new Animated.Value(0)).current;
  const timer = useRef<any>(null);
  const insets = useSafeAreaInsets();
  const show = (msg: string, ok = true) => {
    setM({ msg, ok });
    clearTimeout(timer.current);
    Animated.timing(a, { toValue: 1, duration: 180, useNativeDriver: false }).start();
    timer.current = setTimeout(() => Animated.timing(a, { toValue: 0, duration: 200, useNativeDriver: false }).start(() => setM(null)), ok ? 3200 : 5500);
  };
  return (
    <Ctx.Provider value={show}>
      {children}
      {m ? (
        <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 12, right: 12, top: insets.top + 8, opacity: a }}>
          <View accessibilityRole="alert" testID="flash" style={{ backgroundColor: m.ok ? C.navy8 : C.bad, borderRadius: 14, padding: 14, flexDirection: 'row', gap: 8 }}>
            <Text style={{ color: m.ok ? '#7ee2a8' : '#fff', fontWeight: '800' }}>{m.ok ? '✓' : '!'}</Text>
            <Text style={{ color: '#fff', fontWeight: '600', flex: 1 }}>{m.msg}</Text>
          </View>
        </Animated.View>
      ) : null}
    </Ctx.Provider>
  );
}
