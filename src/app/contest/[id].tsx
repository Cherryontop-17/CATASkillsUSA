import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, StyleSheet, View } from 'react-native';

import { Countdown, Gauge, Screen } from '@/components/kit';
import { RubricsNotice } from '@/components/site/rubrics';
import { Button, Card, Empty, HazardStripe, Icon, Pill, Section, T } from '@/components/ui';
import { SeedEvents } from '@/data/calendar';
import { clusterById, Contests, contestById, universalChecklist } from '@/data/contests';
import { AttireClasses, Links } from '@/data/skillsusa';
import { haptic } from '@/lib/device';
import { useApp } from '@/store/useApp';
import { ClusterColors, Colors, Space } from '@/theme/tokens';

const EMPTY: Record<string, boolean> = {};

export default function ContestDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = contestById(id);
  const myContest = useApp((s) => s.profile.contestId);
  const updateProfile = useApp((s) => s.updateProfile);
  const checks = useApp((s) => s.checklists[id] ?? EMPTY);
  const toggle = useApp((s) => s.toggleChecklist);
  const saved = useApp((s) => s.saved.includes(id));
  const toggleSaved = useApp((s) => s.toggleSaved);
  const award = useApp((s) => s.award);

  if (!c) {
    return (
      <Screen back>
        <Empty icon="alert-circle" title="Contest not found" />
      </Screen>
    );
  }
  const cl = clusterById(c.cluster);
  const color = ClusterColors[c.cluster];
  const items = universalChecklist(c);
  const done = items.filter((i) => checks[i.id]).length;
  const attire = c.attire ? AttireClasses.find((a) => a.cls === c.attire) : undefined;
  const mine = myContest === c.id;
  const siblings = Contests.filter((x) => x.cluster === c.cluster && x.id !== c.id).slice(0, 4);
  const nlsc = SeedEvents.find((e) => e.id === 'n-nlsc')!;

  return (
    <Screen
      back
      eyebrow={cl.name}
      right={
        <Pressable
          hitSlop={10}
          onPress={() => {
            haptic.tap();
            toggleSaved(c.id);
          }}>
          <Icon name={saved ? 'bookmark' : 'bookmark-outline'} size={24} color={saved ? Colors.goldText : Colors.text} />
        </Pressable>
      }>
      <T v="display" style={{ fontSize: 40, lineHeight: 40 }}>
        {c.name}
      </T>
      <HazardStripe height={6} color={color} style={{ width: 90, marginVertical: Space.md }} />
      <T v="body" color={Colors.textDim} style={{ fontSize: 17, lineHeight: 25 }}>
        {c.desc}
      </T>

      <View style={styles.specs}>
        <Spec label="Format" value={c.team === '1' ? 'Individual' : `Team · ${c.team}`} icon={c.team === '1' ? 'person' : 'people'} />
        <Spec label="Attire" value={c.attire ? `Class ${c.attire}` : 'See standard'} icon="shirt" />
        <Spec label="Judged" value={c.presents ? 'Presentation' : 'Skills/test'} icon={c.presents ? 'mic' : 'construct'} />
      </View>

      <View style={{ gap: Space.md }}>
        <Button
          label={mine ? 'This is my contest ✓' : 'Set as my contest'}
          icon={mine ? 'trophy' : 'flag'}
          variant={mine ? 'gold' : 'primary'}
          onPress={() => {
            if (!mine) {
              updateProfile({ contestId: c.id });
              award('Chose a contest', 20, 'trophy', 'chose-contest');
              haptic.success();
            }
          }}
        />
        <RubricsNotice compact style={{ marginTop: 4 }} />
        <Button label="Technical Standard on Pathful" icon="document-text" variant="ghost" onPress={() => WebBrowser.openBrowserAsync(Links.pathful)} />
      </View>

      {/* Prep checklist */}
      <Section num="01" title="Prep checklist" />
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.lg, marginBottom: Space.md }}>
          <Gauge value={done / items.length} size={80} stroke={7}>
            <T v="h3" color={Colors.goldText}>
              {done}/{items.length}
            </T>
          </Gauge>
          <View style={{ flex: 1 }}>
            <T v="h3">{done === items.length ? 'Competition ready 🏆' : 'Work the list'}</T>
            <T v="small">Each completed step earns +5 Level UP points.</T>
          </View>
        </View>
        {items.map((it) => {
          const on = !!checks[it.id];
          return (
            <Pressable
              key={it.id}
              onPress={() => {
                haptic.tap();
                toggle(c.id, it.id);
              }}
              style={styles.check}>
              <View style={[styles.box, on && { backgroundColor: Colors.success, borderColor: Colors.success }]}>{on && <Icon name="checkmark" size={16} color={Colors.bgDeep} />}</View>
              <T v="body" style={[{ flex: 1 }, on && { color: Colors.textFaint, textDecorationLine: 'line-through' }]}>
                {it.label}
              </T>
            </Pressable>
          );
        })}
      </Card>

      {/* Attire */}
      {attire && (
        <>
          <Section num="02" title={`Class ${attire.cls} attire`} action="All classes" onAction={() => router.push('/attire')} />
          <Card accent={Colors.chalk}>
            <T v="h3" style={{ marginBottom: 8 }}>
              {attire.name}
            </T>
            {attire.items.map((i) => (
              <View key={i} style={{ flexDirection: 'row', gap: 8, marginBottom: 6 }}>
                <T color={Colors.chalk}>▸</T>
                <T v="body" style={{ flex: 1 }}>
                  {i}
                </T>
              </View>
            ))}
            <T v="small" style={{ marginTop: 6 }}>
              Official items from skillsusastore.org. National contests allow no exceptions.
            </T>
          </Card>
        </>
      )}

      {/* Road to nationals */}
      <Section num="03" title="Road to Atlanta" />
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: Space.lg }}>
          {['CATA', 'Region', 'NC State', 'NLSC'].map((s, i) => (
            <View key={s} style={{ alignItems: 'center', gap: 6, flex: 1 }}>
              <View style={[styles.node, i === 3 && { backgroundColor: Colors.goldText, borderColor: Colors.goldText }]}>
                <T v="mono" color={i === 3 ? Colors.bgDeep : Colors.text}>
                  {i + 1}
                </T>
              </View>
              <T v="label" style={{ fontSize: 9 }}>
                {s}
              </T>
            </View>
          ))}
        </View>
        <T v="small" style={{ marginBottom: Space.md }}>
          Only state gold medalists advance. Nationals: Jun 21–25, 2027 · Atlanta, GA.
        </T>
        <Countdown target={nlsc.start} compact />
      </Card>

      {siblings.length > 0 && (
        <>
          <Section num="04" title={`More in ${cl.short}`} />
          <View style={{ gap: 8 }}>
            {siblings.map((s) => (
              <Card key={s.id} pad={Space.md} ticks={false} accent={color} onPress={() => router.push(`/contest/${s.id}`)}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <T v="h3" style={{ flex: 1 }}>
                    {s.name}
                  </T>
                  <Pill label={s.team === '1' ? 'Solo' : `Team ${s.team}`} color={Colors.textDim} />
                </View>
              </Card>
            ))}
          </View>
        </>
      )}
      <T v="small" style={{ marginTop: Space.xl, color: Colors.textFaint, fontSize: 11 }}>
        Team sizes and attire can vary by state and year — the official Technical Standard is the final word.
      </T>
    </Screen>
  );
}

function Spec({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <View style={styles.spec}>
      <Icon name={icon} size={16} color={Colors.chalk} />
      <T v="label" style={{ fontSize: 8.5, color: Colors.textFaint, marginTop: 6 }}>
        {label}
      </T>
      <T v="bodyStrong" style={{ fontSize: 14 }}>
        {value}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  specs: { flexDirection: 'row', gap: 8, marginVertical: Space.xl },
  spec: { flex: 1, padding: Space.md, borderWidth: 1, borderColor: Colors.borderSoft, borderRadius: 4, backgroundColor: 'rgba(0,60,113,0.05)' },
  check: { flexDirection: 'row', alignItems: 'center', gap: Space.md, paddingVertical: 10, borderTopWidth: 1, borderTopColor: Colors.borderSoft },
  box: { width: 24, height: 24, borderRadius: 4, borderWidth: 2, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
  node: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
});
