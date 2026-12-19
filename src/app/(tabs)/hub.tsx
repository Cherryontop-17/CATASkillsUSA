import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Avatar, Countdown, Gauge, Screen, StatBlock } from '@/components/kit';
import { Button, Card, Icon, Pill, ProgressBar, Section, T } from '@/components/ui';
import { CATA, CompetitionAreas, type AreaId } from '@/data/cata';
import { inArea } from '@/lib/areas';
import { KindMeta } from '@/data/calendar';
import { contestById, universalChecklist } from '@/data/contests';
import { Theme } from '@/data/skillsusa';
import { fmtEventWhen, isCheckinOpen, monthShort, relative, upcoming } from '@/lib/dates';
import { levelFor } from '@/lib/levels';
import { streakFrom, useApp, usePoints } from '@/store/useApp';
import { Colors, Palette, Space } from '@/theme/tokens';

import { HubGate } from '@/components/site/hub-gate';

export default function Hub() {
  const onboarded = useApp((s) => s.onboarded);
  return onboarded ? <Dashboard /> : <HubGate />;
}

function Dashboard() {
  const profile = useApp((s) => s.profile);
  const events = useApp((s) => s.events);
  const announcements = useApp((s) => s.announcements);
  const read = useApp((s) => s.readAnnouncements);
  const checkins = useApp((s) => s.checkins);
  const quizDays = useApp((s) => s.quiz.days);
  const checklists = useApp((s) => s.checklists);
  const points = usePoints();
  const lvl = levelFor(points);
  const first = profile.name.split(' ')[0] || 'Cougar';
  const isLeader = profile.role !== 'member';

  const up = useMemo(() => upcoming(events), [events]);
  const milestone = up.find((e) => !e.tba && e.kind !== 'chapter' && e.kind !== 'service') ?? up[0];
  const live = events.find((e) => (e.kind === 'chapter' || e.kind === 'competition' || e.kind === 'service') && isCheckinOpen(e));
  const contest = profile.contestId ? contestById(profile.contestId) : undefined;
  const contestItems = contest ? universalChecklist(contest) : [];
  const contestDone = contest ? contestItems.filter((i) => checklists[contest.id]?.[i.id]).length : 0;
  const unread = announcements.filter((a) => !read.includes(a.id)).length;
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : 'Evening';

  return (
    <Screen tabbed>
      {/* Header */}
      <View style={styles.headRow}>
        <View style={{ flex: 1 }}>
          <T v="label">Member Hub</T>
          <T v="h1" style={{ marginTop: 4 }}>
            {greet}, {first}
          </T>
        </View>
        <Avatar name={profile.name} onPress={() => router.push('/profile')} />
      </View>

      {/* Level UP card */}
      <Card tag={`LEVEL UP · ${Theme.year}`} style={{ marginTop: Space.lg }} onPress={() => router.push('/profile')}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.lg }}>
          <Gauge value={lvl.progress} size={112}>
            <T v="label" style={{ fontSize: 9, color: Colors.textFaint }}>
              LVL
            </T>
            <T v="stat" color={Colors.goldText} style={{ fontSize: 44, lineHeight: 44 }}>
              {lvl.lvl}
            </T>
          </Gauge>
          <View style={{ flex: 1, gap: 6 }}>
            <T v="h2" color={Colors.goldText}>
              {lvl.name}
            </T>
            <T v="mono">
              {points.toLocaleString()} PTS{lvl.next ? ` · ${lvl.toNext} to ${lvl.next.name}` : ' · MAX LEVEL'}
            </T>
            <ProgressBar value={lvl.progress} />
            <View style={{ flexDirection: 'row', marginTop: 6 }}>
              <StatBlock value={streakFrom(quizDays)} label="Day streak" color={Colors.primaryText} />
              <StatBlock value={Object.keys(checkins).length} label="Check-ins" />
            </View>
          </View>
        </View>
      </Card>

      {/* Live check-in */}
      {live && !checkins[live.id] && (
        <Pressable onPress={() => router.push({ pathname: '/checkin', params: { eventId: live.id } })} style={styles.live}>
          <View style={styles.liveDot} />
          <View style={{ flex: 1 }}>
            <T v="label" color={Colors.text}>
              LIVE NOW · CHECK-IN OPEN
            </T>
            <T v="h3">{live.title}</T>
          </View>
          <Icon name="qr-code" size={26} />
        </Pressable>
      )}

      {/* Milestone countdown */}
      {milestone && (
        <View style={{ marginTop: Space.xl }}>
          <Card accent={Palette.skillsRed} onPress={() => router.push(`/event/${milestone.id}`)}>
            <T v="label" color={KindMeta[milestone.kind].color}>
              Next milestone · {KindMeta[milestone.kind].label}
            </T>
            <T v="h2" style={{ marginTop: 4, marginBottom: Space.md }}>
              {milestone.title}
            </T>
            <Countdown target={milestone.start} />
            <T v="mono" style={{ marginTop: Space.md }}>
              {fmtEventWhen(milestone)}
            </T>
          </Card>
        </View>
      )}

      {/* Progress check */}
      <ProgressCheckCard />

      {/* Officer tools */}
      {isLeader && (
        <>
          <Section num="§ OPS" title="Officer tools" />
          <View style={styles.grid}>
            <Tool icon="qr-code" label="Host check-in" color={Colors.primary} onPress={() => router.push('/host')} />
            <Tool icon="megaphone" label="Post update" color={Colors.goldText} onPress={() => router.push('/officer/post')} />
            <Tool icon="calendar" label="New event" color={Colors.chalk} onPress={() => router.push('/officer/event')} />
            <Tool icon="construct" label="Program of Work" color={Colors.success} onPress={() => router.push('/pow')} />
          </View>
        </>
      )}

      {/* Quick actions */}
      <Section title="Quick actions" />
      <View style={styles.grid}>
        <Tool icon="qr-code" label="Check in" color={Colors.primaryText} onPress={() => router.push('/checkin')} />
        <Tool icon="people" label="Chapter HQ" color={Colors.goldText} onPress={() => router.push('/chapter')} />
      </View>

      {/* Announcements */}
      <Section num="01" title="Updates" action={unread ? `${unread} new` : 'All'} onAction={() => router.push('/chapter')} />
      <View style={{ gap: Space.md }}>
        {announcements.slice(0, 2).map((a) => (
          <Card key={a.id} accent={a.pinned ? Colors.goldText : Colors.primary} onPress={() => router.push('/chapter')}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              {!read.includes(a.id) && <View style={styles.unread} />}
              <T v="label" style={{ color: Colors.textFaint }}>
                {a.author} · {relative(a.at)}
              </T>
              {a.pinned && <Icon name="pin" size={12} color={Colors.goldText} />}
            </View>
            <T v="h3">{a.title}</T>
            <T v="small" numberOfLines={2} style={{ marginTop: 4 }}>
              {a.body}
            </T>
          </Card>
        ))}
      </View>

      {/* Upcoming */}
      <Section num="02" title="Coming up" action="Calendar" onAction={() => router.push('/events')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Space.md, paddingRight: Space.lg }} style={{ marginHorizontal: -Space.lg, paddingLeft: Space.lg }}>
        {up.slice(0, 6).map((e) => {
          const d = new Date(e.start);
          const meta = KindMeta[e.kind];
          return (
            <Card key={e.id} style={{ width: 200 }} onPress={() => router.push(`/event/${e.id}`)}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
                <T v="stat" color={meta.color} style={{ fontSize: 38, lineHeight: 38 }}>
                  {e.tba ? '—' : d.getDate()}
                </T>
                <T v="label" style={{ marginBottom: 6 }}>
                  {monthShort(d)}
                </T>
              </View>
              <T v="h3" numberOfLines={2} style={{ marginTop: 6, minHeight: 44 }}>
                {e.title}
              </T>
              <View style={{ flexDirection: 'row', gap: 6, marginTop: 8 }}>
                <Pill label={meta.label} color={meta.color} />
                {e.points ? <Pill label={`+${e.points}`} color={Colors.goldText} /> : null}
              </View>
            </Card>
          );
        })}
      </ScrollView>

      {/* My contest */}
      <Section num="03" title="My contest" action="Browse" onAction={() => router.push('/prep')} />
      {contest ? (
        <Card accent={Colors.goldText} onPress={() => router.push(`/contest/${contest.id}`)}>
          <T v="label" color={Colors.goldText}>
            {contest.team === '1' ? 'Individual' : `Team of ${contest.team}`}
          </T>
          <T v="h2" style={{ marginVertical: 4 }}>
            {contest.name}
          </T>
          <T v="mono" style={{ marginBottom: 8 }}>
            PREP {contestDone}/{contestItems.length} COMPLETE
          </T>
          <ProgressBar value={contestDone / contestItems.length} color={Colors.success} />
        </Card>
      ) : (
        <Card>
          <T v="h3">Pick the contest you’re training for</T>
          <T v="small" style={{ marginVertical: 8 }}>
            We’ll build your prep checklist, attire list and countdown.
          </T>
          <Button label="Find my contest" icon="search" small onPress={() => router.push('/prep')} style={{ alignSelf: 'flex-start' }} />
        </Card>
      )}

      {/* Train */}
      <Section num="04" title="Train" />
      <View style={styles.grid}>
        <Tool icon="flash" label="PDT quick quiz" color={Colors.primaryText} onPress={() => router.push('/quiz/mixed')} />
        <Tool icon="book" label="Creed drill" color={Colors.goldText} onPress={() => router.push('/creed')} />
        <Tool icon="shirt" label="Attire guide" color={Colors.chalk} onPress={() => router.push('/attire')} />
        <Tool icon="flag" label="Know SkillsUSA" color={Colors.success} onPress={() => router.push('/about')} />
      </View>

      <T v="small" style={{ textAlign: 'center', marginTop: Space.xxl, color: Colors.textFaint, fontSize: 11 }}>
        Unofficial chapter app · {CATA.school} · Not affiliated with SkillsUSA Inc.
      </T>
    </Screen>
  );
}

