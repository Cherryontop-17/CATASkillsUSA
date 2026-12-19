import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Path, Stop, LinearGradient as SvgGradient } from 'react-native-svg';

import { countdownParts } from '@/lib/dates';
import { haptic } from '@/lib/device';
import { TOP_NAV, useLayout } from '@/lib/layout';
import { levelFor } from '@/lib/levels';
import { useApp, usePoints } from '@/store/useApp';
import { Colors, Fonts, isDark, Palette, Radius, Space } from '@/theme/tokens';

import { BlueprintGrid, Icon, T } from './ui';

export const TAB_BAR_SPACE = 110;

/** Full-screen scroll container with blueprint backdrop + spec-sheet header. */
export function Screen({
  children,
  eyebrow,
  title,
  right,
  back,
  scroll = true,
  tabbed = false,
  onRefresh,
  contentStyle,
  sticky,
}: {
  children: ReactNode;
  eyebrow?: string;
  title?: string;
  right?: ReactNode;
  back?: boolean;
  scroll?: boolean;
  tabbed?: boolean;
  onRefresh?: () => void;
  contentStyle?: StyleProp<ViewStyle>;
  /** Indices of `children` that stick to the top while scrolling (phones only). */
  sticky?: number[];
}) {
  const insets = useSafeAreaInsets();
  const { wide } = useLayout();
  const [refreshing, setRefreshing] = useState(false);
  const header = (eyebrow || title || back) && (
    <View style={styles.header}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.md }}>
        {back && (
          <Pressable
            hitSlop={12}
            onPress={() => {
              haptic.tap();
              if (router.canGoBack()) router.back();
              else router.replace('/');
            }}
            style={styles.backBtn}>
            <Icon name="arrow-back" size={20} />
          </Pressable>
        )}
        <View style={{ flex: 1 }}>
          {eyebrow && <T v="label">{eyebrow}</T>}
          {title && (
            <T v="h1" numberOfLines={2} style={{ marginTop: 4, fontFamily: 'BarlowCondensed_800ExtraBold', textTransform: 'uppercase', letterSpacing: -0.3, fontSize: wide ? 60 : 42, lineHeight: wide ? 60 : 42 }}>
              {title}
            </T>
          )}
        </View>
        {right}
      </View>
    </View>
  );
  const pad = wide
    ? { paddingTop: (tabbed ? TOP_NAV : 0) + Space.xxl, paddingBottom: Space.xxxl * 2 }
    : { paddingTop: insets.top + Space.md, paddingBottom: (tabbed ? TAB_BAR_SPACE : Space.xxxl) + insets.bottom };
  const width = wide ? styles.wideContent : null;
  return (
    <View style={styles.root}>
      <LinearGradient colors={isDark ? ['#0A1A33', Colors.bg, Colors.bgDeep] : ['#FFFFFF', Colors.bg, Colors.bgDeep]} locations={[0, 0.4, 1]} style={StyleSheet.absoluteFill} />
      <BlueprintGrid />
      {scroll ? (
        <ScrollView
          contentContainerStyle={[pad, styles.content, width, contentStyle]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          stickyHeaderIndices={!wide && sticky ? sticky.map((i) => i + (header ? 1 : 0)) : undefined}
          refreshControl={
            onRefresh ? (
              <RefreshControl
                tintColor={Colors.goldText}
                refreshing={refreshing}
                onRefresh={() => {
                  setRefreshing(true);
                  onRefresh();
                  setTimeout(() => setRefreshing(false), 600);
                }}
              />
            ) : undefined
          }>
          {header}
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, pad, styles.content, width, contentStyle]}>
          {header}
          {children}
        </View>
      )}
    </View>
  );
}

