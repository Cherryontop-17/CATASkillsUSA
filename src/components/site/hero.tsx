import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

import { T } from '@/components/ui';
import { CATA } from '@/data/cata';
import { Contests } from '@/data/contests';
import { Photos, type PhotoId } from '@/data/photos';
import { Theme } from '@/data/skillsusa';
import { TOP_NAV, useLayout } from '@/lib/layout';
import { seasonStops, splitMs } from '@/lib/season';
import { useApp } from '@/store/useApp';

import { LogoMark } from './logo';
import { ThemeToggle } from './theme-toggle';

const RED = '#DA291C';
const GOLD = '#F0B82D';
const NAVY = '#061428';
const DUR = 4200;
const POSTER = 'BarlowCondensed_800ExtraBold';

const SLIDES: { word: string; team: string; photo: PhotoId; line: string }[] = [
  { word: 'at work.', team: 'All teams', photo: 'team', line: 'Official red blazers, one chapter, 106+ ways to compete.' },
  { word: 'in medicine.', team: 'Medical', photo: 'stage', line: 'Health Knowledge Bowl, Nurse Assisting, CPR/First Aid and more.' },
  { word: 'in IT.', team: 'IT', photo: 'it', line: 'Networking, cybersecurity, coding, web design.' },
  { word: 'in business.', team: 'Business & Art', photo: 'broadcast', line: 'Broadcast news, advertising design, entrepreneurship.' },
  { word: 'in engineering.', team: 'Engineering', photo: 'electrical', line: 'Robotics, electrical, drafting, engineering design.' },
];

/** One full-bleed background photo: cross-fades in and slowly pushes in (Ken Burns). */
function Slide({ id, active }: { id: PhotoId; active: boolean }) {
  const o = useSharedValue(active ? 1 : 0);
  const s = useSharedValue(1);
  useEffect(() => {
    o.value = withTiming(active ? 1 : 0, { duration: 900 });
    if (active) {
      s.value = 1.0;
      s.value = withTiming(1.12, { duration: DUR + 1500, easing: Easing.linear });
    }
  }, [active, o, s]);
  const st = useAnimatedStyle(() => ({ opacity: o.value, transform: [{ scale: s.value }] }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, st]}>
      <Image source={Photos[id].src} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="center" loading="eager" />
    </Animated.View>
  );
}

/** The changing headline word: old word slides up and out, new one slides up and in. */
function Word({ text, size }: { text: string; size: number }) {
  const v = useSharedValue(0);
  useEffect(() => {
    v.value = 0;
    v.value = withTiming(1, { duration: 520, easing: Easing.out(Easing.cubic) });
  }, [text, v]);
  const st = useAnimatedStyle(() => ({ opacity: v.value, transform: [{ translateY: (1 - v.value) * size * 0.5 }, { skewX: `${(1 - v.value) * -8}deg` }] }));
  return (
    <View style={{ height: size * 0.96, overflow: 'hidden', justifyContent: 'flex-end' }}>
      <Animated.Text accessibilityLiveRegion="polite" style={[{ fontFamily: POSTER, fontSize: size, lineHeight: size * 0.96, color: GOLD, textTransform: 'uppercase', letterSpacing: -1 }, st]}>
        {text}
      </Animated.Text>
    </View>
  );
}

/** Story-style progress bar under the active team chip. */
function StoryBar({ active, i }: { active: boolean; i: number }) {
  const p = useSharedValue(0);
  useEffect(() => {
    cancelAnimation(p);
    p.value = 0;
    if (active) p.value = withTiming(1, { duration: DUR, easing: Easing.linear });
  }, [active, i, p]);
  const st = useAnimatedStyle(() => ({ width: `${p.value * 100}%` }));
  return (
    <View style={styles.storyTrack}>
      <Animated.View style={[styles.storyFill, st]} />
    </View>
  );
}