const ACADEMY_AREA: Record<string, AreaId> = { health: 'medical', infosys: 'it', media: 'business-art', arts: 'business-art', engineering: 'engineering', transport: 'engineering' };

function ProgressCheckCard() {
  const profile = useApp((s) => s.profile);
  const events = useApp((s) => s.events);
  const checklists = useApp((s) => s.checklists);
  const [now] = useState(() => Date.now());
  const next = events.find((e) => e.id.startsWith('m-') && e.title.includes('Progress') && new Date(e.end ?? e.start).getTime() > now);
  const contest = profile.contestId ? contestById(profile.contestId) : undefined;
  const area = CompetitionAreas.find((a) => (contest ? inArea(contest, a.id) : a.id === ACADEMY_AREA[profile.academy]));
  const items = contest ? universalChecklist(contest) : [];
  const done = contest ? items.filter((i) => checklists[contest.id]?.[i.id]).length : 0;
  if (!next) return null;
  const d = new Date(next.start);
  return (
    <Card style={{ marginTop: Space.lg }} pad={0} onPress={() => router.push(`/event/${next.id}`)}>
      <View style={{ flexDirection: 'row' }}>
        <View style={{ width: 84, backgroundColor: Palette.skillsGold, alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderTopLeftRadius: 16, borderBottomLeftRadius: 16 }}>
          <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 11, letterSpacing: 1.4, color: Palette.ink }}>{monthShort(d).toUpperCase()}</T>
          <T style={{ fontFamily: 'BarlowCondensed_800ExtraBold', fontSize: 40, lineHeight: 42, color: Palette.ink }}>{d.getDate()}</T>
          <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 11, letterSpacing: 1.4, color: Palette.ink }}>FRI</T>
        </View>
        <View style={{ flex: 1, padding: Space.lg, gap: 4 }}>
          <T v="label" color={Colors.primaryText}>
            Your next progress check
          </T>
          <T v="h3">{contest ? contest.name : 'Pick a contest first'}</T>
          <T v="small">
            {area ? `${area.name} Competition Sergeants` : 'Competition Sergeants'} · {CATA.meeting.time} · Library
          </T>
          {contest ? (
            <View style={{ marginTop: 6, gap: 4 }}>
              <ProgressBar value={items.length ? done / items.length : 0} color={Colors.primary} />
              <T v="small">
                {done} of {items.length} prep steps done
              </T>
            </View>
          ) : (
            <T v="small" color={Colors.chalk} style={{ marginTop: 4, fontFamily: 'Barlow_700Bold' }}>
              Choose your contest so your sergeant knows what to check →
            </T>
          )}
        </View>
      </View>
    </Card>
  );
}

function Tool({ icon, label, color, onPress }: { icon: string; label: string; color: string; onPress: () => void }) {
  return (
    <View style={styles.tool}>
      <Card onPress={onPress} pad={Space.md} style={{ minHeight: 92 }}>
        <Icon name={icon} size={24} color={color} />
        <T v="h3" style={{ marginTop: 10, fontSize: 16 }}>
          {label}
        </T>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  headRow: { flexDirection: 'row', alignItems: 'center', gap: Space.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Space.md },
  tool: { flexBasis: '46%', flexGrow: 1 },
  live: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
    marginTop: Space.lg,
    padding: Space.lg,
    backgroundColor: Palette.skillsRed,
    borderRadius: 16,
  },
  liveDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: Colors.text },
  unread: { width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.primaryText },
});
