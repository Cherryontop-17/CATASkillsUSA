import { router } from 'expo-router';
import { useMemo, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Icon, T } from '@/components/ui';
import { CompetitionAreas, type AreaId } from '@/data/cata';
import { SeedEvents } from '@/data/calendar';
import { Contests, type Contest } from '@/data/contests';
import { AttireClasses } from '@/data/skillsusa';
import { inArea } from '@/lib/areas';
import { useLayout } from '@/lib/layout';
import { useApp } from '@/store/useApp';
import { Site } from '@/theme/tokens';

const INK = Site.ink;
const NAVY = Site.navy;
const ACC = Site.accent;
const RED = '#DA291C';
const GOLD = '#F0B82D';
const DIM = Site.dim;
const LINE = Site.line;
const SOFT = Site.soft;
const F = { poster: 'BarlowCondensed_800ExtraBold', head: 'Barlow_800ExtraBold', bold: 'Barlow_700Bold', semi: 'Barlow_600SemiBold', med: 'Barlow_500Medium', body: 'Barlow_400Regular' };

const SEASON = ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
// Phase of each month in the SkillsUSA season.
const PHASE: ('quiet' | 'prep' | 'peak' | 'nationals')[] = ['quiet', 'prep', 'prep', 'prep', 'prep', 'prep', 'peak', 'peak', 'peak', 'prep', 'nationals', 'quiet'];
const PHASE_COLOR = { quiet: Site.track, prep: ACC, peak: RED, nationals: GOLD };

const days = (iso: string) => Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000));

// ================================================================ Season insights (bento)

