import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/kit';
import { Button, Card, Icon, Pill, ProgressBar, Section, T } from '@/components/ui';
import { CepLevels, Framework, PowCategories, PowSteps } from '@/data/skillsusa';
import { confirmAction, haptic } from '@/lib/device';
import { useApp } from '@/store/useApp';
import { Colors, Space } from '@/theme/tokens';

const componentOf = (el: string) => Framework.find((f) => f.elements.includes(el));

export default function ProgramOfWork() {
  const pow = useApp((s) => s.pow);
  const advance = useApp((s) => s.advancePow);
  const remove = useApp((s) => s.removePow);
  const role = useApp((s) => s.profile.role);
  const leader = role !== 'member';

  const covered = new Set(pow.map((p) => componentOf(p.element)?.component).filter(Boolean));
  const catsCovered = new Set(pow.map((p) => p.category));
  const done = pow.filter((p) => p.step >= 4).length;

  return (
    <Screen back eyebrow="Plan · Implement · Evaluate · Celebrate" title="Program of Work">
      <Card tag="CEP TRACKER">
        <T v="h3">Chapter Excellence readiness</T>
        <View style={{ gap: 10, marginTop: Space.md }}>
          <Req ok={catsCovered.size >= 6} label={`Activities in all 6 categories (${catsCovered.size}/6)`} />
          <Req ok={covered.size >= 3} label={`Essential Elements from all 3 Framework components (${covered.size}/3)`} />
          <Req ok={done >= 1} label={`Activities fully evaluated & celebrated (${done})`} />
        </View>
        <T v="small" style={{ marginTop: Space.md }}>
          Next goal: {CepLevels[0].name} → {CepLevels[1].name}. CEP deadlines fall Jan–Mar.
        </T>
      </Card>

      {leader && <Button label="Add activity" icon="add" style={{ marginTop: Space.lg }} onPress={() => router.push('/officer/pow')} />}

      {PowCategories.map((c, ci) => {
        const acts = pow.filter((p) => p.category === c.id);
        return (
          <View key={c.id}>
            <Section num={String(ci + 1).padStart(2, '0')} title={c.name} />
            <T v="small" style={{ marginBottom: Space.md }}>
              {c.blurb}
            </T>
            {acts.length === 0 ? (
              <Card ticks={false} pad={Space.md}>
                <T v="small" style={{ color: Colors.textFaint }}>
                  No activities yet{leader ? ' — add one to cover this category.' : '.'}
                </T>
              </Card>
            ) : (
              <View style={{ gap: Space.md }}>
                {acts.map((a) => {
                  const comp = componentOf(a.element);
                  return (
                    <Card key={a.id} accent={comp?.color}>
                      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                        <View style={{ flex: 1, gap: 4 }}>
                          <T v="h3">{a.title}</T>
                          <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                            <Pill label={a.element} color={comp?.color ?? Colors.chalk} />
                            {a.sample && <Pill label="Sample" color={Colors.textFaint} />}
                          </View>
                        </View>
                        {leader && (
                          <Pressable hitSlop={10} onPress={() => confirmAction('Remove activity?', a.title, () => remove(a.id), 'Remove')}>
                            <Icon name="trash-outline" size={16} color={Colors.textFaint} />
                          </Pressable>
                        )}
                      </View>
                      <View style={styles.steps}>
                        {PowSteps.map((s, i) => (
                          <View key={s} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                            <View style={[styles.stepDot, i < a.step && { backgroundColor: Colors.success, borderColor: Colors.success }, i === a.step && { borderColor: Colors.goldText }]}>
                              {i < a.step && <Icon name="checkmark" size={12} color={Colors.bgDeep} />}
                            </View>
                            <T v="label" style={{ fontSize: 8.5 }} color={i <= a.step ? Colors.text : Colors.textFaint}>
                              {s}
                            </T>
                          </View>
                        ))}
                      </View>
                      <ProgressBar value={a.step / 4} color={Colors.success} height={3} />
                      {leader && a.step < 4 && (
                        <Button
                          small
                          variant="dark"
                          icon="arrow-forward"
                          label={`Mark “${PowSteps[a.step]}” done`}
                          style={{ marginTop: Space.md }}
                          onPress={() => {
                            haptic.success();
                            advance(a.id);
                          }}
                        />
                      )}
                    </Card>
                  );
                })}
              </View>
            )}
          </View>
        );
      })}
    </Screen>
  );
}

function Req({ ok, label }: { ok: boolean; label: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
      <Icon name={ok ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={ok ? Colors.success : Colors.textFaint} />
      <T v="body" style={{ flex: 1 }} color={ok ? Colors.text : Colors.textDim}>
        {label}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  steps: { flexDirection: 'row', marginVertical: Space.md },
  stepDot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
});