function ScrollCue() {
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withRepeat(withSequence(withTiming(8, { duration: 700 }), withTiming(0, { duration: 700 })), -1);
  }, [y]);
  const st = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <Animated.View style={[styles.cue, st]}>
      <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 11, letterSpacing: 2, color: 'rgba(255,255,255,0.75)' }}>SCROLL</T>
      <View style={{ width: 2, height: 26, backgroundColor: GOLD, borderRadius: 1 }} />
    </Animated.View>
  );
}

/** Live countdown card to the next competition stop. */
function CountdownCard() {
  const events = useApp((s) => s.events);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const stops = seasonStops(events);
  const stop = stops.find((s) => s.date.getTime() > now) ?? stops[3];
  const p = splitMs(stop.date.getTime() - now);
  return (
    <Pressable onPress={() => router.push('/countdown')} style={({ hovered }: { hovered?: boolean }) => [styles.glass, hovered && { borderColor: GOLD }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={styles.liveDot} />
        <T style={styles.glassKicker}>Countdown · {stop.short}</T>
      </View>
      <View style={{ flexDirection: 'row', gap: 14, marginTop: 10 }}>
        {(
          [
            [p.days, 'days'],
            [p.hours, 'hrs'],
            [p.minutes, 'min'],
            [p.seconds, 'sec'],
          ] as const
        ).map(([n, l]) => (
          <View key={l} style={{ alignItems: 'center' }}>
            <T style={{ fontFamily: POSTER, fontSize: 44, lineHeight: 46, color: '#fff' }}>{String(n).padStart(2, '0')}</T>
            <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 11, letterSpacing: 1.2, color: '#C9D7EA', textTransform: 'uppercase' }}>{l}</T>
          </View>
        ))}
      </View>
      <T style={{ fontFamily: 'Barlow_600SemiBold', fontSize: 13, color: '#C9D7EA', marginTop: 10 }}>
        {stop.label}
        {stop.tba ? ' · date estimated' : ''}
      </T>
      <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 13.5, color: GOLD, marginTop: 6 }}>Open the countdown →</T>
    </Pressable>
  );
}

/**
 * The homepage hero: a full-screen, photo-led slideshow. Every few seconds the photo,
 * the headline word and the highlighted team change together, like stories.
 */
