import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Screen } from '@/components/kit';
import { Button, Card, Icon, Pill, ProgressBar, T } from '@/components/ui';
import { CATA } from '@/data/cata';
import { OfficerRoles, PowCategories } from '@/data/skillsusa';
import { relative } from '@/lib/dates';
import { confirmAction } from '@/lib/device';
import { levelFor } from '@/lib/levels';
import { useApp, usePoints } from '@/store/useApp';
import { Colors, Fonts, Palette, Space } from '@/theme/tokens';

/** Sample roster so the leaderboard isn't empty before the chapter syncs real members. */
const SAMPLE_ROSTER = [
  { name: 'Sample Member A', pts: 640, grade: '12' },
  { name: 'Sample Member B', pts: 515, grade: '11' },
  { name: 'Sample Member C', pts: 390, grade: '10' },
  { name: 'Sample Member D', pts: 280, grade: '11' },
  { name: 'Sample Member E', pts: 145, grade: '9' },
];

export default function Chapter() {
  const [tab, setTab] = useState<'feed' | 'board' | 'team' | 'pow'>('feed');
  return (
    <Screen back eyebrow={`${CATA.short} ${CATA.mascot} · ${CATA.city}`} title="Chapter HQ">
      <View style={styles.seg}>
        {(
          [
            ['feed', 'Updates'],
            ['board', 'Leaders'],
            ['team', 'Officers'],
            ['pow', 'Work'],
          ] as const
        ).map(([id, label]) => (
          <Pressable key={id} onPress={() => setTab(id)} style={[styles.segBtn, tab === id && styles.segOn]}>
            <T v="label" color={tab === id ? Colors.text : Colors.textFaint}>
              {label}
            </T>
          </Pressable>
        ))}
      </View>
      {tab === 'feed' && <Feed />}
      {tab === 'board' && <Leaderboard />}
      {tab === 'team' && <Officers />}
      {tab === 'pow' && <PowSummary />}
    </Screen>
  );
}

function Feed() {
  const items = useApp((s) => s.announcements);
  const read = useApp((s) => s.readAnnouncements);
  const markRead = useApp((s) => s.markRead);
  const remove = useApp((s) => s.removeAnnouncement);
  const role = useApp((s) => s.profile.role);
  const sorted = useMemo(() => [...items].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.at.localeCompare(a.at)), [items]);

  useEffect(() => {
    const t = setTimeout(() => markRead(items.map((a) => a.id)), 1200);
    return () => clearTimeout(t);
  }, [items, markRead]);

  return (
    <View style={{ gap: Space.md }}>
      {role !== 'member' && <Button label="Post an update" icon="megaphone" onPress={() => router.push('/officer/post')} />}
      {sorted.map((a) => (
        <Card key={a.id} accent={a.pinned ? Colors.goldText : Colors.primary}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            {!read.includes(a.id) && <View style={styles.unread} />}
            <T v="label" style={{ color: Colors.textFaint, flex: 1 }}>
              {a.author} · {relative(a.at)}
            </T>
            {a.pinned && <Pill label="Pinned" color={Colors.goldText} />}
            {role !== 'member' && (
              <Pressable
                hitSlop={10}
                onPress={() => confirmAction('Delete update?', a.title, () => remove(a.id))}>
                <Icon name="trash-outline" size={16} color={Colors.textFaint} />
              </Pressable>
            )}
          </View>
          <T v="h3">{a.title}</T>
          <T v="body" color={Colors.textDim} style={{ marginTop: 6 }}>
            {a.body}
          </T>
        </Card>
      ))}
    </View>
  );
}

function Leaderboard() {
  const me = useApp((s) => s.profile);
  const pts = usePoints();
  const rows = useMemo(
    () => [...SAMPLE_ROSTER.map((r) => ({ ...r, me: false })), { name: me.name || 'You', pts, grade: me.grade, me: true }].sort((a, b) => b.pts - a.pts),
    [me, pts],
  );
  const podium = rows.slice(0, 3);
  const order = [1, 0, 2];
  return (
    <View>
      <View style={styles.podium}>
        {order.map((i) => {
          const r = podium[i];
          if (!r) return <View key={i} style={{ flex: 1 }} />;
          const h = [130, 100, 80][i];
          const color = [Palette.torch, Palette.steel, '#C9824A'][i];
          return (
            <View key={i} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
              <T v="h3" numberOfLines={1} color={r.me ? Colors.goldText : Colors.text} style={{ fontSize: 14, textAlign: 'center' }}>
                {r.me ? 'YOU' : r.name.replace('Sample ', '')}
              </T>
              <T v="mono">{r.pts}</T>
              <View style={[styles.block, { height: h, borderTopColor: color }]}>
                <T style={{ fontFamily: Fonts.display, fontSize: 40, color }}>{i + 1}</T>
              </View>
            </View>
          );
        })}
      </View>
      <View style={{ gap: 8, marginTop: Space.lg }}>
        {rows.map((r, i) => {
          const l = levelFor(r.pts);
          return (
            <Card key={r.name + i} pad={Space.md} ticks={false} accent={r.me ? Colors.goldText : undefined} style={r.me ? { backgroundColor: 'rgba(242,182,54,0.1)' } : undefined}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.md }}>
                <T v="stat" style={{ fontSize: 22, width: 30 }} color={i < 3 ? Colors.goldText : Colors.textFaint}>
                  {i + 1}
                </T>
                <View style={{ flex: 1 }}>
                  <T v="bodyStrong">{r.me ? `${r.name} (you)` : r.name}</T>
                  <T v="mono">
                    LVL {l.lvl} {l.name.toUpperCase()} · GR {r.grade}
                  </T>
                </View>
                <T v="h3" color={Colors.goldText}>
                  {r.pts}
                </T>
              </View>
            </Card>
          );
        })}
      </View>
      <T v="small" style={{ marginTop: Space.lg, color: Colors.textFaint, fontSize: 11 }}>
        Sample members shown until the chapter roster syncs. Earn points by checking in, RSVPing, studying and prepping.
      </T>
    </View>
  );
}

