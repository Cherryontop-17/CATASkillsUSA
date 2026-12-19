import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Screen } from '@/components/kit';
import { Card, Icon, T } from '@/components/ui';
import { AttireClasses } from '@/data/skillsusa';
import { Contests } from '@/data/contests';
import { haptic } from '@/lib/device';
import { Colors, Fonts, Space } from '@/theme/tokens';

export default function Attire() {
  const [open, setOpen] = useState<string | null>('A');
  return (
    <Screen back eyebrow="Official contest clothing" title="Attire classes">
      <T v="body" color={Colors.textDim} style={{ marginBottom: Space.xl }}>
        Every contest is assigned an attire class. Items must be official (skillsusastore.org) — at nationals, points are deducted or entry refused without it.
      </T>
      <View style={{ gap: Space.md }}>
        {AttireClasses.map((a) => {
          const on = open === a.cls;
          const contests = Contests.filter((c) => c.attire === a.cls);
          return (
            <Card key={a.cls} pad={0} onPress={() => (haptic.tap(), setOpen(on ? null : a.cls))}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.md, padding: Space.md }}>
                <View style={{ width: 48, height: 48, borderRadius: 4, backgroundColor: a.cls === 'A' ? Colors.primary : Colors.surfaceTop, alignItems: 'center', justifyContent: 'center' }}>
                  <T style={{ fontFamily: Fonts.display, fontSize: 28 }}>{a.cls}</T>
                </View>
                <View style={{ flex: 1 }}>
                  <T v="h3">{a.name}</T>
                  <T v="mono">{contests.length} contests in this app</T>
                </View>
                <Icon name={on ? 'chevron-up' : 'chevron-down'} color={Colors.textFaint} />
              </View>
              {on && (
                <View style={{ paddingHorizontal: Space.lg, paddingBottom: Space.lg, gap: 6 }}>
                  {a.items.map((i) => (
                    <View key={i} style={{ flexDirection: 'row', gap: 8 }}>
                      <T color={Colors.goldText}>▸</T>
                      <T style={{ flex: 1 }}>{i}</T>
                    </View>
                  ))}
                  {contests.length > 0 && (
                    <T v="small" style={{ marginTop: 8 }}>
                      Used in: {contests.slice(0, 8).map((c) => c.name).join(', ')}
                      {contests.length > 8 ? '…' : ''}
                    </T>
                  )}
                </View>
              )}
            </Card>
          );
        })}
      </View>
      <Pressable>
        <T v="small" style={{ marginTop: Space.xl, color: Colors.textFaint }}>
          Based on the SkillsUSA Championships clothing classifications. Always confirm in your contest’s Technical Standard.
        </T>
      </Pressable>
    </Screen>
  );
}
