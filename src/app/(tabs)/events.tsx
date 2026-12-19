import { router } from 'expo-router';
import { useEffect, useMemo, useState, type ReactElement } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Line, Pattern, Rect, Stop } from 'react-native-svg';

import { Screen } from '@/components/kit';
import { Glow } from '@/components/site/art';
import { Chip, Empty, Icon, T } from '@/components/ui';
import { KindMeta, type ChapterEvent, type EventKind } from '@/data/calendar';
import { dayShort, fmtEventWhen, isCheckinOpen, isPast, monthShort, sortByStart } from '@/lib/dates';
import { haptic } from '@/lib/device';
import { useApp } from '@/store/useApp';
import { Colors, isDark, Palette, Site, Space } from '@/theme/tokens';

const FILTERS: ('all' | EventKind)[] = ['all', 'chapter', 'deadline', 'competition', 'state', 'national', 'service'];
const BIG: EventKind[] = ['national', 'state', 'competition'];
const UP_NEXT_BG = '#0B2545';

export default function Events() {
  const events = useApp((s) => s.events);
  const rsvps = useApp((s) => s.rsvps);
  const checkins = useApp((s) => s.checkins);
  const role = useApp((s) => s.profile.role);
  const onboarded = useApp((s) => s.onboarded);
  const ledger = useApp((s) => s.ledger);
  const [filter, setFilter] = useState<'all' | EventKind>('all');
  const [showPast, setShowPast] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  const upNext = useMemo(() => events.filter((e) => new Date(e.end ?? e.start).getTime() > now && !e.tba).sort(sortByStart)[0], [events, now]);

  // Points on offer in the month of the next event.
  const month = useMemo(() => {
    const ref = upNext ? new Date(upNext.start) : new Date(now);
    const inMonth = events.filter((e) => {
      const d = new Date(e.start);
      return d.getMonth() === ref.getMonth() && d.getFullYear() === ref.getFullYear();
    });
    const available = inMonth.reduce((s, e) => s + (e.points ?? 0), 0);
    const earned = ledger
      .filter((l) => {
        const d = new Date(l.at);
        return d.getMonth() === ref.getMonth() && d.getFullYear() === ref.getFullYear();
      })
      .reduce((s, l) => s + l.pts, 0);
    return { label: monthShort(ref), available, earned: Math.min(earned, available) };
  }, [events, ledger, upNext, now]);

  const groups = useMemo(() => {
    const list = events
      .filter((e) => (filter === 'all' ? true : e.kind === filter))
      .filter((e) => (showPast ? isPast(e) : !isPast(e)))
      .filter((e) => showPast || e.id !== upNext?.id || filter !== 'all')
      .sort(sortByStart);
    if (showPast) list.reverse();
    const map = new Map<string, ChapterEvent[]>();
    list.forEach((e) => {
      const d = new Date(e.start);
      const key = `${monthShort(d)} ${d.getFullYear()}`;
      map.set(key, [...(map.get(key) ?? []), e]);
    });
    return [...map.entries()];
  }, [events, filter, showPast, upNext]);

  // Build a flat child list so month headers can be sticky.
  const children: ReactElement[] = [];
  const sticky: number[] = [];
  if (upNext && !showPast && filter === 'all') children.push(<UpNext key="upnext" e={upNext} now={now} going={!!rsvps[upNext.id]} checkedIn={!!checkins[upNext.id]} onboarded={onboarded} />);
  children.push(<PointsStrip key="points" {...month} onboarded={onboarded} />);
  children.push(
    <ScrollView key="filters" horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -Space.lg - 4, marginTop: Space.lg }} contentContainerStyle={{ gap: 8, paddingHorizontal: Space.lg + 4 }}>
      {FILTERS.map((f) => (
        <Chip
          key={f}
          label={f === 'all' ? 'All' : KindMeta[f].label}
          icon={f === 'all' ? undefined : KindMeta[f].icon}
          active={filter === f}
          color={f === 'all' ? (isDark ? '#1D63B0' : Palette.skillsBlue) : KindMeta[f].color}
          onPress={() => setFilter(f)}
        />
      ))}
    </ScrollView>,
  );
  children.push(
    <View key="seg" style={styles.seg}>
      {(['Upcoming', 'Past'] as const).map((l) => {
        const on = (l === 'Past') === showPast;
        return (
          <Pressable key={l} onPress={() => setShowPast(l === 'Past')} style={[styles.segBtn, on && styles.segOn]}>
            <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 13.5, color: on ? '#fff' : Colors.textDim }}>{l}</T>
          </Pressable>
        );
      })}
    </View>,
  );
  if (groups.length === 0)
    children.push(<Empty key="empty" icon="calendar-clear" title={showPast ? 'Nothing here yet' : 'No upcoming events'} body="Officers can add events with the + button." />);

  groups.forEach(([m, list]) => {
    sticky.push(children.length);
    children.push(
      <View key={`h-${m}`} style={styles.monthBar}>
        <T style={styles.monthText}>{m}</T>
        <View style={styles.rule} />
        <T style={styles.monthCount}>
          {list.length} {list.length === 1 ? 'event' : 'events'}
        </T>
      </View>,
    );
    children.push(
      <View key={`l-${m}`} style={{ marginBottom: Space.xl }}>
        {list.map((e, i) => (
          <EventRow key={e.id} e={e} first={i === 0} last={i === list.length - 1} going={!!rsvps[e.id]} checkedIn={!!checkins[e.id]} />
        ))}
      </View>,
    );
  });

  return (
    <Screen
      tabbed
      eyebrow="Schedule · 2026–27"
      title="Events"
      sticky={sticky}
      right={
        role !== 'member' ? (
          <Pressable onPress={() => router.push('/officer/event')} style={styles.add} hitSlop={8}>
            <Icon name="add" size={24} color="#fff" />
          </Pressable>
        ) : undefined
      }>
      {children}
    </Screen>
  );
}

