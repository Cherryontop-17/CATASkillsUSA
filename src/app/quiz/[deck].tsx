import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';

import { Gauge, Screen } from '@/components/kit';
import { Button, Card, HazardStripe, Icon, ProgressBar, T } from '@/components/ui';
import { Decks, questionsFor, shuffle, type DeckId } from '@/data/quiz';
import { haptic } from '@/lib/device';
import { useApp } from '@/store/useApp';
import { Colors, Fonts, Palette, Space } from '@/theme/tokens';

const ROUND = 10;

export default function Quiz() {
  const { deck } = useLocalSearchParams<{ deck: DeckId | 'mixed' }>();
  const recordQuiz = useApp((s) => s.recordQuiz);
  const [seed, setSeed] = useState(() => Date.now());
  const qs = useMemo(() => shuffle(questionsFor(deck), seed).slice(0, ROUND), [deck, seed]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState<typeof qs>([]);
  const [finished, setFinished] = useState(false);

  const meta = deck === 'mixed' ? { name: 'Quick 10 · Mixed' } : Decks.find((d) => d.id === deck);
  const q = qs[i];

  const choose = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    if (idx === q.answer) {
      haptic.success();
      setScore((s) => s + 1);
    } else {
      haptic.error();
      setMissed((m) => [...m, q]);
    }
  };

  const next = () => {
    if (i + 1 >= qs.length) {
      recordQuiz(deck, score, qs.length);
      setFinished(true);
      return;
    }
    setI(i + 1);
    setPicked(null);
  };

  const restart = () => {
    setSeed(Date.now());
    setI(0);
    setPicked(null);
    setScore(0);
    setMissed([]);
    setFinished(false);
  };

  if (finished) {
    const pct = score / qs.length;
    return (
      <Screen back eyebrow={meta?.name} title="Round complete">
        <View style={{ alignItems: 'center', marginVertical: Space.xl }}>
          <Gauge value={pct} size={180} stroke={14}>
            <T v="stat" color={pct >= 0.9 ? Colors.success : Colors.goldText} style={{ fontSize: 54, lineHeight: 54 }}>
              {score}/{qs.length}
            </T>
            <T v="label">{Math.round(pct * 100)}%</T>
          </Gauge>
          <T v="h2" style={{ marginTop: Space.lg, textAlign: 'center' }}>
            {pct === 1 ? 'Flawless. Champion energy.' : pct >= 0.8 ? 'Strong — PDT ready soon.' : pct >= 0.5 ? 'Getting there. Run it back.' : 'Keep drilling — you’ve got this.'}
          </T>
          <T v="mono" style={{ marginTop: 6 }} color={Colors.goldText}>
            +{score * 2} LEVEL UP PTS
          </T>
        </View>
        {missed.length > 0 && (
          <>
            <T v="label" style={{ marginBottom: Space.md }}>
              Review what you missed
            </T>
            <View style={{ gap: Space.md }}>
              {missed.map((m) => (
                <Card key={m.id} accent={Colors.primaryText}>
                  <T v="bodyStrong">{m.q}</T>
                  <T v="body" color={Colors.success} style={{ marginTop: 6 }}>
                    ✓ {m.choices[m.answer]}
                  </T>
                  {m.why && (
                    <T v="small" style={{ marginTop: 4 }}>
                      {m.why}
                    </T>
                  )}
                </Card>
              ))}
            </View>
          </>
        )}
        <View style={{ gap: Space.md, marginTop: Space.xl }}>
          <Button label="Run it back" icon="refresh" onPress={restart} />
          <Button label="Done" variant="ghost" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen back eyebrow={meta?.name ?? 'Quiz'}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.md, marginBottom: Space.lg }}>
        <T v="mono">
          Q{(i + 1).toString().padStart(2, '0')}/{qs.length}
        </T>
        <View style={{ flex: 1 }}>
          <ProgressBar value={(i + (picked !== null ? 1 : 0)) / qs.length} />
        </View>
        <T v="mono" color={Colors.goldText}>
          {score} ✓
        </T>
      </View>

      <Animated.View key={q.id} entering={FadeInRight.duration(250)}>
        <HazardStripe height={5} style={{ width: 60, marginBottom: Space.md }} />
        <T style={{ fontFamily: Fonts.displayBold, fontSize: 28, lineHeight: 32, marginBottom: Space.xl }}>{q.q}</T>

        <View style={{ gap: Space.md }}>
          {q.choices.map((c, idx) => {
            const isAns = idx === q.answer;
            const isPicked = idx === picked;
            const revealed = picked !== null;
            const bg = revealed && isAns ? 'rgba(61,220,151,0.16)' : revealed && isPicked ? 'rgba(255,75,58,0.16)' : '#FFFFFF';
            const border = revealed && isAns ? Colors.success : revealed && isPicked ? Colors.primaryText : Colors.borderSoft;
            return (
              <Pressable key={idx} onPress={() => choose(idx)} style={({ pressed }) => [styles.choice, { backgroundColor: bg, borderColor: border }, pressed && !revealed && { opacity: 0.8 }]}>
                <View style={[styles.letter, { borderColor: border }]}>
                  <T v="mono" color={Colors.text}>
                    {String.fromCharCode(65 + idx)}
                  </T>
                </View>
                <T v="body" style={{ flex: 1, fontSize: 16 }}>
                  {c}
                </T>
                {revealed && isAns && <Icon name="checkmark-circle" color={Colors.success} />}
                {revealed && isPicked && !isAns && <Icon name="close-circle" color={Colors.primaryText} />}
              </Pressable>
            );
          })}
        </View>
      </Animated.View>

      {picked !== null && (
        <Animated.View entering={FadeInDown.duration(200)} style={{ marginTop: Space.xl, gap: Space.md }}>
          {q.why && picked !== q.answer && (
            <Card ticks={false} accent={Palette.torch}>
              <T v="small">{q.why}</T>
            </Card>
          )}
          <Button label={i + 1 >= qs.length ? 'See results' : 'Next question'} icon="arrow-forward" onPress={next} />
        </Animated.View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  choice: { flexDirection: 'row', alignItems: 'center', gap: Space.md, padding: Space.md, borderWidth: 1.5, borderRadius: 4 },
  letter: { width: 30, height: 30, borderRadius: 3, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
