import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { T } from '@/components/ui';
import { Contests } from '@/data/contests';
import { Photos, type PhotoId } from '@/data/photos';
import { Theme } from '@/data/skillsusa';

import { LogoMark } from './logo';

const NAVY = '#061428';
const RED = '#DA291C';
const GOLD = '#F0B82D';
const KEY = 'cata-launched';
const TILES: PhotoId[] = ['team', 'it', 'stage', 'broadcast', 'electrical', 'wiring'];
const WORD = 'CATA';

/** Plays once per browser session (every cold start on phones). */
function alreadyPlayed() {
  if (Platform.OS === 'web' && typeof window !== 'undefined') return window.sessionStorage?.getItem(KEY) === '1';
  return false;
}

const clamp01 = (v: number) => {
  'worklet';
  return Math.min(1, Math.max(0, v));
};

/** One photo in the background wall; tiles land one after another. */
function Tile({ id, i, sv }: { id: PhotoId; i: number; sv: SharedValue<number> }) {
  const st = useAnimatedStyle(() => {
    const p = clamp01(sv.value * TILES.length * 0.55 - i * 0.45);
    return { opacity: p, transform: [{ scale: 1.25 - p * 0.25 }] };
  });
  return (
    <Animated.View style={[styles.tile, st]}>
      <Image source={Photos[id].src} style={StyleSheet.absoluteFill} contentFit="cover" loading="eager" />
    </Animated.View>
  );
}

/** One letter of the big wordmark; drops in from above with a slight overshoot. */
function Letter({ ch, i, sv, size }: { ch: string; i: number; sv: SharedValue<number>; size: number }) {
  const st = useAnimatedStyle(() => {
    const p = clamp01(sv.value * WORD.length * 0.7 - i * 0.6);
    return { opacity: p, transform: [{ translateY: interpolate(p, [0, 0.7, 1], [-size * 0.6, size * 0.06, 0]) }, { scale: interpolate(p, [0, 1], [1.6, 1]) }] };
  });
  return <Animated.Text style={[styles.letter, { fontSize: size, lineHeight: size * 0.95 }, st]}>{ch}</Animated.Text>;
}

/** Counts up from 0 once `start` is true. */
function Count({ to, start, suffix = '' }: { to: number; start: boolean; suffix?: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!start) return;
    let raf = 0;
    const t0 = Date.now();
    const tick = () => {
      const p = Math.min(1, (Date.now() - t0) / 800);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, to]);
  return (
    <T style={styles.countNum}>
      {n}
      {suffix}
    </T>
  );
}

/**
 * Launchpad: the opening sequence.
 * A wall of chapter photos builds behind the shield, C-A-T-A slams in letter by letter,
 * a red SkillsUSA band sweeps across, the chapter's numbers count up, then a red-and-gold
 * diagonal wipe crosses the screen and reveals the homepage. Tap anywhere to skip.
 */
