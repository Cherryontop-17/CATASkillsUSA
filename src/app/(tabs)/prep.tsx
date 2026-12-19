import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Gauge, Screen } from '@/components/kit';
import { RubricsNotice } from '@/components/site/rubrics';
import { Card, Chip, Empty, Icon, Pill, ProgressBar, Section, T } from '@/components/ui';
import { Academies } from '@/data/cata';
import { Clusters, Contests, type ClusterId, type Contest } from '@/data/contests';
import { Decks, questionsFor } from '@/data/quiz';
import { Creed } from '@/data/skillsusa';
import { streakFrom, useApp } from '@/store/useApp';
import { ClusterColors, Colors, Fonts, Space } from '@/theme/tokens';

export default function Prep() {
  const [tab, setTab] = useState<'contests' | 'study'>('contests');
  return (
    <Screen tabbed eyebrow="Championships · Level UP" title={tab === 'contests' ? 'Compete' : 'Study'}>
      <View style={styles.seg}>
        {(
          [
            ['contests', 'Contests', 'trophy'],
            ['study', 'Study & PDT', 'school'],
          ] as const
        ).map(([id, label, icon]) => {
          const on = tab === id;
          return (
            <Pressable key={id} onPress={() => setTab(id)} style={[styles.segBtn, on && styles.segOn]}>
              <Icon name={icon} size={16} color={on ? Colors.goldText : Colors.textFaint} />
              <T v="h3" style={{ fontSize: 16 }} color={on ? Colors.text : Colors.textFaint}>
                {label}
              </T>
            </Pressable>
          );
        })}
      </View>
      {tab === 'contests' ? <ContestBrowser /> : <StudyHub />}
    </Screen>
  );
}

function ContestBrowser() {
  const academy = useApp((s) => s.profile.academy);
  const onboarded = useApp((s) => s.onboarded);
  const myContest = useApp((s) => s.profile.contestId);
  const saved = useApp((s) => s.saved);
  const [query, setQuery] = useState('');
  const [cluster, setCluster] = useState<ClusterId | 'all' | 'saved'>('all');

  const acad = Academies.find((a) => a.id === academy);
  const recommended = useMemo(() => {
    if (!acad) return [];
    const tags = 'tags' in acad ? (acad.tags as readonly string[]) : [];
    const clusters = acad.clusters as readonly string[];
    const score = (c: (typeof Contests)[number]) => (c.tags?.some((t) => tags.includes(t)) ? 2 : 0) + (clusters.includes(c.cluster) ? 1 : 0);
    return Contests.filter((c) => score(c) > 0)
      .sort((a, b) => score(b) - score(a))
      .slice(0, 10);
  }, [acad]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return Contests.filter((c) => (cluster === 'all' ? true : cluster === 'saved' ? saved.includes(c.id) : c.cluster === cluster)).filter(
      (c) => !q || c.name.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q),
    );
  }, [query, cluster, saved]);

  return (
    <View>
      <View style={styles.search}>
        <Icon name="search" size={18} color={Colors.textFaint} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={`Search ${Contests.length} contests…`}
          placeholderTextColor={Colors.textFaint}
          style={styles.searchInput}
          selectionColor={Colors.goldText}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} hitSlop={10}>
            <Icon name="close-circle" size={18} color={Colors.textFaint} />
          </Pressable>
        ) : null}
      </View>

      <RubricsNotice compact style={{ marginTop: Space.lg }} />

      {onboarded && !query && cluster === 'all' && recommended.length > 0 && (
        <>
          <Section num="★" title={`For ${acad?.name ?? 'you'}`} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -Space.lg }} contentContainerStyle={{ gap: Space.md, paddingHorizontal: Space.lg }}>
            {recommended.map((c) => (
              <Card key={c.id} style={{ width: 210, minHeight: 130 }} accent={ClusterColors[c.cluster]} onPress={() => router.push(`/contest/${c.id}`)}>
                <T v="label" color={ClusterColors[c.cluster]} style={{ fontSize: 9 }}>
                  {Clusters.find((x) => x.id === c.cluster)?.short}
                </T>
                <T v="h3" numberOfLines={2} style={{ marginTop: 4 }}>
                  {c.name}
                </T>
                <T v="small" numberOfLines={2} style={{ marginTop: 4 }}>
                  {c.desc}
                </T>
              </Card>
            ))}
          </ScrollView>
        </>
      )}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -Space.lg, marginTop: Space.xl }} contentContainerStyle={{ gap: 8, paddingHorizontal: Space.lg }}>
        <Chip label={`All ${Contests.length}`} active={cluster === 'all'} onPress={() => setCluster('all')} color={Colors.goldText} />
        <Chip label={`Saved ${saved.length}`} icon="bookmark" active={cluster === 'saved'} onPress={() => setCluster('saved')} color={Colors.goldText} />
        {Clusters.map((c) => (
          <Chip key={c.id} label={c.short} icon={c.icon} active={cluster === c.id} onPress={() => setCluster(c.id)} color={ClusterColors[c.id]} />
        ))}
      </ScrollView>

      <T v="mono" style={{ marginTop: Space.lg, marginBottom: Space.sm }}>
        {list.length} RESULT{list.length === 1 ? '' : 'S'}
      </T>
      {list.length === 0 && <Empty icon="search" title="No contests match" body={cluster === 'saved' ? 'Bookmark contests to compare them here.' : 'Try a different search.'} />}
      <View style={{ gap: 10 }}>
        {list.map((c) => (
          <ContestRow key={c.id} c={c} mine={c.id === myContest} saved={saved.includes(c.id)} />
        ))}
      </View>
    </View>
  );
}

