import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';

import { T } from '@/components/ui';
import { CATA } from '@/data/cata';
import { Theme } from '@/data/skillsusa';

import { LogoMark } from './logo';

const NAVY = '#0B2545';
const RED = '#DA291C';
const GOLD = '#F0B82D';
const KEY = 'cata-launched';

/** Plays once per browser session (every cold start on phones). */
function alreadyPlayed() {
  if (Platform.OS === 'web' && typeof window !== 'undefined') return window.sessionStorage?.getItem(KEY) === '1';
  return false;
}

/**
 * Launchpad: the branded intro that plays when the app opens.
 * Logo lands, the red / white / gold stripes sweep in, the chapter name rises,
 * a launch bar fills, then the whole panel lifts away to reveal the homepage.
 * Tap anywhere to skip.
 */
export function Launchpad() {
  const [done, setDone] = useState(alreadyPlayed);
  const { width } = useWindowDimensions();
  const titleSize = Math.min(56, (width - 48) / 7.2);

  const logo = useSharedValue(0);
  const stripes = useSharedValue(0);
  const title = useSharedValue(0);
  const bar = useSharedValue(0);
  const lift = useSharedValue(0);

  const finish = () => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') window.sessionStorage?.setItem(KEY, '1');
    setDone(true);
  };

  useEffect(() => {
    if (done) return;
    const ease = Easing.out(Easing.cubic);
    logo.value = withTiming(1, { duration: 650, easing: Easing.out(Easing.back(1.6)) });
    stripes.value = withDelay(350, withTiming(1, { duration: 600, easing: ease }));
    title.value = withDelay(600, withTiming(1, { duration: 650, easing: ease }));
    bar.value = withDelay(800, withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.cubic) }));
    lift.value = withDelay(
      2150,
      withSequence(
        withTiming(1, { duration: 650, easing: Easing.in(Easing.cubic) }, (ok) => {
          if (ok) runOnJS(finish)();
        }),
      ),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const panel = useAnimatedStyle(() => ({ transform: [{ translateY: `${-lift.value * 100}%` }] }));
  const logoS = useAnimatedStyle(() => ({ opacity: logo.value, transform: [{ scale: 0.6 + logo.value * 0.4 }, { rotate: `${(1 - logo.value) * -12}deg` }] }));
  const s0 = useAnimatedStyle(() => ({ transform: [{ skewX: '-20deg' }, { scaleX: Math.min(1, Math.max(0, stripes.value * 1.6)) }] }));
  const s1 = useAnimatedStyle(() => ({ transform: [{ skewX: '-20deg' }, { scaleX: Math.min(1, Math.max(0, stripes.value * 1.6 - 0.3)) }] }));
  const s2 = useAnimatedStyle(() => ({ transform: [{ skewX: '-20deg' }, { scaleX: Math.min(1, Math.max(0, stripes.value * 1.6 - 0.6)) }] }));
  const titleS = useAnimatedStyle(() => ({ opacity: title.value, transform: [{ translateY: (1 - title.value) * 28 }] }));
  const barS = useAnimatedStyle(() => ({ width: `${bar.value * 100}%` }));

  if (done) return null;

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.panel, panel]}>
      <Pressable style={styles.center} onPress={finish} accessibilityLabel="Skip intro">
        <Animated.View style={logoS}>
          <LogoMark size={108} />
        </Animated.View>

        <View style={{ gap: 6, marginTop: 28, width: 220 }}>
          {[
            [s0, RED],
            [s1, '#FFFFFF'],
            [s2, GOLD],
          ].map(([st, c], i) => (
            <Animated.View key={i} style={[styles.stripe, { backgroundColor: c as string, transformOrigin: i % 2 ? 'right' : 'left' }, st as object]} />
          ))}
        </View>

        <Animated.View style={[{ alignItems: 'center', marginTop: 28 }, titleS]}>
          <T style={[styles.title, { fontSize: titleSize, lineHeight: titleSize * 1.05 }]} numberOfLines={1}>
            {CATA.short} <T style={[styles.title, { fontSize: titleSize, lineHeight: titleSize * 1.05, color: RED }]}>SkillsUSA</T>
          </T>
          <T style={styles.sub}>Champions at work · {Theme.year}</T>
        </Animated.View>

        <View style={styles.track}>
          <Animated.View style={[styles.fill, barS]} />
        </View>
        <T style={styles.skip}>Tap to skip</T>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  panel: { backgroundColor: NAVY, zIndex: 1000 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  stripe: { height: 8, borderRadius: 2 },
  title: { fontFamily: 'BarlowCondensed_800ExtraBold', fontSize: 56, lineHeight: 58, color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: 0.5 },
  sub: { fontFamily: 'Barlow_700Bold', fontSize: 13, letterSpacing: 2.4, color: GOLD, textTransform: 'uppercase', marginTop: 4 },
  track: { width: 220, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.14)', marginTop: 40, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: RED, borderRadius: 2 },
  skip: { position: 'absolute', bottom: 36, fontFamily: 'Barlow_600SemiBold', fontSize: 12.5, color: 'rgba(255,255,255,0.45)', letterSpacing: 0.6 },
});