export function Hero({ ticket }: { ticket: ReactNode }) {
  const { wide, width } = useLayout();
  const { height } = useWindowDimensions();
  const onboarded = useApp((s) => s.onboarded);
  const first = useApp((s) => s.profile.name.split(' ')[0]);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setI((n) => (n + 1) % SLIDES.length), DUR);
    return () => clearTimeout(t);
  }, [i, paused]);

  const slide = SLIDES[i];
  const size = wide ? Math.min(140, width * 0.09) : Math.min(78, width * 0.19);
  const longest = Math.max(...SLIDES.map((s) => s.word.length));
  const wordSize = Math.min(size, (wide ? width * 0.55 : width - 40) / (longest * 0.42));
  const h = wide ? Math.max(700, height - TOP_NAV) : Math.max(560, height - 72);
  const narrow = width < 380;

  return (
    // Phones: content flows top-down (minHeight, not a fixed height) so it can never slide under the logo bar.
    <View style={{ height: wide ? h : undefined, minHeight: wide ? undefined : h, marginTop: wide ? TOP_NAV : 0, backgroundColor: NAVY, overflow: 'hidden' }}>
      {SLIDES.map((s, n) => (
        <Slide key={s.photo} id={s.photo} active={n === i} />
      ))}
      <LinearGradient
        colors={wide ? ['rgba(6,20,40,0.94)', 'rgba(6,20,40,0.72)', 'rgba(6,20,40,0.15)'] : ['rgba(6,20,40,0.55)', 'rgba(6,20,40,0.75)', 'rgba(6,20,40,0.97)']}
        start={wide ? { x: 0, y: 0 } : { x: 0, y: 0 }}
        end={wide ? { x: 1, y: 0 } : { x: 0, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient colors={['transparent', 'rgba(6,20,40,0.85)']} style={[StyleSheet.absoluteFill, { top: '60%' }]} />
      {/* brand slashes */}
      <View style={[styles.slash, { backgroundColor: RED, right: wide ? 70 : -30, width: wide ? 26 : 14 }]} />
      <View style={[styles.slash, { backgroundColor: GOLD, right: wide ? 110 : -6, width: wide ? 10 : 6 }]} />

      {!wide && (
        <View style={styles.mobileBar}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <LogoMark size={narrow ? 30 : 34} />
            <T style={{ fontFamily: POSTER, fontSize: narrow ? 19 : 22, color: '#fff', letterSpacing: 0.3 }}>
              CATA <T style={{ fontFamily: POSTER, fontSize: narrow ? 19 : 22, color: GOLD }}>SKILLSUSA</T>
            </T>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <ThemeToggle size={38} />
            <Pressable onPress={() => router.push(onboarded ? '/hub' : '/onboarding?mode=signin')} style={styles.mobileSignin}>
              <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 14, color: '#fff' }}>{onboarded ? 'My Hub' : 'Sign in'}</T>
            </Pressable>
          </View>
        </View>
      )}

      <View style={[wide ? styles.inner : styles.innerMobile, { paddingHorizontal: wide ? 48 : 20, paddingBottom: wide ? 64 : 24 }]}>
        <View style={{ flexDirection: wide ? 'row' : 'column', alignItems: wide ? 'flex-end' : 'stretch', gap: 32 }}>
          <View style={{ flex: wide ? 1 : undefined }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <View style={{ flexDirection: 'row', gap: 3 }}>
                {[RED, '#fff', GOLD].map((c) => (
                  <View key={c} style={{ width: 16, height: 6, backgroundColor: c, transform: [{ skewX: '-20deg' }] }} />
                ))}
              </View>
              <T numberOfLines={1} style={[styles.kicker, !wide && { fontSize: 11, letterSpacing: 1.6, flexShrink: 1 }]}>
                {CATA.state} · {CATA.short} Chapter · {Theme.year}
              </T>
            </View>
            <T style={{ fontFamily: POSTER, fontSize: size, lineHeight: size * 0.92, color: '#fff', textTransform: 'uppercase', letterSpacing: -1 }}>Champions</T>
            <Word text={slide.word} size={wordSize} />
            <T style={{ fontFamily: 'Barlow_500Medium', fontSize: wide ? 20 : 16, lineHeight: wide ? 30 : 24, color: '#DCE6F3', marginTop: wide ? 18 : 14, maxWidth: 580 }}>
              {CATA.school}’s SkillsUSA chapter. {Contests.length}+ career contests, Competition Sergeants every other Friday, and a road that ends in Atlanta.
            </T>
            <View style={wide ? { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 26 } : { gap: 10, marginTop: 22 }}>
              <Pressable onPress={() => router.push(onboarded ? '/hub' : '/onboarding')} style={({ hovered }: { hovered?: boolean }) => [styles.cta, !wide && styles.btnMobile, hovered && { transform: [{ translateY: -2 }] }]}>
                <T style={styles.ctaText}>{onboarded ? `Open your hub, ${first}` : 'Join the chapter'} →</T>
              </Pressable>
              <Pressable onPress={() => router.push('/prep')} style={({ hovered }: { hovered?: boolean }) => [styles.ghost, !wide && styles.btnMobile, hovered && { backgroundColor: 'rgba(255,255,255,0.12)' }]}>
                <T style={[styles.ctaText]}>Find your contest</T>
              </Pressable>
              <Pressable onPress={() => router.push('/parents')} style={({ hovered }: { hovered?: boolean }) => [styles.link, !wide && { alignSelf: 'center', paddingVertical: 6 }, hovered && { opacity: 0.75 }]}>
                <T style={[styles.ctaText, { color: GOLD }]}>For parents & guests</T>
              </Pressable>
            </View>
          </View>
          {wide && (
            <View style={{ width: 380, gap: 14 }}>
              <CountdownCard />
              {ticket}
            </View>
          )}
        </View>

        {/* team stories: tap to jump, hover to pause */}
        <View style={{ flexDirection: 'row', gap: wide ? 14 : 6, marginTop: wide ? 44 : 22 }} onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
          {SLIDES.map((s, n) => (
            <Pressable key={s.team} onPress={() => setI(n)} style={{ flex: 1, gap: 8 }} accessibilityRole="tab" accessibilityState={{ selected: n === i }}>
              <StoryBar active={n === i && !paused} i={i} />
              {n === i && paused && <View style={[styles.storyTrack, { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: GOLD }]} />}
              {wide ? (
                <View>
                  <T style={{ fontFamily: 'Barlow_800ExtraBold', fontSize: 15, color: n === i ? '#fff' : 'rgba(255,255,255,0.55)' }}>{s.team}</T>
                  <T numberOfLines={1} style={{ fontFamily: 'Barlow_500Medium', fontSize: 13, color: n === i ? '#C9D7EA' : 'rgba(201,215,234,0.45)', marginTop: 2 }}>
                    {s.line}
                  </T>
                </View>
              ) : (
                <T numberOfLines={1} style={{ fontFamily: 'Barlow_700Bold', fontSize: 11, textAlign: 'center', color: n === i ? '#fff' : 'rgba(255,255,255,0.5)' }}>
                  {s.team === 'Business & Art' ? 'Business' : s.team === 'All teams' ? 'All' : s.team}
                </T>
              )}
            </Pressable>
          ))}
        </View>
      </View>
      {wide && <ScrollCue />}
    </View>
  );
}