// ---------------------------------------------------------------- Up next

function UpNext({ e, now, going, checkedIn, onboarded }: { e: ChapterEvent; now: number; going: boolean; checkedIn: boolean; onboarded: boolean }) {
  const toggleRsvp = useApp((s) => s.toggleRsvp);
  const d = new Date(e.start);
  const meta = KindMeta[e.kind];
  const live = isCheckinOpen(e, now);
  const diff = d.getTime() - now;
  const daysLeft = Math.ceil(diff / 86_400_000);
  const badge = live ? 'HAPPENING NOW' : diff < 86_400_000 ? `IN ${Math.max(1, Math.round(diff / 3_600_000))} HOURS` : `IN ${daysLeft} ${daysLeft === 1 ? 'DAY' : 'DAYS'}`;

  const action = () => {
    haptic.tap();
    if (!onboarded) return router.push('/onboarding');
    if (live && !checkedIn) return router.push({ pathname: '/checkin', params: { eventId: e.id } });
    toggleRsvp(e.id);
  };
  const label = !onboarded ? 'Sign in to RSVP' : checkedIn ? 'Checked in' : live ? 'Check in now' : going ? 'You’re going ✓' : 'RSVP';

  return (
    <Pressable onPress={() => router.push(`/event/${e.id}`)} style={({ pressed }) => [styles.upNext, pressed && { transform: [{ scale: 0.985 }] }]}>
      <Glow color={Palette.skillsRed} size={340} opacity={0.5} style={{ left: -110, top: -120 }} />
      <Glow color={Palette.torch} size={260} opacity={0.28} style={{ left: 10, top: 40 }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <T style={styles.upKicker}>Up next · {meta.label}</T>
        <View style={[styles.badge, live && { backgroundColor: Palette.skillsRed }]}>
          {live && <View style={styles.liveDot} />}
          <T style={[styles.badgeText, live && { color: '#fff' }]}>{badge}</T>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 16, marginTop: 14, alignItems: 'center' }}>
        <View style={styles.upDate}>
          <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 11.5, letterSpacing: 1.4, color: Palette.torch }}>{dayShort(d).toUpperCase()}</T>
          <T style={{ fontFamily: 'BarlowCondensed_800ExtraBold', fontSize: 46, lineHeight: 46, color: '#fff' }}>{d.getDate()}</T>
          <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 11.5, letterSpacing: 1.4, color: '#C9D7EA' }}>{monthShort(d).toUpperCase()}</T>
        </View>
        <View style={{ flex: 1 }}>
          <T style={{ fontFamily: 'BarlowCondensed_800ExtraBold', fontSize: 28, lineHeight: 29, color: '#fff', textTransform: 'uppercase' }} numberOfLines={2}>
            {e.title}
          </T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
            <Icon name="location" size={14} color={Palette.torch} />
            <T style={{ fontFamily: 'Barlow_600SemiBold', fontSize: 14.5, color: '#D3DEEE', flexShrink: 1 }} numberOfLines={1}>
              {[e.location, fmtEventWhen(e).split('·').pop()?.trim()].filter(Boolean).join(' · ')}
            </T>
          </View>
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 18 }}>
        <Pressable onPress={action} disabled={checkedIn} style={({ hovered }: { hovered?: boolean }) => [styles.upBtn, (going || checkedIn) && onboarded && !live && { backgroundColor: Palette.success }, hovered && { opacity: 0.92 }]}>
          <Icon name={live ? 'qr-code' : going ? 'checkmark' : 'calendar'} size={17} color="#fff" />
          <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 15.5, color: '#fff' }}>{label}</T>
        </Pressable>
        {e.points ? (
          <View style={styles.ptsPill}>
            <Icon name="trophy" size={13} color={Palette.ink} />
            <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 13, color: Palette.ink }}>+{e.points} pts</T>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

