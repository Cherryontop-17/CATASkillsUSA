import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

import { Icon, T } from '@/components/ui';
import { SeedEvents } from '@/data/calendar';
import { useLayout } from '@/lib/layout';
import { useApp } from '@/store/useApp';

const RED = '#DA291C';
const GOLD = '#F0B82D';
const SKY = '#8CB8EB';

type Pt = [number, number];
type Seg = { a: Pt; c1: Pt; c2: Pt; b: Pt };

// The route, in a 1000 × 420 canvas. Start = season kickoff, then the four stops.
const START: Pt = [40, 360];
const STOPS_XY: Pt[] = [
  [230, 250],
  [450, 320],
  [690, 170],
  [930, 80],
];
const SEGS: Seg[] = [
  { a: START, c1: [110, 360], c2: [150, 250], b: STOPS_XY[0] },
  { a: STOPS_XY[0], c1: [320, 250], c2: [330, 330], b: STOPS_XY[1] },
  { a: STOPS_XY[1], c1: [580, 310], c2: [560, 170], b: STOPS_XY[2] },
  { a: STOPS_XY[2], c1: [820, 170], c2: [830, 80], b: STOPS_XY[3] },
];

function bez(s: Seg, t: number): Pt {
  const u = 1 - t;
  const x = u * u * u * s.a[0] + 3 * u * u * t * s.c1[0] + 3 * u * t * t * s.c2[0] + t * t * t * s.b[0];
  const y = u * u * u * s.a[1] + 3 * u * u * t * s.c1[1] + 3 * u * t * t * s.c2[1] + t * t * t * s.b[1];
  return [x, y];
}
/** Point at overall progress p ∈ [0,1] (each segment gets an equal share). */
function at(p: number): Pt {
  const n = SEGS.length;
  const q = Math.min(0.99999, Math.max(0, p)) * n;
  const i = Math.floor(q);
  return bez(SEGS[i], q - i);
}
const pathD = (segs: Seg[]) => `M ${segs[0].a.join(' ')} ` + segs.map((s) => `C ${s.c1.join(' ')} ${s.c2.join(' ')} ${s.b.join(' ')}`).join(' ');