const styles = StyleSheet.create({
  inner: { position: 'absolute', left: 0, right: 0, bottom: 0, maxWidth: 1280, alignSelf: 'center', width: '100%' },
  innerMobile: { flex: 1, justifyContent: 'flex-end', paddingTop: 84, width: '100%' },
  btnMobile: { alignItems: 'center', paddingVertical: 14 },
  kicker: { fontFamily: 'Barlow_700Bold', fontSize: 13, letterSpacing: 2.2, color: '#fff', textTransform: 'uppercase' },
  slash: { position: 'absolute', top: -40, bottom: -40, transform: [{ skewX: '-16deg' }], opacity: 0.9 },
  mobileBar: { position: 'absolute', top: 0, left: 0, right: 0, paddingTop: 14, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', zIndex: 5 },
  mobileSignin: { paddingVertical: 9, paddingHorizontal: 16, borderRadius: 4, backgroundColor: RED },
  cta: { backgroundColor: RED, paddingVertical: 16, paddingHorizontal: 26, borderRadius: 4, shadowColor: RED, shadowOpacity: 0.45, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
  ghost: { borderWidth: 2, borderColor: 'rgba(255,255,255,0.8)', paddingVertical: 14, paddingHorizontal: 24, borderRadius: 4 },
  link: { paddingVertical: 16, paddingHorizontal: 6 },
  ctaText: { fontFamily: 'Barlow_700Bold', fontSize: 16.5, color: '#fff' },
  storyTrack: { height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.22)', overflow: 'hidden' },
  storyFill: { height: '100%', backgroundColor: GOLD },
  glass: { padding: 20, borderRadius: 8, backgroundColor: 'rgba(6,20,40,0.62)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', ...({ backdropFilter: 'blur(14px)' } as object) },
  glassKicker: { fontFamily: 'Barlow_700Bold', fontSize: 12, letterSpacing: 1.8, color: GOLD, textTransform: 'uppercase' },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: RED },
  cue: { position: 'absolute', bottom: 18, alignSelf: 'center', alignItems: 'center', gap: 6 },
});