// ---------------------------------------------------------------- Points strip

function PointsStrip({ label, available, earned, onboarded }: { label: string; available: number; earned: number; onboarded: boolean }) {
  if (!available) return null;
  return (
    <Pressable onPress={() => router.push(onboarded ? '/profile' : '/onboarding')} style={styles.points}>
      <View style={styles.trophy}>
        <Icon name="trophy" size={16} color={Palette.ink} />
      </View>
      <View style={{ flex: 1, gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 14, color: Colors.text }}>
            {label}: <T style={{ fontFamily: 'Barlow_800ExtraBold', fontSize: 14, color: Colors.goldText }}>{available} Level UP pts</T> available
          </T>
          <T style={{ fontFamily: 'Barlow_600SemiBold', fontSize: 12.5, color: Colors.textDim }}>{onboarded ? `${earned} earned` : 'Sign in to earn'}</T>
        </View>
        <View style={styles.track}>
          <View style={{ width: `${available ? (earned / available) * 100 : 0}%`, minWidth: onboarded ? 6 : 0, height: '100%', borderRadius: 3, backgroundColor: Palette.torch }} />
        </View>
      </View>
    </Pressable>
  );
}

// ---------------------------------------------------------------- Timeline row

function EventRow({ e, first, last, going, checkedIn }: { e: ChapterEvent; first: boolean; last: boolean; going: boolean; checkedIn: boolean }) {
  const d = new Date(e.start);
  const meta = KindMeta[e.kind];
  const big = BIG.includes(e.kind);
  const check = e.title.includes('Progress Check');
  return (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      {/* rail */}
      <View style={{ width: 14, alignItems: 'center' }}>
        <View style={[styles.railLine, first && { top: 30 }, last && { bottom: '60%' }]} />
        <View style={[styles.dot, { backgroundColor: meta.color, marginTop: 30 }]} />
      </View>
      <Pressable
        onPress={() => router.push(`/event/${e.id}`)}
        style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
          styles.card,
          { flex: 1 },
          hovered && styles.cardHover,
          pressed && { transform: [{ scale: 0.985 }] },
        ]}>
        {big && <Stripes color={meta.color} />}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={[styles.datePill, { backgroundColor: `${meta.color}${isDark ? '2E' : '1A'}` }]}>
            <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 10.5, letterSpacing: 1.2, color: meta.color }}>{e.tba ? 'TBA' : dayShort(d).toUpperCase()}</T>
            <T style={{ fontFamily: 'BarlowCondensed_800ExtraBold', fontSize: 30, lineHeight: 32, color: Colors.text }}>{e.tba ? '—' : d.getDate()}</T>
          </View>
          <View style={{ flex: 1, gap: 5 }}>
            <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <View style={[styles.tag, { backgroundColor: meta.color }]}>
                <T style={styles.tagText}>{meta.label}</T>
              </View>
              {check && (
                <View style={[styles.tag, { backgroundColor: Palette.torch }]}>
                  <T style={[styles.tagText, { color: Palette.ink }]}>Progress check</T>
                </View>
              )}
              {e.points ? (
                <View style={styles.pts}>
                  <Icon name="trophy" size={11} color={Colors.goldText} />
                  <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 11.5, color: Colors.goldText }}>+{e.points}</T>
                </View>
              ) : null}
            </View>
            <T style={{ fontFamily: 'Barlow_800ExtraBold', fontSize: 17, lineHeight: 21, color: Colors.text }} numberOfLines={2}>
              {e.title}
            </T>
            <T style={{ fontFamily: 'Barlow_500Medium', fontSize: 13.5, color: Colors.textDim }} numberOfLines={1}>
              {fmtEventWhen(e)}
              {e.location ? ` · ${e.location}` : ''}
            </T>
          </View>
          {checkedIn ? (
            <Icon name="checkmark-done-circle" size={22} color={Colors.success} />
          ) : going ? (
            <Icon name="checkmark-circle" size={22} color={Colors.goldText} />
          ) : (
            <Icon name="chevron-forward" size={18} color={Colors.textFaint} />
          )}
        </View>
        {e.sample && (
          <View style={styles.sample}>
            <T style={{ fontFamily: 'Barlow_600SemiBold', fontSize: 9.5, letterSpacing: 0.8, color: Colors.textFaint }}>SAMPLE</T>
          </View>
        )}
      </Pressable>
    </View>
  );
}