export function Launchpad() {
  const [done, setDone] = useState(alreadyPlayed);
  const [counting, setCounting] = useState(false);
  const { width: W, height: H } = useWindowDimensions();
  const wide = W >= 700;
  const big = Math.min(wide ? 220 : 150, W * 0.36);

  const tiles = useSharedValue(0);
  const logo = useSharedValue(0);
  const letters = useSharedValue(0);
  const band = useSharedValue(0);
  const stats = useSharedValue(0);
  const wipe = useSharedValue(0);

  const finish = () => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') window.sessionStorage?.setItem(KEY, '1');
    setDone(true);
  };
  const skip = () => {
    if (wipe.value > 0) return;
    wipe.value = withTiming(1, { duration: 750, easing: Easing.inOut(Easing.cubic) }, (ok) => {
      if (ok) runOnJS(finish)();
    });
  };

  useEffect(() => {
    if (done) return;
    const out = Easing.out(Easing.cubic);
    tiles.value = withTiming(1, { duration: 1400, easing: out });
    logo.value = withDelay(150, withTiming(1, { duration: 600, easing: Easing.out(Easing.back(1.8)) }));
    letters.value = withDelay(550, withTiming(1, { duration: 700, easing: Easing.linear }));
    band.value = withDelay(1250, withTiming(1, { duration: 450, easing: out }));
    stats.value = withDelay(1550, withTiming(1, { duration: 500, easing: out }));
    const c = setTimeout(() => setCounting(true), 1550);
    wipe.value = withDelay(
      3100,
      withTiming(1, { duration: 850, easing: Easing.inOut(Easing.cubic) }, (ok) => {
        if (ok) runOnJS(finish)();
      }),
    );
    return () => clearTimeout(c);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The stage disappears at the exact moment the wipe covers the screen.
  const stageS = useAnimatedStyle(() => ({ opacity: wipe.value < 0.5 ? 1 : 0 }));
  const wipeS = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(wipe.value, [0, 1], [-(W * 2 + H * 0.5), W * 2 + H * 0.5]) }, { skewX: '-18deg' }] }));
  const logoS = useAnimatedStyle(() => ({ opacity: logo.value, transform: [{ scale: 0.4 + logo.value * 0.6 }, { rotate: `${(1 - logo.value) * -20}deg` }] }));
  const bandS = useAnimatedStyle(() => ({ transform: [{ skewX: '-12deg' }, { scaleX: band.value }] }));
  const bandText = useAnimatedStyle(() => ({ opacity: clamp01(band.value * 2 - 1) }));
  const statsS = useAnimatedStyle(() => ({ opacity: stats.value, transform: [{ translateY: (1 - stats.value) * 24 }] }));
  const barS = useAnimatedStyle(() => ({ width: `${clamp01((tiles.value + letters.value + band.value + stats.value) / 4) * 100}%` }));

  if (done) return null;

  const cols = wide ? 3 : 2;
  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 1000 }]} pointerEvents="box-none">
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: NAVY }, stageS]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={skip} accessibilityRole="button" accessibilityLabel="Skip intro">
          {/* photo wall */}
          <View style={[StyleSheet.absoluteFill, styles.wall]}>
            {TILES.map((id, i) => (
              <View key={id} style={{ width: `${100 / cols}%`, height: `${100 / (TILES.length / cols)}%`, padding: 3 }}>
                <Tile id={id} i={i} sv={tiles} />
              </View>
            ))}
          </View>
          <LinearGradient colors={['rgba(6,20,40,0.35)', 'rgba(6,20,40,0.72)', 'rgba(6,20,40,0.9)']} locations={[0, 0.55, 1]} style={StyleSheet.absoluteFill} />

          {/* center stage */}
          <View style={[styles.center, !wide && { paddingHorizontal: 16 }]}>
            <Animated.View style={logoS}>
              <LogoMark size={wide ? 92 : 74} />
            </Animated.View>

            <View style={{ flexDirection: 'row', marginTop: 10 }}>
              {WORD.split('').map((ch, i) => (
                <Letter key={i} ch={ch} i={i} sv={letters} size={big} />
              ))}
            </View>

            <View style={{ marginTop: -big * 0.06, alignItems: 'center', justifyContent: 'center' }}>
              <Animated.View style={[styles.band, { width: Math.min(big * 2.5, W - 32), height: big * 0.36 }, bandS]} />
              <Animated.Text numberOfLines={1} style={[styles.bandText, { fontSize: wide ? big * 0.27 : Math.min(big * 0.27, (W - 70) / 11) }, bandText]}>SkillsUSA · {Theme.year}</Animated.Text>
            </View>

            <Animated.View style={[styles.stats, statsS]}>
              {(
                [
                  [Contests.length, '+', 'contests'],
                  [4, '', 'teams'],
                  [12, '', 'officers'],
                  [1, '', 'chapter'],
                ] as const
              ).map(([n, suf, l], i) => (
                <View key={l} style={[styles.stat, !wide && { paddingHorizontal: W < 380 ? 8 : 12, minWidth: 0 }, i > 0 && styles.statDivider]}>
                  <Count to={n} suffix={suf} start={counting} />
                  <T style={styles.countLabel}>{l}</T>
                </View>
              ))}
            </Animated.View>

            <View style={styles.track}>
              <Animated.View style={[styles.fill, barS]} />
            </View>
          </View>
          <T style={styles.skip}>Tap to skip</T>
        </Pressable>
      </Animated.View>

      {/* the wipe: gold edge, red slab, white pinstripe, gold edge */}
      <Animated.View pointerEvents="none" style={[styles.wipe, { left: -W * 0.45, top: -H * 0.2, height: H * 1.4 }, wipeS]}>
        <View style={{ width: W * 0.05, backgroundColor: GOLD }} />
        <View style={{ width: W * 1.7, backgroundColor: RED }} />
        <View style={{ width: W * 0.02, backgroundColor: '#FFFFFF' }} />
        <View style={{ width: W * 0.06, backgroundColor: GOLD }} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wall: { flexDirection: 'row', flexWrap: 'wrap', padding: 3 },
  tile: { flex: 1, overflow: 'hidden', borderRadius: 4, backgroundColor: '#0B2545' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  letter: { fontFamily: 'BarlowCondensed_800ExtraBold', color: '#FFFFFF', letterSpacing: 2 },
  band: { position: 'absolute', backgroundColor: RED, transformOrigin: 'left' },
  bandText: { fontFamily: 'BarlowCondensed_800ExtraBold', color: '#FFFFFF', letterSpacing: 3, textTransform: 'uppercase' },
  stats: { flexDirection: 'row', marginTop: 34, backgroundColor: 'rgba(255,255,255,0.07)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', borderRadius: 6 },
  stat: { paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center', minWidth: 74 },
  statDivider: { borderLeftWidth: 1, borderLeftColor: 'rgba(255,255,255,0.14)' },
  countNum: { fontFamily: 'BarlowCondensed_800ExtraBold', fontSize: 34, lineHeight: 36, color: GOLD },
  countLabel: { fontFamily: 'Barlow_700Bold', fontSize: 11, letterSpacing: 1.4, color: '#C9D7EA', textTransform: 'uppercase' },
  track: { width: 220, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.14)', marginTop: 30, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: RED, borderRadius: 2 },
  skip: { position: 'absolute', bottom: 30, alignSelf: 'center', fontFamily: 'Barlow_600SemiBold', fontSize: 12.5, color: 'rgba(255,255,255,0.55)', letterSpacing: 0.6 },
  wipe: { position: 'absolute', flexDirection: 'row' },
});
