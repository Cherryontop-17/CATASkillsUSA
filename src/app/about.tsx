import * as WebBrowser from 'expo-web-browser';
import { View } from 'react-native';

import { Screen } from '@/components/kit';
import { Button, Card, Icon, Section, T } from '@/components/ui';
import { CATA } from '@/data/cata';
import { BrandColors, CepLevels, Emblem, Framework, Links, Mission, Motto, PowCategories, Theme, Vision } from '@/data/skillsusa';
import { Colors, Space } from '@/theme/tokens';

export default function About() {
  return (
    <Screen back eyebrow="Reference" title="Know SkillsUSA">
      <Card tag="MOTTO" accent={Colors.goldText}>
        <T v="h2" color={Colors.goldText}>
          {Motto}
        </T>
      </Card>

      <Section num="01" title="Mission" />
      <T v="body" color={Colors.textDim}>
        {Mission}
      </T>
      <T v="small" style={{ marginTop: 8 }}>
        Vision: {Vision}
      </T>
      <Card style={{ marginTop: Space.md }} ticks={false}>
        <T v="label">{Theme.year} national theme</T>
        <T v="h2">{Theme.name}</T>
      </Card>

      <Section num="02" title="The emblem" />
      <View style={{ gap: 8 }}>
        {Emblem.map((e) => (
          <Card key={e.part} pad={Space.md} ticks={false}>
            <View style={{ flexDirection: 'row', gap: Space.md, alignItems: 'center' }}>
              <Icon name={e.icon} size={22} color={Colors.goldText} />
              <View style={{ flex: 1 }}>
                <T v="h3">{e.part}</T>
                <T v="small">{e.meaning}</T>
              </View>
            </View>
          </Card>
        ))}
      </View>

      <Section num="03" title="The colors" />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {BrandColors.map((c) => (
          <View key={c.name} style={{ flex: 1, gap: 6 }}>
            <View style={{ height: 56, backgroundColor: c.hex, borderRadius: 4, borderWidth: 1, borderColor: Colors.borderSoft }} />
            <T v="h3" style={{ fontSize: 15 }}>
              {c.name}
            </T>
            <T v="small" style={{ fontSize: 11.5 }}>
              {c.meaning}
            </T>
          </View>
        ))}
      </View>

      <Section num="04" title="The Framework" />
      <View style={{ gap: Space.md }}>
        {Framework.map((f) => (
          <Card key={f.component} accent={f.color}>
            <T v="h3" color={f.color}>
              {f.component}
            </T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
              {f.elements.map((e) => (
                <View key={e} style={{ borderWidth: 1, borderColor: Colors.borderSoft, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 3 }}>
                  <T v="small" color={Colors.text}>
                    {e}
                  </T>
                </View>
              ))}
            </View>
          </Card>
        ))}
      </View>

      <Section num="05" title="Program of Work" />
      <View style={{ gap: 6 }}>
        {PowCategories.map((p) => (
          <View key={p.id} style={{ flexDirection: 'row', gap: Space.md, alignItems: 'center', paddingVertical: 6 }}>
            <Icon name={p.icon} size={18} color={Colors.chalk} />
            <T v="bodyStrong" style={{ flex: 1 }}>
              {p.name}
            </T>
          </View>
        ))}
      </View>

      <Section num="06" title="Chapter Excellence" />
      <View style={{ gap: Space.md }}>
        {CepLevels.map((c) => (
          <Card key={c.level} pad={Space.md}>
            <T v="label" color={Colors.goldText}>
              Level {c.level}
            </T>
            <T v="h3">{c.name}</T>
            <T v="small">{c.reward}</T>
          </Card>
        ))}
      </View>

      <Section num="07" title="Official links" />
      <View style={{ gap: Space.sm }}>
        {(
          [
            ['SkillsUSA national', Links.national],
            ['Pathful (Technical Standards)', Links.pathful],
            ['Membership registration', Links.register],
            ['Scholarships', Links.scholarships],
            ['Contest updates', Links.updates],
            ['NLSC', Links.nlsc],
            [CATA.stateAssociation, CATA.stateUrl],
          ] as const
        ).map(([l, u]) => (
          <Button key={l} label={l} variant="ghost" icon="open-outline" small onPress={() => WebBrowser.openBrowserAsync(u)} />
        ))}
      </View>
    </Screen>
  );
}