function ContestRow({ c, mine, saved }: { c: Contest; mine: boolean; saved: boolean }) {
  const color = ClusterColors[c.cluster];
  return (
    <Card pad={Space.md} ticks={false} accent={color} onPress={() => router.push(`/contest/${c.id}`)} style={mine ? { borderColor: Colors.goldText } : undefined}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.md }}>
        <View style={{ flex: 1, gap: 3 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <T v="h3" style={{ flexShrink: 1 }} numberOfLines={1}>
              {c.name}
            </T>
            {mine && <Pill label="Mine" color={Colors.goldText} solid />}
          </View>
          <T v="small" numberOfLines={1}>
            {c.desc}
          </T>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Icon name={c.team === '1' ? 'person' : 'people'} size={13} color={Colors.textFaint} />
            <T v="mono">{c.team === '1' ? 'SOLO' : c.team}</T>
          </View>
          {saved && <Icon name="bookmark" size={14} color={Colors.goldText} />}
        </View>
      </View>
    </Card>
  );
}

function StudyHub() {
  const quiz = useApp((s) => s.quiz);
  const creed = useApp((s) => s.creed);
  const accuracy = quiz.answered ? quiz.correct / quiz.answered : 0;
  const creedPct = creed.reduce((a, b) => a + b, 0) / (Creed.length * 3);

  return (
    <View>
      <Card tag="PDT READINESS">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.lg }}>
          <Gauge value={accuracy} size={104}>
            <T v="stat" color={Colors.goldText} style={{ fontSize: 30 }}>
              {Math.round(accuracy * 100)}%
            </T>
          </Gauge>
          <View style={{ flex: 1, gap: 6 }}>
            <T v="h3">Professional Development Test</T>
            <T v="small">Required for every national competitor. Practice until you’re above 90%.</T>
            <T v="mono">
              {quiz.answered} ANSWERED · {streakFrom(quiz.days)}🔥 STREAK
            </T>
          </View>
        </View>
      </Card>

      <Pressable onPress={() => router.push('/quiz/mixed')} style={styles.bigCta}>
        <Icon name="flash" size={26} color={Colors.text} />
        <View style={{ flex: 1 }}>
          <T v="h2">Quick 10</T>
          <T v="small" color={Colors.text}>
            Mixed questions from every deck
          </T>
        </View>
        <Icon name="arrow-forward" size={22} />
      </Pressable>

      <Section num="01" title="Decks" />
      <View style={{ gap: 10 }}>
        {Decks.map((d) => {
          const best = quiz.best[d.id] ?? 0;
          return (
            <Card key={d.id} pad={Space.md} onPress={() => router.push(`/quiz/${d.id}`)}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.md }}>
                <View style={styles.deckIcon}>
                  <Icon name={d.icon} size={20} color={Colors.goldText} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <T v="h3">{d.name}</T>
                  <T v="small">
                    {d.blurb} · {questionsFor(d.id).length} Qs
                  </T>
                  <View style={{ marginTop: 6 }}>
                    <ProgressBar value={best / 100} color={best >= 90 ? Colors.success : Colors.goldText} height={4} />
                  </View>
                </View>
                <T v="mono" color={best >= 90 ? Colors.success : Colors.textDim}>
                  {best ? `${best}%` : 'NEW'}
                </T>
              </View>
            </Card>
          );
        })}
      </View>

      <Section num="02" title="Memorize" />
      <Card onPress={() => router.push('/creed')} accent={Colors.goldText}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.md }}>
          <Icon name="book" size={26} color={Colors.goldText} />
          <View style={{ flex: 1 }}>
            <T v="h3">Creed & Pledge drill</T>
            <T v="small">Progressive word-hiding until you know it cold. Perfect for Opening Ceremonies.</T>
          </View>
          <T v="mono">{Math.round(creedPct * 100)}%</T>
        </View>
      </Card>

      <Section num="03" title="Reference" />
      <View style={{ flexDirection: 'row', gap: Space.md }}>
        <View style={{ flex: 1 }}>
          <Card onPress={() => router.push('/attire')} style={{ minHeight: 100 }}>
            <Icon name="shirt" size={24} color={Colors.chalk} />
            <T v="h3" style={{ marginTop: 8 }}>
              Attire classes
            </T>
          </Card>
        </View>
        <View style={{ flex: 1 }}>
          <Card onPress={() => router.push('/about')} style={{ minHeight: 100 }}>
            <Icon name="flag" size={24} color={Colors.primaryText} />
            <T v="h3" style={{ marginTop: 8 }}>
              Know SkillsUSA
            </T>
          </Card>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  seg: { flexDirection: 'row', borderWidth: 1, borderColor: Colors.border, borderRadius: 4, padding: 3, marginBottom: Space.lg },
  segBtn: { flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 3 },
  segOn: { backgroundColor: Colors.surfaceTop },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: Space.md,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 4,
    backgroundColor: 'rgba(0,60,113,0.05)',
  },
  searchInput: { flex: 1, color: Colors.text, fontFamily: Fonts.bodyMedium, fontSize: 16, paddingVertical: 12 },
  bigCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
    marginTop: Space.lg,
    padding: Space.lg,
    backgroundColor: Colors.primary,
    borderRadius: 4,
  },
  deckIcon: { width: 42, height: 42, borderRadius: 4, borderWidth: 1, borderColor: Colors.borderSoft, alignItems: 'center', justifyContent: 'center' },
});