/** Diagonal brand stripes fading in from the right edge — marks the big milestones. */
function Stripes({ color }: { color: string }) {
  const id = `st${color.replace('#', '')}`;
  return (
    <View pointerEvents="none" style={styles.stripes}>
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern id={id} width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <Line x1="0" y1="0" x2="0" y2="14" stroke={color} strokeWidth={5} />
            <Line x1="7" y1="0" x2="7" y2="14" stroke={Palette.skillsBlue} strokeWidth={2} />
          </Pattern>
          <LinearGradient id={`${id}f`} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={Colors.surface} stopOpacity={1} />
            <Stop offset="1" stopColor={Colors.surface} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} opacity={isDark ? 0.22 : 0.14} />
        <Rect width="100%" height="100%" fill={`url(#${id}f)`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  add: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },

  upNext: { backgroundColor: UP_NEXT_BG, borderRadius: 18, padding: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', shadowColor: '#0B2545', shadowOpacity: 0.3, shadowRadius: 24, shadowOffset: { width: 0, height: 14 }, elevation: 8 },
  upKicker: { fontFamily: 'Barlow_700Bold', fontSize: 12, letterSpacing: 1.6, color: Palette.torch, textTransform: 'uppercase' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Palette.torch, paddingVertical: 5, paddingHorizontal: 10, borderRadius: 999 },
  badgeText: { fontFamily: 'Barlow_800ExtraBold', fontSize: 11.5, letterSpacing: 1, color: Palette.ink },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#fff' },
  upDate: { width: 78, paddingVertical: 10, borderRadius: 14, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)' },
  upBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Palette.skillsRed, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 999 },
  ptsPill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: Palette.torch, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999 },

  points: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: Space.md, padding: 14, borderRadius: 14, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.borderSoft },
  trophy: { width: 32, height: 32, borderRadius: 16, backgroundColor: Palette.torch, alignItems: 'center', justifyContent: 'center' },
  track: { height: 6, borderRadius: 3, backgroundColor: Site.track, overflow: 'hidden' },

  seg: { flexDirection: 'row', marginVertical: Space.lg, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.borderSoft, borderRadius: 999, padding: 3, alignSelf: 'flex-start' },
  segBtn: { paddingVertical: 7, paddingHorizontal: 18, borderRadius: 999 },
  segOn: { backgroundColor: isDark ? '#1D63B0' : Palette.skillsBlue },

  monthBar: { flexDirection: 'row', alignItems: 'center', gap: Space.md, paddingVertical: 10, marginBottom: 4, backgroundColor: isDark ? 'rgba(6,14,28,0.9)' : 'rgba(246,248,252,0.9)', ...({ backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' } as object) },
  monthText: { fontFamily: 'BarlowCondensed_800ExtraBold', fontSize: 26, color: Colors.text, textTransform: 'uppercase' },
  monthCount: { fontFamily: 'Barlow_700Bold', fontSize: 12, letterSpacing: 1.2, color: Colors.textFaint, textTransform: 'uppercase' },
  rule: { flex: 1, height: 1, backgroundColor: Colors.borderSoft },

  railLine: { position: 'absolute', top: 0, bottom: 0, width: 1.5, backgroundColor: Colors.border },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2.5, borderColor: Colors.bg },

  card: { marginBottom: 10, padding: 14, borderRadius: 16, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.borderSoft, overflow: 'hidden', shadowColor: isDark ? '#000' : '#0B2545', shadowOpacity: isDark ? 0.3 : 0.06, shadowRadius: 14, shadowOffset: { width: 0, height: 6 } },
  cardHover: { shadowOpacity: isDark ? 0.5 : 0.14, borderColor: Colors.border, transform: [{ translateY: -2 }] },
  datePill: { width: 58, paddingVertical: 8, borderRadius: 12, alignItems: 'center' },
  tag: { paddingVertical: 2.5, paddingHorizontal: 7, borderRadius: 4 },
  tagText: { fontFamily: 'Barlow_700Bold', fontSize: 10.5, letterSpacing: 0.8, color: '#fff', textTransform: 'uppercase' },
  pts: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  sample: { position: 'absolute', top: 8, right: 10, borderWidth: 1, borderStyle: 'dashed', borderColor: Colors.border, borderRadius: 4, paddingHorizontal: 5, paddingVertical: 1 },
  stripes: { position: 'absolute', top: 0, bottom: 0, right: 0, width: '55%' },
});
