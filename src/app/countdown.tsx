import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { Glow } from '@/components/site/art';
import { Icon, T } from '@/components/ui';
import { isProgressCheck } from '@/data/cata';
import { Links } from '@/data/skillsusa';
import { useLayout } from '@/lib/layout';
import { SEASON_START, seasonStops, splitMs, type StopKey } from '@/lib/season';
import { useApp } from '@/store/useApp';

const NAVY = '#061428';
const RED = '#DA291C';
const GOLD = '#F0B82D';
const DIM = '#C9D7EA';
const POSTER = 'BarlowCondensed_800ExtraBold';
const CHECK_KEY = 'cata-countdown-checklist';

const CHECKLIST = [
  'Pick your contest and confirm it with your Competition Sergeant',
  'Pay national membership (deadline March 1)',
  'Read your contest’s technical standard on Pathful',
  'Bring real progress to every progress check',
  'Do one full, timed practice run',
  'Write or update your résumé (many contests require one)',
  'Get official competition attire ready',
  'Practice your presentation at a Friday meeting',
];

/** One digit that flips in whenever it changes. */
function Digit({ d, size }: { d: string; size: number }) {
  const v = useSharedValue(1);
  useEffect(() => {
    v.value = 0;
    v.value = withTiming(1, { duration: 380, easing: Easing.out(Easing.back(1.4)) });
  }, [d, v]);
  const st = useAnimatedStyle(() => ({ opacity: 0.3 + v.value * 0.7, transform: [{ perspective: 400 }, { rotateX: `${(1 - v.value) * 80}deg` }] }));
  return (
    <View style={[styles.digit, { width: size * 0.62, height: size * 1.05 }]}>
      <Animated.Text style={[{ fontFamily: POSTER, fontSize: size, lineHeight: size * 1.05, color: '#fff', textAlign: 'center' }, st]}>{d}</Animated.Text>
      <View style={styles.digitSeam} />
    </View>
  );
}

function Unit({ n, label, size, pad = 2 }: { n: number; label: string; size: number; pad?: number }) {
  const str = String(n).padStart(pad, '0');
  return (
    <View style={{ alignItems: 'center', gap: 10 }}>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {str.split('').map((c, i) => (
          <Digit key={i} d={c} size={size} />
        ))}
      </View>
      <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 13, letterSpacing: 2.4, color: GOLD, textTransform: 'uppercase' }}>{label}</T>
    </View>
  );
}

function Ring({ value, size = 180 }: { value: number; size?: number }) {
  const r = size / 2 - 12;
  const c = 2 * Math.PI * r;
  return (
    <Svg width={size} height={size}>
      <Circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.12)" strokeWidth={12} fill="none" />
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={RED}
        strokeWidth={12}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={`${c} ${c}`}
        strokeDashoffset={c * (1 - value)}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </Svg>
  );
}