/** Partial path from 0 to progress p, sampled into a polyline. */
function partial(p: number) {
  if (p <= 0) return '';
  const steps = Math.max(2, Math.round(p * 160));
  let d = '';
  for (let k = 0; k <= steps; k++) {
    const [x, y] = at((p * k) / steps);
    d += `${k ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  return d;
}

const STOPS = [
  { id: 'c-local', level: 'Chapter', name: 'CATA Local Championships', where: 'CATA · Monroe', icon: 'school', blurb: 'Our own qualifying round. Show your sergeants what two months of progress checks built.' },
  { id: 's-region', level: 'Regional', name: 'NC Regional Championships', where: 'North Carolina', icon: 'map', blurb: 'Face chapters from across the region. Top finishers move on to State.' },
  { id: 's-slc', level: 'State', name: 'NC State Leadership & Skills Conference', where: 'North Carolina', icon: 'location', blurb: 'The state’s best in every contest. Gold medalists earn a ticket to Nationals.' },
  { id: 'n-nlsc', level: 'National', name: 'National Leadership & Skills Conference', where: 'Atlanta, Georgia', icon: 'flag', blurb: '6,000+ competitors, one week, national titles on the line. This is the goal.' },
];

const SEASON_START = new Date(2026, 7, 1).getTime();

/**
 * Road to Atlanta: an animated route map of the competition season. A comet runs
 * the route, a "You are here" marker sits at today's date, and each stop can be
 * tapped for details.
 */
export function RoadToAtlanta() {
  const { wide } = useLayout();
  const events = useApp((s) => s.events);
  const [now] = useState(() => Date.now());
  const [t, setT] = useState(0);
  const [sel, setSel] = useState(0);

  // Comet loop (~30 fps).
  useEffect(() => {
    let raf = 0;
    let last = 0;
    const t0 = performance.now();
    const tick = (ts: number) => {
      if (ts - last > 33) {
        setT(((ts - t0) / 7000) % 1);
        last = ts;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const dates = useMemo(
    () => STOPS.map((s) => new Date((events.find((e) => e.id === s.id) ?? SeedEvents.find((e) => e.id === s.id))!.start).getTime()),
    [events],
  );
  const tba = useMemo(() => STOPS.map((s) => !!(events.find((e) => e.id === s.id) ?? SeedEvents.find((e) => e.id === s.id))?.tba), [events]);

  // Where is "today" along the route? Interpolate between stop dates.
  const today = useMemo(() => {
    const marks = [SEASON_START, ...dates];
    const n = SEGS.length;
    for (let i = 0; i < n; i++) {
      if (now <= marks[i + 1]) return (i + Math.max(0, (now - marks[i]) / (marks[i + 1] - marks[i]))) / n;
    }
    return 1;
  }, [dates, now]);

  const here = at(today);
  const comet = at(t);
  const trail = [0.012, 0.024, 0.036, 0.048, 0.06].map((d) => at(Math.max(0, t - d)));
  const pulse = (Math.sin(t * Math.PI * 14) + 1) / 2;
  const s = STOPS[sel];
  const daysTo = Math.ceil((dates[sel] - now) / 86_400_000);
  // Phones get a taller crop so the route isn't tiny.
  const vbY = wide ? 0 : -110;
  const vbH = wide ? 420 : 640;
  const k = wide ? 1 : 1.9; // scale marks up on small screens
  const top = (y: number) => `${((y - vbY) / vbH) * 100}%` as const;

  return (
    <View style={{ marginTop: 40 }}>
      <View style={[styles.mapWrap, { aspectRatio: 1000 / vbH }]}>
        <Svg viewBox={`0 ${vbY} 1000 ${vbH}`} width="100%" height="100%">
          <Defs>
            <LinearGradient id="roadDone" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={RED} />
              <Stop offset="1" stopColor={GOLD} />
            </LinearGradient>
            <RadialGradient id="cometGlow" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
              <Stop offset="0.35" stopColor={GOLD} stopOpacity={0.7} />
              <Stop offset="1" stopColor={GOLD} stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id="atl" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={GOLD} stopOpacity={0.45} />
              <Stop offset="1" stopColor={GOLD} stopOpacity={0} />
            </RadialGradient>
          </Defs>

          {/* topo contour lines for texture */}
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <Path key={k} d={`M -20 ${120 + k * 55} C 250 ${60 + k * 60}, 520 ${210 + k * 40}, 1020 ${90 + k * 58}`} stroke="rgba(140,184,235,0.07)" strokeWidth={1.5} fill="none" />
          ))}

          {/* Atlanta glow */}
          <Circle cx={STOPS_XY[3][0]} cy={STOPS_XY[3][1]} r={90} fill="url(#atl)" />

          {/* full route */}
          <Path d={pathD(SEGS)} stroke="rgba(255,255,255,0.18)" strokeWidth={4 * k} strokeDasharray={`2 ${12 * k}`} strokeLinecap="round" fill="none" />
          {/* travelled so far */}
          <Path d={partial(today)} stroke="url(#roadDone)" strokeWidth={6 * k} strokeLinecap="round" fill="none" />

          {/* comet */}
          {trail.map(([x, y], i) => (
            <Circle key={i} cx={x} cy={y} r={(7 - i) * k} fill={GOLD} opacity={0.5 - i * 0.09} />
          ))}
          <Circle cx={comet[0]} cy={comet[1]} r={22 * k} fill="url(#cometGlow)" />
          <Circle cx={comet[0]} cy={comet[1]} r={5 * k} fill="#FFFFFF" />

          {/* season start */}
          <Circle cx={START[0]} cy={START[1]} r={7 * k} fill={SKY} />

          {/* stops */}
          {STOPS_XY.map(([x, y], i) => {
            const reached = today >= (i + 1) / SEGS.length;
            const on = i === sel;
            const last = i === STOPS_XY.length - 1;
            return (
              <G key={i}>
                {on && <Circle cx={x} cy={y} r={(26 + pulse * 10) * k} fill="none" stroke={last ? GOLD : RED} strokeOpacity={0.55 - pulse * 0.4} strokeWidth={2 * k} />}
                <Circle cx={x} cy={y} r={(on ? 20 : 16) * k} fill={last ? GOLD : reached ? RED : '#0B2545'} stroke={last ? '#FFE9A6' : on ? '#FFFFFF' : SKY} strokeWidth={3 * k} />
              </G>
            );
          })}

          {/* you are here */}
          <G>
            <Circle cx={here[0]} cy={here[1]} r={(12 + pulse * 5) * k} fill={SKY} opacity={0.25} />
            <Circle cx={here[0]} cy={here[1]} r={8 * k} fill="#FFFFFF" stroke={SKY} strokeWidth={3 * k} />
          </G>
        </Svg>

        {/* tap targets over each stop */}
        {STOPS_XY.map(([x, y], i) => (
          <Pressable
            key={`hit${i}`}
            accessibilityRole="button"
            accessibilityLabel={`${STOPS[i].level}: ${STOPS[i].name}`}
            onPress={() => setSel(i)}
            style={[styles.hit, { left: `${(x / 1000) * 100}%`, top: top(y) }]}
          />
        ))}
        {/* labels as real text, positioned over the SVG */}
        {wide &&
          STOPS_XY.map(([x, y], i) => (
            <Pressable key={i} onPress={() => setSel(i)} style={[styles.label, { left: `${(x / 1000) * 100}%`, top: top(y), marginTop: y < 200 ? 30 : -78 }]}>
              <T style={[styles.labelLevel, { color: i === 3 ? GOLD : i === sel ? '#fff' : SKY }]}>{STOPS[i].level}</T>
              <T style={styles.labelDate}>{tba[i] ? 'Date TBA' : new Date(dates[i]).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</T>
            </Pressable>
          ))}
        <View style={[styles.here, wide ? { left: `${(here[0] / 1000) * 100}%`, top: top(here[1]), marginTop: 18, transform: [{ translateX: -20 }] } : { left: 12, bottom: 12 }]}>
          <View style={styles.hereDot} />
          <T style={styles.hereText}>You are here · {new Date(now).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</T>
        </View>
      </View>

      {/* stop picker + detail */}
      <View style={{ flexDirection: 'row', gap: wide ? 8 : 6, marginTop: 16 }}>
        {STOPS.map((st, i) => (
          <Pressable key={st.id} onPress={() => setSel(i)} style={[styles.pick, !wide && { flex: 1, paddingHorizontal: 4, alignItems: 'center' }, i === sel && { backgroundColor: i === 3 ? GOLD : RED, borderColor: i === 3 ? GOLD : RED }]}>
            <T style={{ fontFamily: 'Barlow_700Bold', fontSize: wide ? 13.5 : 12.5, color: i === sel && i === 3 ? '#0B1F3A' : '#fff' }}>
              {wide ? `${i + 1}. ` : ''}{st.level}
            </T>
          </Pressable>
        ))}
      </View>
      <View style={[styles.detail, { flexDirection: wide ? 'row' : 'column' }]}>
        <View style={[styles.detailIcon, { backgroundColor: sel === 3 ? GOLD : RED }]}>
          <Icon name={s.icon} size={26} color={sel === 3 ? '#0B1F3A' : '#fff'} />
        </View>
        <View style={{ flex: 1 }}>
          <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 12, letterSpacing: 1.6, color: GOLD, textTransform: 'uppercase' }}>
            Stop {sel + 1} of 4 · {s.where}
          </T>
          <T style={{ fontFamily: 'BarlowCondensed_800ExtraBold', fontSize: 34, lineHeight: 36, color: '#fff', textTransform: 'uppercase', marginTop: 4 }}>{s.name}</T>
          <T style={{ fontFamily: 'Barlow_400Regular', fontSize: 16, lineHeight: 24, color: '#C9D7EA', marginTop: 6 }}>{s.blurb}</T>
        </View>
        <Pressable onPress={() => router.push(`/event/${s.id}`)} style={styles.countBox}>
          <T style={{ fontFamily: 'BarlowCondensed_800ExtraBold', fontSize: 54, lineHeight: 54, color: '#fff' }}>{tba[sel] ? 'TBA' : Math.max(0, daysTo)}</T>
          <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 12, letterSpacing: 1.2, color: '#C9D7EA', textTransform: 'uppercase' }}>{tba[sel] ? 'Dates coming' : 'days away'}</T>
          <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 13, color: GOLD, marginTop: 6 }}>Details →</T>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mapWrap: { borderRadius: 8, borderWidth: 1, borderColor: 'rgba(140,184,235,0.18)', backgroundColor: 'rgba(2,12,28,0.45)', overflow: 'hidden' },
  hit: { position: 'absolute', width: 64, height: 64, marginLeft: -32, marginTop: -32, borderRadius: 32 },
  label: { position: 'absolute', transform: [{ translateX: -60 }], width: 120, alignItems: 'center' },
  labelLevel: { fontFamily: 'Barlow_800ExtraBold', fontSize: 14, letterSpacing: 1.4, textTransform: 'uppercase' },
  labelDate: { fontFamily: 'Barlow_600SemiBold', fontSize: 13, color: '#C9D7EA' },
  here: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFFFFF', paddingVertical: 5, paddingHorizontal: 10, borderRadius: 999 },
  hereDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: RED },
  hereText: { fontFamily: 'Barlow_700Bold', fontSize: 12.5, color: '#0B1F3A' },
  pick: { paddingVertical: 9, paddingHorizontal: 14, borderRadius: 4, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.25)' },
  detail: { marginTop: 14, gap: 20, padding: 22, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', alignItems: 'flex-start' },
  detailIcon: { width: 56, height: 56, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  countBox: { minWidth: 130, alignItems: 'center', padding: 16, borderRadius: 8, backgroundColor: RED },
});
