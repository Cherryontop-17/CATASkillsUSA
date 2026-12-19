import { router } from 'expo-router';
import { View } from 'react-native';

import { Gauge, Screen, StatBlock } from '@/components/kit';
import { Button, Card, Divider, Icon, Pill, Section, T } from '@/components/ui';
import { Academies, CATA } from '@/data/cata';
import { contestById } from '@/data/contests';
import { Creed } from '@/data/skillsusa';
import { relative } from '@/lib/dates';
import { confirmAction } from '@/lib/device';
import { Levels, levelFor } from '@/lib/levels';
import { streakFrom, useApp, usePoints } from '@/store/useApp';
import { Colors, Space } from '@/theme/tokens';

export default function Profile() {
  const s = useApp();
  const points = usePoints();
  const lvl = levelFor(points);
  const academy = Academies.find((a) => a.id === s.profile.academy);
  const contest = s.profile.contestId ? contestById(s.profile.contestId) : undefined;
  const streak = streakFrom(s.quiz.days);
  const creedDone = s.creed.filter((c) => c >= 3).length;

  const badges = [
    { id: 'join', icon: 'rocket', name: 'Clocked in', got: true },
    { id: 'checkin', icon: 'qr-code', name: 'First check-in', got: Object.keys(s.checkins).length >= 1 },
    { id: 'regular', icon: 'calendar', name: '5 meetings', got: Object.keys(s.checkins).length >= 5 },
    { id: 'contest', icon: 'trophy', name: 'Contest chosen', got: !!contest },
    { id: 'scholar', icon: 'school', name: '100 PDT Qs', got: s.quiz.answered >= 100 },
    { id: 'streak', icon: 'flame', name: '7-day streak', got: streak >= 7 },
    { id: 'creed', icon: 'book', name: 'Creed master', got: creedDone === Creed.length },
    { id: 'legend', icon: 'star', name: 'Level 5+', got: lvl.lvl >= 5 },
  ];

  return (
    <Screen back eyebrow={`${CATA.short} SkillsUSA · Member file`}>
      <View style={{ alignItems: 'center', gap: Space.sm }}>
        <Gauge value={lvl.progress} size={170} stroke={12}>
          <T v="label">LEVEL</T>
          <T v="stat" color={Colors.goldText} style={{ fontSize: 64, lineHeight: 64 }}>
            {lvl.lvl}
          </T>
        </Gauge>
        <T v="h1" style={{ textAlign: 'center' }}>
          {s.profile.name}
        </T>
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Pill label={lvl.name} color={Colors.goldText} solid />
          <Pill label={`Grade ${s.profile.grade}`} color={Colors.chalk} />
          <Pill label={s.profile.role === 'officer' ? s.profile.officerTitle ?? 'Officer' : s.profile.role} color={Colors.primaryText} />
        </View>
        <T v="small">{academy?.name}</T>
      </View>

      <Card style={{ marginTop: Space.xl }}>
        <View style={{ flexDirection: 'row' }}>
          <StatBlock value={points} label="Points" color={Colors.goldText} />
          <StatBlock value={Object.keys(s.checkins).length} label="Check-ins" />
          <StatBlock value={streak} label="Streak" color={Colors.primaryText} />
          <StatBlock value={s.quiz.answered} label="PDT Qs" />
        </View>
      </Card>

      <Section num="01" title="Badges" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {badges.map((b) => (
          <View key={b.id} style={{ width: '22%', flexGrow: 1, alignItems: 'center', gap: 6, opacity: b.got ? 1 : 0.35 }}>
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: 6,
                borderWidth: 2,
                borderColor: b.got ? Colors.goldText : Colors.border,
                backgroundColor: b.got ? 'rgba(242,182,54,0.12)' : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
                transform: [{ rotate: '45deg' }],
              }}>
              <View style={{ transform: [{ rotate: '-45deg' }] }}>
                <Icon name={b.got ? b.icon : 'lock-closed'} size={22} color={b.got ? Colors.goldText : Colors.textFaint} />
              </View>
            </View>
            <T v="label" style={{ fontSize: 8.5, textAlign: 'center', marginTop: 4 }} color={Colors.textDim}>
              {b.name}
            </T>
          </View>
        ))}
      </View>

      <Section num="02" title="Level ladder" />
      <Card>
        {Levels.map((l, i) => (
          <View key={l.lvl}>
            {i > 0 && <Divider style={{ marginVertical: 8 }} />}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.md }}>
              <T v="stat" style={{ fontSize: 22, width: 26 }} color={l.lvl <= lvl.lvl ? Colors.goldText : Colors.textFaint}>
                {l.lvl}
              </T>
              <T v="bodyStrong" style={{ flex: 1 }} color={l.lvl <= lvl.lvl ? Colors.text : Colors.textFaint}>
                {l.name}
              </T>
              <T v="mono">{l.min} pts</T>
              {l.lvl === lvl.lvl && <Icon name="location" size={16} color={Colors.primaryText} />}
            </View>
          </View>
        ))}
      </Card>

      <Section num="03" title="Point log" />
      <Card pad={Space.md}>
        {s.ledger.slice(0, 15).map((l, i) => (
          <View key={l.id + i}>
            {i > 0 && <Divider style={{ marginVertical: 8 }} />}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.md }}>
              <Icon name={l.icon ?? 'add-circle'} size={18} color={Colors.chalk} />
              <View style={{ flex: 1 }}>
                <T v="body" numberOfLines={1}>
                  {l.label}
                </T>
                <T v="mono" style={{ fontSize: 10 }}>
                  {relative(l.at)}
                </T>
              </View>
              <T v="h3" color={Colors.goldText}>
                +{l.pts}
              </T>
            </View>
          </View>
        ))}
      </Card>

      <Section num="04" title="Settings" />
      <View style={{ gap: Space.md }}>
        {contest && <Button label={`My contest: ${contest.name}`} variant="dark" icon="trophy" onPress={() => router.push(`/contest/${contest.id}`)} />}
        <Button
          label="Sign out"
          variant="ghost"
          icon="log-out-outline"
          onPress={() =>
            confirmAction('Sign out?', 'Your member profile and points on this device will be cleared.', () => {
              s.signOut();
              router.replace('/');
            }, 'Sign out')
          }
        />
      </View>
      <T v="small" style={{ marginTop: Space.xl, textAlign: 'center', color: Colors.textFaint, fontSize: 11 }}>
        Unofficial chapter app for {CATA.school}. SkillsUSA® name and marks belong to SkillsUSA Inc.
      </T>
    </Screen>
  );
}