export function SeasonInsights() {
  const { wide } = useLayout();
  const events = useApp((s) => s.events);
  const [now] = useState(() => Date.now());

  const perMonth = useMemo(() => {
    const n = new Array(12).fill(0);
    for (const e of events) {
      const m = new Date(e.start).getMonth(); // 0=Jan
      n[(m + 5) % 12] += 1; // shift so Aug=0
    }
    return n;
  }, [events]);
  const maxM = Math.max(1, ...perMonth);

  const deadline = SeedEvents.find((e) => e.id === 'n-member')!;
  const nlsc = SeedEvents.find((e) => e.id === 'n-nlsc')!;
  const seasonStart = new Date(2026, 7, 1).getTime();
  const dlPct = Math.min(1, Math.max(0, (now - seasonStart) / (new Date(deadline.start).getTime() - seasonStart)));

  const teamCounts = CompetitionAreas.map((a) => ({ a, n: Contests.filter((c) => inArea(c, a.id)).length }));
  const total = teamCounts.reduce((s, t) => s + t.n, 0);
  const individual = Contests.filter((c) => c.team === '1').length;
  const presents = Contests.filter((c) => c.presents).length;
  const meetings = events.filter((e) => e.id.startsWith('m-') && new Date(e.start).getTime() > now).length;

  return (
    <View style={[styles.bento, { marginTop: 40 }]}>
      {/* Season calendar — wide */}
      <Tile style={{ flexBasis: wide ? '64%' : '100%' }} title="Season calendar" foot="Built from the chapter calendar. Peak months are when Regionals and State land.">
        <T style={styles.tileBig}>
          Peak months: <T style={[styles.tileBig, { color: RED }]}>Feb, Mar, Apr</T>
        </T>
        <T style={styles.tileText}>Start contest prep in the fall. By the time Regionals arrive, progress checks should show finished work.</T>
        <View style={styles.bars}>
          {SEASON.map((m, i) => (
            <View key={m} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
              <View style={{ height: 120, justifyContent: 'flex-end', width: '100%', alignItems: 'center' }}>
                <View style={{ width: '70%', maxWidth: 34, height: 18 + (perMonth[i] / maxM) * 100, backgroundColor: PHASE_COLOR[PHASE[i]], borderTopLeftRadius: 3, borderTopRightRadius: 3 }} />
              </View>
              <T style={{ fontFamily: F.bold, fontSize: 11.5, color: PHASE[i] === 'peak' ? RED : DIM }}>{m}</T>
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 14 }}>
          {(
            [
              ['Prep', ACC],
              ['Competition peak', RED],
              ['Nationals', GOLD],
              ['Quiet', Site.track],
            ] as const
          ).map(([l, c]) => (
            <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 12, height: 12, borderRadius: 2, backgroundColor: c }} />
              <T style={{ fontFamily: F.semi, fontSize: 13, color: DIM }}>{l}</T>
            </View>
          ))}
        </View>
      </Tile>

      {/* Membership deadline */}
      <Tile style={{ flexBasis: wide ? '33%' : '100%' }} title="Deadline radar" foot="You must be a paid member to compete at Regionals, State or Nationals.">
        <T style={styles.tileText}>National membership deadline</T>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 6 }}>
          <T style={{ fontFamily: F.poster, fontSize: 88, lineHeight: 88, color: RED }}>{days(deadline.start)}</T>
          <T style={{ fontFamily: F.head, fontSize: 20, color: INK }}>days left</T>
        </View>
        <T style={{ fontFamily: F.semi, fontSize: 15, color: DIM }}>Due March 1</T>
        <View style={styles.track}>
          <View style={{ width: `${dlPct * 100}%`, height: '100%', backgroundColor: RED, borderRadius: 3 }} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
          <T style={styles.axis}>Aug 1</T>
          <T style={styles.axis}>Mar 1</T>
        </View>
      </Tile>

      {/* Team split */}
      <Tile style={{ flexBasis: wide ? '40%' : '100%' }} title="Team split" foot="How the national contest list maps onto CATA’s four competition teams.">
        <View style={styles.stack}>
          {teamCounts.map(({ a, n }) => (
            <View key={a.id} style={{ flex: n, backgroundColor: a.color }} />
          ))}
        </View>
        <View style={{ gap: 10, marginTop: 16 }}>
          {teamCounts.map(({ a, n }) => (
            <View key={a.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ width: 12, height: 12, borderRadius: 2, backgroundColor: a.color }} />
              <T style={{ flex: 1, fontFamily: F.semi, fontSize: 15, color: INK }}>{a.name}</T>
              <T style={{ fontFamily: F.poster, fontSize: 22, color: INK }}>{n}</T>
              <T style={{ fontFamily: F.semi, fontSize: 13, color: DIM, width: 40, textAlign: 'right' }}>{Math.round((n / total) * 100)}%</T>
            </View>
          ))}
        </View>
      </Tile>

      {/* Solo vs team */}
      <Tile style={{ flexBasis: wide ? '27%' : '100%' }} title="Solo or squad" foot="Team contests need 2–7 members. Find partners at a Friday meeting.">
        <BarPair a={['Individual', individual, ACC]} b={['Team', Contests.length - individual, RED]} />
      </Tile>

      {/* Presentation */}
      <Tile style={{ flexBasis: wide ? '27%' : '100%' }} title="Speak up" foot="Contests with a judged presentation or interview. Rehearse at progress checks.">
        <T style={{ fontFamily: F.poster, fontSize: 64, lineHeight: 64, color: ACC }}>{presents}</T>
        <T style={styles.tileText}>of {Contests.length} contests include a presentation</T>
        <View style={[styles.track, { marginTop: 14 }]}>
          <View style={{ width: `${(presents / Contests.length) * 100}%`, height: '100%', backgroundColor: ACC, borderRadius: 3 }} />
        </View>
      </Tile>

      {/* Countdown strip */}
      <View style={[styles.strip, { flexBasis: '100%', flexDirection: wide ? 'row' : 'column' }]}>
        {(
          [
            ['Friday meetings left this semester', meetings, GOLD],
            ['Days to Nationals in Atlanta', days(nlsc.start), '#fff'],
            ['Progress checks before Regionals', Math.ceil(Math.max(0, days('2027-02-27T00:00:00')) / 14), GOLD],
          ] as const
        ).map(([l, n, c], i) => (
          <View key={l} style={[{ flex: 1, paddingVertical: 8 }, wide && i > 0 && { borderLeftWidth: 1, borderLeftColor: 'rgba(255,255,255,0.18)', paddingLeft: 28 }]}>
            <T style={{ fontFamily: F.poster, fontSize: 52, lineHeight: 54, color: c }}>{n}</T>
            <T style={{ fontFamily: F.semi, fontSize: 15, color: '#C9D7EA' }}>{l}</T>
          </View>
        ))}
      </View>
    </View>
  );
}