export default function Countdown() {
  const insets = useSafeAreaInsets();
  const { wide, width } = useLayout();
  const params = useLocalSearchParams<{ to?: string }>();
  const events = useApp((s) => s.events);
  const stops = useMemo(() => seasonStops(events), [events]);
  const [key, setKey] = useState<StopKey>((stops.find((s) => s.key === params.to)?.key as StopKey) ?? 'regionals');
  const [now, setNow] = useState(() => Date.now());
  const [done, setDone] = useState<number[]>([]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    AsyncStorage.getItem(CHECK_KEY).then((v) => v && setDone(JSON.parse(v)));
  }, []);
  const toggle = (i: number) => {
    const next = done.includes(i) ? done.filter((x) => x !== i) : [...done, i];
    setDone(next);
    AsyncStorage.setItem(CHECK_KEY, JSON.stringify(next));
  };

  const stop = stops.find((s) => s.key === key)!;
  const target = stop.date.getTime();
  const p = splitMs(target - now);
  const passed = target <= now;
  const season = Math.min(1, Math.max(0, (now - SEASON_START.getTime()) / (target - SEASON_START.getTime())));

  const before = events.filter((e) => new Date(e.start).getTime() > now && new Date(e.start).getTime() < target);
  const fridays = before.filter((e) => e.id.startsWith('m-'));
  const checks = fridays.filter((e) => isProgressCheck(new Date(e.start)));
  const weeks = Math.max(0, Math.floor((target - now) / (7 * 86_400_000)));
  const milestones = before.filter((e) => !e.id.startsWith('m-')).slice(0, 6);

  const digit = wide ? 104 : Math.min(58, (width - 70) / 9);

  return (
    <View style={{ flex: 1, backgroundColor: NAVY }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 60 }}>
        <Glow color={RED} size={900} opacity={0.18} style={{ left: -380, top: -300 }} />
        <Glow color={GOLD} size={700} opacity={0.08} style={{ right: -260, top: 200 }} />
        <View style={[styles.wrap, { paddingHorizontal: wide ? 40 : 20 }]}>
          <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={styles.back} accessibilityRole="button" accessibilityLabel="Back">
            <Icon name="arrow-back" size={18} color="#fff" />
            <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 14, color: '#fff' }}>Back</T>
          </Pressable>

          <T style={styles.kicker}>Countdown</T>
          <T style={{ fontFamily: POSTER, fontSize: wide ? 72 : 44, lineHeight: wide ? 72 : 46, color: '#fff', textTransform: 'uppercase', marginTop: 6 }}>
            {passed ? `${stop.short} is here.` : `Countdown to ${stop.short}.`}
          </T>

          {/* target switcher */}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 20, flexWrap: 'wrap' }}>
            {stops.map((s) => (
              <Pressable key={s.key} onPress={() => setKey(s.key)} style={[styles.pill, s.key === key && { backgroundColor: RED, borderColor: RED }]}>
                <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 14, color: '#fff' }}>{s.short}</T>
              </Pressable>
            ))}
          </View>

          {/* the clock */}
          <View style={[styles.clock, { flexDirection: 'row', gap: wide ? 22 : 8, paddingVertical: wide ? 44 : 26 }]}>
            <Unit n={p.days} label="Days" size={digit} pad={p.days > 99 ? 3 : 2} />
            <T style={[styles.colon, { fontSize: digit * 0.8 }]}>:</T>
            <Unit n={p.hours} label="Hours" size={digit} />
            <T style={[styles.colon, { fontSize: digit * 0.8 }]}>:</T>
            <Unit n={p.minutes} label="Min" size={digit} />
            <T style={[styles.colon, { fontSize: digit * 0.8 }]}>:</T>
            <Unit n={p.seconds} label="Sec" size={digit} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Icon name="location" size={16} color={GOLD} />
            <T style={{ fontFamily: 'Barlow_600SemiBold', fontSize: 15.5, color: DIM }}>
              {stop.label} · {stop.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </T>
            {stop.tba && (
              <View style={{ backgroundColor: GOLD, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 3 }}>
                <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 11, color: NAVY, letterSpacing: 0.8 }}>ESTIMATED DATE · CONFIRM WITH ADVISOR</T>
              </View>
            )}
          </View>

          {/* numbers */}
          <View style={{ flexDirection: wide ? 'row' : 'column', gap: 16, marginTop: 40 }}>
            <View style={[styles.card, { alignItems: 'center', flexDirection: 'row', gap: 20, flex: wide ? 1.2 : undefined }]}>
              <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                <Ring value={season} size={wide ? 150 : 120} />
                <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
                  <T style={{ fontFamily: POSTER, fontSize: 38, color: '#fff' }}>{Math.round(season * 100)}%</T>
                </View>
              </View>
              <View style={{ flex: 1 }}>
                <T style={styles.cardKicker}>Season progress</T>
                <T style={{ fontFamily: 'Barlow_500Medium', fontSize: 15.5, lineHeight: 23, color: DIM, marginTop: 6 }}>
                  How much of the road from the August kickoff to {stop.short} is already behind you.
                </T>
              </View>
            </View>
            {(
              [
                [weeks, 'weeks left', 'calendar'],
                [fridays.length, 'Friday meetings', 'people'],
                [checks.length, 'progress checks', 'checkmark-done'],
              ] as const
            ).map(([n, l, icon]) => (
              <View key={l} style={[styles.card, { flex: wide ? 1 : undefined }]}>
                <Icon name={icon} size={22} color={GOLD} />
                <T style={{ fontFamily: POSTER, fontSize: 58, lineHeight: 60, color: '#fff', marginTop: 8 }}>{n}</T>
                <T style={styles.cardKicker}>{l}</T>
              </View>
            ))}
          </View>

          <View style={{ flexDirection: wide ? 'row' : 'column', gap: 16, marginTop: 16 }}>
            {/* checklist */}
            <View style={[styles.card, { flex: 1 }]}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <T style={styles.cardTitle}>Before {stop.short}</T>
                <T style={{ fontFamily: POSTER, fontSize: 26, color: GOLD }}>
                  {done.length}/{CHECKLIST.length}
                </T>
              </View>
              <View style={styles.bar}>
                <View style={{ height: '100%', width: `${(done.length / CHECKLIST.length) * 100}%`, backgroundColor: GOLD }} />
              </View>
              {CHECKLIST.map((c, i) => {
                const on = done.includes(i);
                return (
                  <Pressable key={c} onPress={() => toggle(i)} style={styles.checkRow} accessibilityRole="checkbox" accessibilityState={{ checked: on }}>
                    <View style={[styles.box, on && { backgroundColor: RED, borderColor: RED }]}>{on && <Icon name="checkmark" size={16} color="#fff" />}</View>
                    <T style={{ flex: 1, fontFamily: 'Barlow_600SemiBold', fontSize: 15.5, color: on ? 'rgba(255,255,255,0.5)' : '#fff', textDecorationLine: on ? 'line-through' : 'none' }}>{c}</T>
                  </Pressable>
                );
              })}
              <T style={{ fontFamily: 'Barlow_500Medium', fontSize: 12.5, color: 'rgba(201,215,234,0.6)', marginTop: 10 }}>Saved on this device.</T>
            </View>

            {/* milestones */}
            <View style={[styles.card, { flex: 1 }]}>
              <T style={styles.cardTitle}>On the way there</T>
              {milestones.length === 0 && <T style={{ fontFamily: 'Barlow_500Medium', fontSize: 15, color: DIM, marginTop: 12 }}>No other dates before {stop.short}.</T>}
              {milestones.map((e) => {
                const d = new Date(e.start);
                const days = Math.ceil((d.getTime() - now) / 86_400_000);
                return (
                  <Pressable key={e.id} onPress={() => router.push(`/event/${e.id}`)} style={styles.mile}>
                    <View style={styles.mileDate}>
                      <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 11, color: GOLD }}>{d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}</T>
                      <T style={{ fontFamily: POSTER, fontSize: 26, lineHeight: 28, color: '#fff' }}>{d.getDate()}</T>
                    </View>
                    <View style={{ flex: 1 }}>
                      <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 15.5, color: '#fff' }}>{e.title}</T>
                      <T style={{ fontFamily: 'Barlow_500Medium', fontSize: 13, color: DIM }}>in {days} days</T>
                    </View>
                    <Icon name="chevron-forward" size={18} color={DIM} />
                  </Pressable>
                );
              })}
              <Pressable onPress={() => router.push('/events')} style={{ marginTop: 14 }}>
                <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 14.5, color: GOLD }}>Full calendar →</T>
              </Pressable>
              <Pressable onPress={() => import('expo-web-browser').then((w) => w.openBrowserAsync(Links.pathful))} style={{ marginTop: 10 }}>
                <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 14.5, color: GOLD }}>Technical standards on Pathful →</T>
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', maxWidth: 1180, alignSelf: 'center' },
  back: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.1)', marginBottom: 28 },
  kicker: { fontFamily: 'Barlow_700Bold', fontSize: 13, letterSpacing: 2.4, color: GOLD, textTransform: 'uppercase' },
  pill: { paddingVertical: 10, paddingHorizontal: 18, borderRadius: 999, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.25)' },
  clock: { justifyContent: 'center', alignItems: 'flex-start', marginTop: 30, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  digit: { backgroundColor: '#0E2747', borderRadius: 8, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  digitSeam: { position: 'absolute', left: 0, right: 0, top: '50%', height: 2, backgroundColor: 'rgba(6,20,40,0.85)' },
  colon: { fontFamily: POSTER, color: 'rgba(255,255,255,0.35)', marginTop: 4 },
  card: { padding: 22, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  cardKicker: { fontFamily: 'Barlow_700Bold', fontSize: 12.5, letterSpacing: 1.8, color: GOLD, textTransform: 'uppercase' },
  cardTitle: { fontFamily: POSTER, fontSize: 30, color: '#fff', textTransform: 'uppercase' },
  bar: { height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.1)', overflow: 'hidden', marginTop: 10, marginBottom: 8 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.07)' },
  box: { width: 24, height: 24, borderRadius: 5, borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)', alignItems: 'center', justifyContent: 'center' },
  mile: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.07)' },
  mileDate: { width: 52, alignItems: 'center', paddingVertical: 6, borderRadius: 6, backgroundColor: 'rgba(218,41,28,0.18)' },
});
