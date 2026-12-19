import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Field } from '@/components/field';
import { Screen } from '@/components/kit';
import { Button, Chip, T } from '@/components/ui';
import { KindMeta, type EventKind } from '@/data/calendar';
import { haptic } from '@/lib/device';
import { useApp } from '@/store/useApp';
import { Colors, Space } from '@/theme/tokens';

const pad = (n: number) => n.toString().padStart(2, '0');

export default function NewEvent() {
  const addEvent = useApp((s) => s.addEvent);
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<EventKind>('chapter');
  const [date, setDate] = useState(() => {
    const t = new Date(Date.now() + 86_400_000);
    return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
  });
  const [time, setTime] = useState('15:15');
  const [mins, setMins] = useState('45');
  const [location, setLocation] = useState('');
  const [desc, setDesc] = useState('');
  const [points, setPoints] = useState('25');
  const [err, setErr] = useState('');

  const save = () => {
    const start = new Date(`${date}T${time}:00`);
    if (!title.trim()) return setErr('Give the event a title.');
    if (isNaN(start.getTime())) return setErr('Date must be YYYY-MM-DD and time HH:MM (24h).');
    const end = new Date(start.getTime() + (parseInt(mins, 10) || 60) * 60_000);
    addEvent({
      title: title.trim(),
      kind,
      start: start.toISOString(),
      end: end.toISOString(),
      location: location.trim() || undefined,
      desc: desc.trim() || undefined,
      points: parseInt(points, 10) || undefined,
    });
    haptic.success();
    router.back();
  };

  return (
    <Screen back eyebrow="Officer tools" title="New event">
      <View style={{ gap: Space.lg }}>
        <Field label="Title" value={title} onChangeText={setTitle} placeholder="Chapter Meeting" />
        <View style={{ gap: 8 }}>
          <T v="label">Type</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {(Object.keys(KindMeta) as EventKind[]).map((k) => (
              <Chip key={k} label={KindMeta[k].label} icon={KindMeta[k].icon} active={kind === k} color={KindMeta[k].color} onPress={() => setKind(k)} />
            ))}
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: Space.md }}>
          <View style={{ flex: 1.3 }}>
            <Field label="Date" value={date} onChangeText={setDate} placeholder="2027-01-14" autoCapitalize="none" />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Start (24h)" value={time} onChangeText={setTime} placeholder="15:15" />
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: Space.md }}>
          <View style={{ flex: 1 }}>
            <Field label="Length (min)" value={mins} onChangeText={setMins} keyboardType="number-pad" />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Check-in points" value={points} onChangeText={setPoints} keyboardType="number-pad" />
          </View>
        </View>
        <Field label="Location" value={location} onChangeText={setLocation} placeholder="CATA — Room 204" />
        <Field label="Details" value={desc} onChangeText={setDesc} placeholder="Agenda, what to bring, attire…" multiline />
        {err ? <T color={Colors.danger}>{err}</T> : null}
        <Button label="Publish event" icon="checkmark" onPress={save} />
      </View>
    </Screen>
  );
}