function Tile({ title, foot, children, style }: { title: string; foot?: string; children: ReactNode; style?: object }) {
  return (
    <View style={[styles.tile, style]}>
      <T style={styles.tileTitle}>{title}</T>
      <View style={{ marginTop: 12, flex: 1 }}>{children}</View>
      {foot && <T style={styles.tileFoot}>{foot}</T>}
    </View>
  );
}

function BarPair({ a, b }: { a: [string, number, string]; b: [string, number, string] }) {
  const max = Math.max(a[1], b[1]);
  return (
    <View style={{ gap: 14 }}>
      {[a, b].map(([l, n, c]) => (
        <View key={l}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <T style={{ fontFamily: F.semi, fontSize: 15, color: INK }}>{l}</T>
            <T style={{ fontFamily: F.poster, fontSize: 30, color: c }}>{n}</T>
          </View>
          <View style={styles.track}>
            <View style={{ width: `${(n / max) * 100}%`, height: '100%', backgroundColor: c, borderRadius: 3 }} />
          </View>
        </View>
      ))}
    </View>
  );
}

// ================================================================ Contest table

type View_ = { id: string; label: string; test: (c: Contest) => boolean; desc: string };
const VIEWS: View_[] = [
  { id: 'all', label: 'All', test: () => true, desc: 'Every contest on the national list.' },
  { id: 'solo', label: 'Individual', test: (c) => c.team === '1', desc: 'Compete on your own.' },
  { id: 'team', label: 'Team', test: (c) => c.team !== '1', desc: 'Bring a crew of 2 to 7.' },
  { id: 'talk', label: 'Presentation', test: (c) => !!c.presents, desc: 'Includes a judged presentation or interview.' },
  ...CompetitionAreas.map((a) => ({ id: a.id, label: a.name, test: (c: Contest) => inArea(c, a.id as AreaId), desc: `Covered by the ${a.name} Competition Sergeants.` })),
];

type SortKey = 'name' | 'team' | 'size';