/** Circular torch-gold progress gauge with tick marks, like a pressure gauge. */
export function Gauge({ value, size = 120, stroke = 10, children }: { value: number; size?: number; stroke?: number; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = size / 2;
  const sweep = 270;
  const start = 135;
  const toXY = (deg: number, rad = r) => {
    const a = (deg * Math.PI) / 180;
    return [c + rad * Math.cos(a), c + rad * Math.sin(a)];
  };
  const arc = (from: number, to: number) => {
    const [x1, y1] = toXY(from);
    const [x2, y2] = toXY(to);
    const large = to - from > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
  };
  const v = Math.max(0.001, Math.min(1, value));
  const ticks = Array.from({ length: 28 }, (_, i) => start + (sweep / 27) * i);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <SvgGradient id="torch" x1="0" y1="1" x2="1" y2="0">
            <Stop offset="0" stopColor={Palette.skillsRed} />
            <Stop offset="1" stopColor={Palette.torch} />
          </SvgGradient>
        </Defs>
        {ticks.map((deg, i) => {
          const [x1, y1] = toXY(deg, r - stroke - 2);
          const [x2, y2] = toXY(deg, r - stroke - (i % 3 === 0 ? 9 : 5));
          return <Path key={i} d={`M ${x1} ${y1} L ${x2} ${y2}`} stroke={Colors.borderSoft} strokeWidth={1.2} />;
        })}
        <Path d={arc(start, start + sweep)} stroke="rgba(0,60,113,0.08)" strokeWidth={stroke} fill="none" strokeLinecap="round" />
        <Path d={arc(start, start + sweep * v)} stroke="url(#torch)" strokeWidth={stroke} fill="none" strokeLinecap="round" />
        {(() => {
          const [x, y] = toXY(start + sweep * v);
          return <Circle cx={x} cy={y} r={stroke / 2 + 2} fill={Palette.torch} stroke="#FFFFFF" strokeWidth={2} />;
        })()}
      </Svg>
      {children}
    </View>
  );
}

/** Live ticking countdown with stamped digit blocks. */
export function Countdown({ target, compact }: { target: string; compact?: boolean }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const p = countdownParts(new Date(target), now);
  const cells: [number, string][] = [
    [p.days, 'DAYS'],
    [p.hours, 'HRS'],
    [p.mins, 'MIN'],
    [p.secs, 'SEC'],
  ];
  return (
    <View style={{ flexDirection: 'row', gap: compact ? 6 : 8 }}>
      {cells.map(([n, l]) => (
        <View key={l} style={[styles.digit, compact && { paddingVertical: 6, minWidth: 48 }]}>
          <T v="stat" style={compact ? { fontSize: 26, lineHeight: 28 } : undefined}>
            {n.toString().padStart(2, '0')}
          </T>
          <T v="label" style={{ fontSize: 8.5, color: Colors.textFaint }}>
            {l}
          </T>
        </View>
      ))}
    </View>
  );
}

/** Avatar "stamp" with initials and level ring. */
export function Avatar({ name, size = 44, onPress }: { name: string; size?: number; onPress?: () => void }) {
  const points = usePoints();
  const lvl = levelFor(points);
  const initials =
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || '🐾';
  return (
    <Pressable onPress={onPress} hitSlop={8}>
      <Gauge value={lvl.progress} size={size + 10} stroke={3}>
        <View style={[styles.avatar, { width: size - 4, height: size - 4, borderRadius: size }]}>
          <T style={{ fontFamily: Fonts.display, fontSize: size * 0.38, color: Colors.onColor }}>{initials}</T>
        </View>
      </Gauge>
    </Pressable>
  );
}

export function useProfile() {
  return useApp((s) => s.profile);
}

export function StatBlock({ value, label, color = Colors.text }: { value: string | number; label: string; color?: string }) {
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <T v="stat" color={color} style={{ fontSize: 30, lineHeight: 32 }}>
        {value}
      </T>
      <T v="label" style={{ color: Colors.textFaint, fontSize: 9 }}>
        {label}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  content: { paddingHorizontal: Space.lg + 4 },
  wideContent: { width: '100%', maxWidth: 920, alignSelf: 'center', paddingHorizontal: 40 },
  header: { marginBottom: Space.lg },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: Colors.borderSoft,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,60,113,0.06)',
  },
  digit: {
    alignItems: 'center',
    minWidth: 62,
    paddingVertical: 8,
    paddingHorizontal: 6,
    backgroundColor: 'rgba(0,60,113,0.05)',
    borderWidth: 1,
    borderColor: Colors.borderSoft,
    borderRadius: Radius.sm,
  },
  avatar: { backgroundColor: Colors.blue, alignItems: 'center', justifyContent: 'center' },
});