function Officers() {
  const officers = useApp((s) => s.officers);
  const setOfficer = useApp((s) => s.setOfficer);
  const role = useApp((s) => s.profile.role);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  return (
    <View style={{ gap: Space.md }}>
      <T v="small">The seven standard SkillsUSA chapter offices — one for each seat in Opening & Closing Ceremonies.</T>
      {OfficerRoles.map((o, idx) => (
        <Card key={o.role} tag={`OFFICE ${String(idx + 1).padStart(2, '0')}`}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.md }}>
            <View style={styles.officerIcon}>
              <Icon name={o.icon} size={22} color={Colors.goldText} />
            </View>
            <View style={{ flex: 1 }}>
              <T v="h3">{o.role}</T>
              {editing === o.role ? (
                <TextInput
                  autoFocus
                  value={draft}
                  onChangeText={setDraft}
                  onSubmitEditing={() => {
                    setOfficer(o.role, draft.trim());
                    setEditing(null);
                  }}
                  onBlur={() => {
                    setOfficer(o.role, draft.trim());
                    setEditing(null);
                  }}
                  placeholder="Officer name"
                  placeholderTextColor={Colors.textFaint}
                  style={styles.inline}
                />
              ) : (
                <T v="mono" color={officers[o.role] ? Colors.text : Colors.textFaint}>
                  {officers[o.role] || 'TBA — elected in spring'}
                </T>
              )}
            </View>
            {role !== 'member' && editing !== o.role && (
              <Pressable
                hitSlop={10}
                onPress={() => {
                  setDraft(officers[o.role] ?? '');
                  setEditing(o.role);
                }}>
                <Icon name="create-outline" size={18} color={Colors.textDim} />
              </Pressable>
            )}
          </View>
          <View style={{ marginTop: Space.md, gap: 4 }}>
            {o.duties.map((d) => (
              <T key={d} v="small">
                ▸ {d}
              </T>
            ))}
          </View>
        </Card>
      ))}
    </View>
  );
}

function PowSummary() {
  const pow = useApp((s) => s.pow);
  return (
    <View style={{ gap: Space.md }}>
      <T v="small">Our Program of Work — the chapter’s plan for the year across the six SkillsUSA categories. Feeds the Chapter Excellence Program.</T>
      {PowCategories.map((c) => {
        const acts = pow.filter((p) => p.category === c.id);
        const prog = acts.length ? acts.reduce((a, p) => a + p.step, 0) / (acts.length * 4) : 0;
        return (
          <Card key={c.id} pad={Space.md} onPress={() => router.push('/pow')}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.md }}>
              <Icon name={c.icon} size={22} color={Colors.chalk} />
              <View style={{ flex: 1, gap: 4 }}>
                <T v="h3">{c.name}</T>
                <ProgressBar value={prog} color={Colors.success} height={4} />
              </View>
              <T v="mono">{acts.length} ACT</T>
            </View>
          </Card>
        );
      })}
      <Button label="Open Program of Work" icon="construct" variant="gold" onPress={() => router.push('/pow')} />
    </View>
  );
}

const styles = StyleSheet.create({
  seg: { flexDirection: 'row', borderWidth: 1, borderColor: Colors.border, borderRadius: 4, padding: 3, marginBottom: Space.lg },
  segBtn: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 3 },
  segOn: { backgroundColor: Colors.surfaceTop },
  unread: { width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.primaryText },
  podium: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: Space.md },
  block: { width: '100%', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', borderTopWidth: 4, borderWidth: 1, borderColor: Colors.borderSoft },
  officerIcon: { width: 44, height: 44, borderRadius: 4, borderWidth: 1, borderColor: Colors.borderSoft, alignItems: 'center', justifyContent: 'center' },
  inline: { color: Colors.text, fontFamily: Fonts.mono, fontSize: 13, borderBottomWidth: 1, borderBottomColor: Colors.goldText, paddingVertical: 4 },
});
