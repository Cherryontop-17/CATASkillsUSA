import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BlueprintGrid, Chip, Empty, HazardStripe, Icon, ProgressBar, T } from '@/components/ui';
import { codeFor, payloadFor, WINDOW_MS, windowAt } from '@/lib/checkin';
import { fmtEventWhen, isPast, sortByStart } from '@/lib/dates';
import { useApp } from '@/store/useApp';
import { Colors, Palette, Space } from '@/theme/tokens';

export default function Host() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ eventId?: string }>();
  const events = useApp((s) => s.events);
  const hostable = useMemo(
    () => events.filter((e) => (e.kind === 'chapter' || e.kind === 'competition' || e.kind === 'service') && !isPast(e)).sort(sortByStart).slice(0, 8),
    [events],
  );
  const [eventId, setEventId] = useState(params.eventId ?? hostable[0]?.id);
  const ev = events.find((e) => e.id === eventId);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);

  const win = windowAt(now);
  const remaining = 1 - (now % WINDOW_MS) / WINDOW_MS;

  return (
    <View style={[styles.root, { paddingTop: insets.top + Space.md, paddingBottom: insets.bottom + Space.lg }]}>
      <BlueprintGrid />
      <View style={styles.top}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.close}>
          <Icon name="close" size={22} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <T v="label" color={Colors.primaryText}>
            ● Hosting check-in
          </T>
          <T v="h2" numberOfLines={1}>
            {ev?.title ?? 'Pick an event'}
          </T>
        </View>
      </View>

      {!ev ? (
        <Empty icon="calendar" title="No upcoming chapter events" body="Create one from the Events tab first." />
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: Space.lg }}>
          <View style={styles.qrFrame}>
            <QRCode value={payloadFor(ev.id, win)} size={240} color={Palette.ink} backgroundColor={Palette.paper} />
          </View>
          <View style={{ alignItems: 'center', gap: 4 }}>
            <T v="label">Or type code</T>
            <T v="display" style={{ letterSpacing: 10, fontSize: 48, color: Colors.goldText }}>
              {codeFor(ev.id, win)}
            </T>
          </View>
          <View style={{ width: 240, gap: 6 }}>
            <ProgressBar value={remaining} color={remaining < 0.2 ? Colors.primaryText : Colors.goldText} />
            <T v="mono" style={{ textAlign: 'center' }}>
              New code in {Math.ceil(remaining * (WINDOW_MS / 1000))}s · screenshots expire
            </T>
          </View>
          <T v="small">{fmtEventWhen(ev)}</T>
        </View>
      )}

      <HazardStripe height={6} color={Palette.skillsRed} style={{ marginHorizontal: Space.lg, marginBottom: Space.md }} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: Space.lg }}>
        {hostable.map((e) => (
          <Chip key={e.id} label={e.title} active={e.id === eventId} onPress={() => setEventId(e.id)} color={Colors.goldText} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bgDeep },
  top: { flexDirection: 'row', alignItems: 'center', gap: Space.md, paddingHorizontal: Space.lg },
  close: { width: 42, height: 42, borderRadius: 4, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  qrFrame: { padding: 16, backgroundColor: Palette.paper, borderRadius: 6, borderWidth: 4, borderColor: Palette.torch },
});