export function ContestTable() {
  const { wide } = useLayout();
  const [view, setView] = useState('all');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'name', dir: 1 });
  const [limit, setLimit] = useState(10);

  const v = VIEWS.find((x) => x.id === view)!;
  const teamOf = (c: Contest) => CompetitionAreas.find((a) => inArea(c, a.id));
  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    const list = Contests.filter((c) => v.test(c) && (!s || c.name.toLowerCase().includes(s) || c.desc.toLowerCase().includes(s)));
    const size = (c: Contest) => (c.team === '1' ? 1 : parseInt(c.team, 10) || 2);
    return list.sort((a, b) => {
      if (sort.key === 'size') return (size(a) - size(b)) * sort.dir || a.name.localeCompare(b.name);
      if (sort.key === 'team') return (teamOf(a)?.name ?? 'Z').localeCompare(teamOf(b)?.name ?? 'Z') * sort.dir || a.name.localeCompare(b.name);
      return a.name.localeCompare(b.name) * sort.dir;
    });
  }, [v, q, sort]);

  const setSortKey = (key: SortKey) => setSort((s) => ({ key, dir: s.key === key ? ((s.dir * -1) as 1 | -1) : 1 }));
  const solo = rows.filter((c) => c.team === '1').length;

  return (
    <View style={{ marginTop: 32 }}>
      {/* tabs */}
      <View style={styles.tabs}>
        {VIEWS.map((x) => {
          const on = x.id === view;
          const n = Contests.filter(x.test).length;
          return (
            <Pressable
              key={x.id}
              onPress={() => {
                setView(x.id);
                setLimit(10);
              }}
              style={({ hovered }: { hovered?: boolean }) => [styles.tab, on && styles.tabOn, hovered && !on && { backgroundColor: Site.rowHover }]}>
              <T style={{ fontFamily: F.bold, fontSize: 14.5, color: on ? '#fff' : INK }}>{x.label}</T>
              <T style={{ fontFamily: F.semi, fontSize: 12.5, color: on ? '#C9D7EA' : DIM }}>{n}</T>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.table}>
        {/* toolbar */}
        <View style={[styles.toolbar, { flexDirection: wide ? 'row' : 'column', alignItems: wide ? 'center' : 'stretch' }]}>
          <View style={{ flex: 1 }}>
            <T style={{ fontFamily: F.head, fontSize: 17, color: INK }}>{v.label === 'All' ? 'All contests' : v.label}</T>
            <T style={{ fontFamily: F.med, fontSize: 14, color: DIM }}>{v.desc}</T>
          </View>
          <View style={styles.search}>
            <Icon name="search" size={16} color={DIM} />
            <TextInput value={q} onChangeText={setQ} placeholder="Filter contests" placeholderTextColor="#8494AE" style={styles.searchInput} />
          </View>
        </View>

        {/* header */}
        {wide && (
          <View style={[styles.row, styles.headRow]}>
            <Head label="Contest" flex={3} on={sort.key === 'name'} dir={sort.dir} onPress={() => setSortKey('name')} />
            <Head label="CATA team" flex={1.3} on={sort.key === 'team'} dir={sort.dir} onPress={() => setSortKey('team')} />
            <Head label="Size" flex={0.9} on={sort.key === 'size'} dir={sort.dir} onPress={() => setSortKey('size')} />
            <Head label="Presentation" flex={1} />
            <Head label="Attire" flex={1.4} />
          </View>
        )}

        {rows.slice(0, limit).map((c, i) => {
          const team = teamOf(c);
          const attire = AttireClasses.find((a) => a.cls === c.attire);
          return (
            <Pressable
              key={c.id}
              onPress={() => router.push(`/contest/${c.id}`)}
              style={({ hovered }: { hovered?: boolean }) => [styles.row, i % 2 === 1 && { backgroundColor: Site.rowAlt }, hovered && { backgroundColor: Site.rowHover }]}>
              {wide ? (
                <>
                  <View style={{ flex: 3, paddingRight: 16 }}>
                    <T style={styles.cellStrong}>{c.name}</T>
                    <T style={styles.cellSub} numberOfLines={1}>
                      {c.desc}
                    </T>
                  </View>
                  <View style={{ flex: 1.3, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <View style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: team?.color ?? '#C9D3E1' }} />
                    <T style={styles.cell}>{team?.name ?? '—'}</T>
                  </View>
                  <T style={[styles.cell, { flex: 0.9 }]}>{c.team === '1' ? 'Solo' : `Team of ${c.team}`}</T>
                  <View style={{ flex: 1 }}>{c.presents ? <Icon name="checkmark-circle" size={20} color={ACC} /> : <T style={[styles.cell, { color: '#A3B0C4' }]}>—</T>}</View>
                  <T style={[styles.cell, { flex: 1.4 }]} numberOfLines={1}>
                    {attire ? attire.name : 'See standard'}
                  </T>
                </>
              ) : (
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View style={{ width: 4, alignSelf: 'stretch', borderRadius: 2, backgroundColor: team?.color ?? '#C9D3E1' }} />
                  <View style={{ flex: 1 }}>
                    <T style={styles.cellStrong}>{c.name}</T>
                    <T style={styles.cellSub}>
                      {team?.name ?? 'Other'} · {c.team === '1' ? 'Solo' : `Team of ${c.team}`}
                      {c.presents ? ' · Presentation' : ''}
                    </T>
                  </View>
                  <Icon name="chevron-forward" size={18} color="#8494AE" />
                </View>
              )}
            </Pressable>
          );
        })}

        {/* footer */}
        <View style={styles.tableFoot}>
          <View style={{ flexDirection: 'row', gap: 20, flexWrap: 'wrap', flex: 1 }}>
            <FootStat l="Rows" n={rows.length} />
            <FootStat l="Individual" n={solo} />
            <FootStat l="Team" n={rows.length - solo} />
          </View>
          {rows.length > limit && (
            <Pressable onPress={() => setLimit((l) => l + 20)} style={styles.more}>
              <T style={{ fontFamily: F.bold, fontSize: 14.5, color: '#fff' }}>Show {Math.min(20, rows.length - limit)} more</T>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

function Head({ label, flex, on, dir, onPress }: { label: string; flex: number; on?: boolean; dir?: number; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={{ flex, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <T style={{ fontFamily: F.bold, fontSize: 12, letterSpacing: 1.1, color: on ? ACC : DIM, textTransform: 'uppercase' }}>{label}</T>
      {onPress && <Icon name={on ? (dir === 1 ? 'arrow-up' : 'arrow-down') : 'swap-vertical'} size={13} color={on ? ACC : '#A3B0C4'} />}
    </Pressable>
  );
}

function FootStat({ l, n }: { l: string; n: number }) {
  return (
    <T style={{ fontFamily: F.semi, fontSize: 14, color: DIM }}>
      {l} <T style={{ fontFamily: F.head, fontSize: 14, color: INK }}>{n}</T>
    </T>
  );
}

const styles = StyleSheet.create({
  bento: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  tile: { flexGrow: 1, backgroundColor: Site.card, borderWidth: 1, borderColor: LINE, borderRadius: 6, padding: 24, minHeight: 240 },
  tileTitle: { fontFamily: F.bold, fontSize: 12.5, letterSpacing: 1.5, color: RED, textTransform: 'uppercase' },
  tileBig: { fontFamily: F.head, fontSize: 24, lineHeight: 30, color: INK },
  tileText: { fontFamily: F.med, fontSize: 15, lineHeight: 22, color: DIM, marginTop: 4 },
  tileFoot: { fontFamily: F.body, fontSize: 13.5, lineHeight: 19, color: Site.faint, marginTop: 18, paddingTop: 14, borderTopWidth: 1, borderTopColor: LINE },
  bars: { flexDirection: 'row', marginTop: 20, borderBottomWidth: 2, borderBottomColor: INK, paddingBottom: 0 },
  track: { height: 8, borderRadius: 3, backgroundColor: Site.track, overflow: 'hidden', marginTop: 8 },
  axis: { fontFamily: F.semi, fontSize: 12, color: DIM },
  stack: { flexDirection: 'row', height: 28, borderRadius: 3, overflow: 'hidden', gap: 2 },
  strip: { backgroundColor: NAVY, borderRadius: 6, paddingVertical: 24, paddingHorizontal: 28, gap: 12 },

  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 9, paddingHorizontal: 14, borderRadius: 4, backgroundColor: SOFT, borderWidth: 1, borderColor: LINE },
  tabOn: { backgroundColor: Site.navy === '#0B2545' ? '#1D63B0' : NAVY, borderColor: Site.navy === '#0B2545' ? '#1D63B0' : NAVY },
  table: { backgroundColor: Site.card, borderWidth: 1, borderColor: LINE, borderRadius: 6, overflow: 'hidden' },
  toolbar: { gap: 12, padding: 18, borderBottomWidth: 1, borderBottomColor: LINE },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: LINE, borderRadius: 4, paddingHorizontal: 12, minWidth: 260, backgroundColor: SOFT },
  searchInput: { flex: 1, fontFamily: F.med, fontSize: 15, color: INK, paddingVertical: 10, outlineStyle: 'none' } as object,
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 18, borderBottomWidth: 1, borderBottomColor: LINE },
  headRow: { backgroundColor: SOFT, paddingVertical: 12 },
  cell: { fontFamily: F.med, fontSize: 14.5, color: INK },
  cellStrong: { fontFamily: F.bold, fontSize: 15.5, color: INK },
  cellSub: { fontFamily: F.body, fontSize: 13.5, color: DIM, marginTop: 2 },
  tableFoot: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16, backgroundColor: SOFT, flexWrap: 'wrap' },
  more: { backgroundColor: Site.navy === '#0B2545' ? '#1D63B0' : NAVY, paddingVertical: 10, paddingHorizontal: 18, borderRadius: 4 },
});
