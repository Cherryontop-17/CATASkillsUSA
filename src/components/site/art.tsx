import { useEffect, useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { Palette } from '@/theme/tokens';

import { T } from '../ui';

/** Soft radial light — the building block of every backdrop. */
export function Glow({ color, size, style, opacity = 0.5 }: { color: string; size: number; style?: StyleProp<ViewStyle>; opacity?: number }) {
  const id = `g${color.replace(/[^a-z0-9]/gi, '')}${Math.round(opacity * 100)}`;
  return (
    <View pointerEvents="none" style={[{ position: 'absolute', width: size, height: size }, style]}>
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={opacity} />
            <Stop offset="0.55" stopColor={color} stopOpacity={opacity * 0.35} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={size} height={size} fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/** Infinite horizontal ticker. */
export function Marquee({ items, speed = 40 }: { items: string[]; speed?: number }) {
  const [w, setW] = useState(0);
  const x = useSharedValue(0);
  useEffect(() => {
    if (!w) return;
    x.value = 0;
    x.value = withRepeat(withTiming(-w, { duration: (w / speed) * 1000, easing: Easing.linear }), -1, false);
  }, [w, speed, x]);
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const row = (key: string, measure?: boolean) => (
    <View key={key} style={styles.marqueeRow} onLayout={measure ? (e) => setW(e.nativeEvent.layout.width) : undefined}>
      {items.map((it, i) => (
        <View key={`${key}${i}`} style={styles.marqueeItem}>
          <T style={styles.marqueeText}>{it}</T>
          <Svg width={10} height={10} viewBox="0 0 10 10">
            <Path d="M5 0 L6.2 3.8 L10 5 L6.2 6.2 L5 10 L3.8 6.2 L0 5 L3.8 3.8 Z" fill={Palette.torch} />
          </Svg>
        </View>
      ))}
    </View>
  );
  return (
    <View style={{ overflow: 'hidden' }}>
      <Animated.View style={[{ flexDirection: 'row' }, a]}>
        {row('a', true)}
        {row('b')}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  marqueeRow: { flexDirection: 'row' },
  marqueeItem: { flexDirection: 'row', alignItems: 'center', gap: 22, paddingRight: 22 },
  marqueeText: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 20, color: '#FFFFFF', letterSpacing: 1 },
});
