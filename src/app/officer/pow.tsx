import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Field } from '@/components/field';
import { Screen } from '@/components/kit';
import { Button, Chip, T } from '@/components/ui';
import { Framework, PowCategories, type PowCategoryId } from '@/data/skillsusa';
import { haptic } from '@/lib/device';
import { useApp } from '@/store/useApp';
import { Space } from '@/theme/tokens';

export default function NewPow() {
  const addPow = useApp((s) => s.addPow);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PowCategoryId>('community');
  const [element, setElement] = useState('Teamwork');
  const [date, setDate] = useState('');

  return (
    <Screen back eyebrow="Officer tools" title="New activity">
      <View style={{ gap: Space.lg }}>
        <Field label="Activity" value={title} onChangeText={setTitle} placeholder="e.g. Career fair with Union County employers" />
        <View style={{ gap: 8 }}>
          <T v="label">Program of Work category</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {PowCategories.map((c) => (
              <Chip key={c.id} label={c.name} icon={c.icon} active={category === c.id} onPress={() => setCategory(c.id)} />
            ))}
          </View>
        </View>
        {Framework.map((f) => (
          <View key={f.component} style={{ gap: 8 }}>
            <T v="label" color={f.color}>
              {f.component}
            </T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {f.elements.map((e) => (
                <Chip key={e} label={e} active={element === e} color={f.color} onPress={() => setElement(e)} />
              ))}
            </View>
          </View>
        ))}
        <Field label="Target date (optional)" value={date} onChangeText={setDate} placeholder="2027-03-15" autoCapitalize="none" />
        <Button
          label="Add to Program of Work"
          icon="checkmark"
          disabled={title.trim().length < 3}
          onPress={() => {
            addPow({ title: title.trim(), category, element, date: date || undefined });
            haptic.success();
            router.back();
          }}
        />
      </View>
    </Screen>
  );
}
