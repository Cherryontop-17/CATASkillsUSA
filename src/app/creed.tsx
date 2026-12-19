import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/kit';
import { Button, Card, Chip, HazardStripe, Icon, ProgressBar, T } from '@/components/ui';
import { Creed, Pledge } from '@/data/skillsusa';
import { haptic } from '@/lib/device';
import { useApp } from '@/store/useApp';
import { Colors, Fonts, Palette, Space } from '@/theme/tokens';

const LEVELS = [
  { name: 'Read', hide: 0 },
  { name: 'Hint', hide: 0.35 },
  { name: 'Recall', hide: 0.7 },
  { name: 'Cold', hide: 1 },
];

/** Deterministically choose which words to hide for a given level. */
function hiddenSet(words: string[], ratio: number, seed: number) {
  const idx = words.map((_, i) => i).filter((i) => words[i].replace(/[^a-z]/gi, '').length > 2);
  const scored = idx.map((i) => ({ i, s: Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453 }));
  scored.sort((a, b) => (a.s % 1) - (b.s % 1));
  return new Set(scored.slice(0, Math.round(idx.length * ratio)).map((x) => x.i));
}

export default function CreedDrill() {
  const mastery = useApp((s) => s.creed);
  const setMastery = useApp((s) => s.setCreedMastery);
  const [mode, setMode] = useState<'creed' | 'pledge'>('creed');
  const [section, setSection] = useState(0);
  const [level, setLevel] = useState(0);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());

  const text = mode === 'creed' ? `${Creed[section].title} ${Creed[section].body}` : Pledge.join(' ');
  const words = useMemo(() => text.split(' '), [text]);
  const hidden = useMemo(() => hiddenSet(words, LEVELS[level].hide, section + level), [words, level, section]);
  const allRevealed = [...hidden].every((i) => revealed.has(i));
  const overall = mastery.reduce((a, b) => a + b, 0) / (Creed.length * 3);

  const go = (s: number, l: number) => {
    setSection(s);
    setLevel(l);
    setRevealed(new Set());
  };

  const markKnown = () => {
    haptic.success();
    if (mode === 'creed' && level > 0) setMastery(section, level);
    if (level < LEVELS.length - 1) go(section, level + 1);
    else if (mode === 'creed' && section < Creed.length - 1) go(section + 1, 0);
  };

  return (
    <Screen back eyebrow="Memorize · Opening Ceremonies" title={mode === 'creed' ? 'The Creed' : 'The Pledge'}>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: Space.lg }}>
        <Chip label="Creed" icon="book" active={mode === 'creed'} onPress={() => (setMode('creed'), go(0, 0))} color={Colors.goldText} />
        <Chip label="Pledge" icon="hand-right" active={mode === 'pledge'} onPress={() => (setMode('pledge'), go(0, 0))} color={Colors.goldText} />
      </View>

      {mode === 'creed' && (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.md, marginBottom: Space.md }}>
            <T v="mono">MASTERY</T>
            <View style={{ flex: 1 }}>
              <ProgressBar value={overall} color={Colors.success} />
            </View>
            <T v="mono" color={Colors.success}>
              {Math.round(overall * 100)}%
            </T>
          </View>
          <View style={{ flexDirection: 'row', gap: 6, marginBottom: Space.lg }}>
            {Creed.map((_, i) => (
              <Pressable key={i} onPress={() => go(i, 0)} style={[styles.secBtn, section === i && { borderColor: Colors.goldText, backgroundColor: 'rgba(242,182,54,0.14)' }]}>
                <T v="mono" color={section === i ? Colors.goldText : Colors.textDim}>
                  {i + 1}
                </T>
                <View style={{ flexDirection: 'row', gap: 2, marginTop: 4 }}>
                  {[1, 2, 3].map((l) => (
                    <View key={l} style={[styles.pip, (mastery[i] ?? 0) >= l && { backgroundColor: Colors.success }]} />
                  ))}
                </View>
              </Pressable>
            ))}
          </View>
        </>
      )}

      <View style={styles.levels}>
        {LEVELS.map((l, i) => (
          <Pressable key={l.name} onPress={() => go(section, i)} style={[styles.lvl, level === i && { backgroundColor: Colors.surfaceTop }]}>
            <T v="label" color={level === i ? Colors.text : Colors.textFaint}>
              {l.name}
            </T>
          </Pressable>
        ))}
      </View>

      <Card tag={mode === 'creed' ? `BELIEF ${section + 1} / 6` : 'PLEDGE'}>
        <HazardStripe height={4} color={Palette.torch} style={{ width: 50, marginBottom: Space.md }} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {words.map((w, i) => {
            const isHidden = hidden.has(i) && !revealed.has(i);
            const isTitle = mode === 'creed' && i < Creed[section].title.split(' ').length;
            return isHidden ? (
              <Pressable
                key={i}
                onPress={() => {
                  haptic.tap();
                  setRevealed(new Set([...revealed, i]));
                }}
                style={[styles.blank, { minWidth: Math.max(28, w.length * 9) }]}>
                <T v="mono" color={Colors.textFaint}>
                  {w[0]}…
                </T>
              </Pressable>
            ) : (
              <T key={i} style={[styles.word, isTitle && { fontFamily: Fonts.bodyBold, color: Colors.goldText }]}>
                {w}{' '}
              </T>
            );
          })}
        </View>
      </Card>

      <T v="small" style={{ marginTop: Space.md, textAlign: 'center' }}>
        {level === 0 ? 'Read it out loud twice, then step up a level.' : 'Say the hidden words out loud, then tap to check yourself.'}
      </T>

      <View style={{ gap: Space.md, marginTop: Space.xl }}>
        {hidden.size > 0 && !allRevealed && <Button label="Reveal all" variant="ghost" icon="eye" onPress={() => setRevealed(new Set(hidden))} />}
        <Button
          label={level === LEVELS.length - 1 ? (mode === 'creed' && section < 5 ? 'Nailed it — next belief' : 'Nailed it') : 'I’ve got this — harder'}
          icon="checkmark-done"
          onPress={markKnown}
          variant="gold"
        />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: Space.xl, justifyContent: 'center' }}>
        <Icon name="information-circle" size={16} color={Colors.textFaint} />
        <T v="small" style={{ color: Colors.textFaint }}>
          Official text · SkillsUSA handouts
        </T>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  secBtn: { flex: 1, alignItems: 'center', paddingVertical: 8, borderWidth: 1, borderColor: Colors.borderSoft, borderRadius: 4 },
  pip: { width: 6, height: 3, backgroundColor: 'rgba(0,60,113,0.15)' },
  levels: { flexDirection: 'row', borderWidth: 1, borderColor: Colors.border, borderRadius: 4, padding: 3, marginBottom: Space.xl },
  lvl: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 3 },
  word: { fontFamily: Fonts.bodyMedium, fontSize: 19, lineHeight: 32, color: Colors.text },
  blank: {
    height: 26,
    marginRight: 5,
    marginVertical: 3,
    paddingHorizontal: 6,
    borderBottomWidth: 2,
    borderBottomColor: Colors.goldText,
    backgroundColor: 'rgba(242,182,54,0.08)',
    justifyContent: 'center',
  },
});
