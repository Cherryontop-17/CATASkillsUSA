import { CameraView, useCameraPermissions } from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Field } from '@/components/field';
import { BlueprintGrid, Button, Chip, HazardStripe, Icon, T } from '@/components/ui';
import { validate } from '@/lib/checkin';
import { isCheckinOpen, sortByStart } from '@/lib/dates';
import { haptic } from '@/lib/device';
import { useApp } from '@/store/useApp';
import { Colors, Palette, Space } from '@/theme/tokens';

export default function CheckIn() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ eventId?: string }>();
  const [perm, requestPerm] = useCameraPermissions();
  const events = useApp((s) => s.events);
  const checkIn = useApp((s) => s.checkIn);
  const checkins = useApp((s) => s.checkins);
  const [mode, setMode] = useState<'scan' | 'code'>('scan');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState<{ title: string; pts: number; dup: boolean } | null>(null);
  const lock = useRef(false);

  const candidates = useMemo(
    () => events.filter((e) => (e.kind === 'chapter' || e.kind === 'competition' || e.kind === 'service') && isCheckinOpen(e)).sort(sortByStart),
    [events],
  );
  const [picked, setPicked] = useState<string | undefined>(params.eventId ?? candidates[0]?.id);

  const handle = (raw: string) => {
    if (lock.current) return;
    lock.current = true;
    const res = validate(raw, picked);
    if (!res.ok) {
      haptic.error();
      setError(res.reason);
      setTimeout(() => (lock.current = false), 1500);
      return;
    }
    const ev = events.find((e) => e.id === res.eventId);
    if (!ev) {
      haptic.error();
      setError('That meeting isn’t on your calendar yet — pull to refresh the Events tab or ask an officer.');
      setTimeout(() => (lock.current = false), 1500);
      return;
    }
    const fresh = checkIn(ev.id);
    haptic.success();
    setDone({ title: ev.title, pts: ev.points ?? 25, dup: !fresh });
  };

  if (done) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + Space.xxl, paddingBottom: insets.bottom + Space.xl }]}>
        <BlueprintGrid />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: Space.lg, paddingHorizontal: Space.xl }}>
          <Animated.View entering={ZoomIn.springify().damping(9)} style={styles.stamp}>
            <T v="label" color={Colors.goldText}>
              CATA SKILLSUSA
            </T>
            <T v="display" style={{ fontSize: 44, lineHeight: 44, color: done.dup ? Colors.textDim : Colors.success }}>
              {done.dup ? 'Already\nin' : 'Checked\nin'}
            </T>
            {!done.dup && (
              <T v="stat" color={Colors.goldText}>
                +{done.pts}
              </T>
            )}
          </Animated.View>
          <T v="h2" style={{ textAlign: 'center' }}>
            {done.title}
          </T>
          <T v="small" style={{ textAlign: 'center' }}>
            {done.dup ? 'You were already checked in — points only count once.' : 'Attendance recorded. Points added to your Level UP total.'}
          </T>
        </View>
        <View style={{ paddingHorizontal: Space.xl }}>
          <Button label="Done" icon="checkmark" onPress={() => router.back()} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {mode === 'scan' && perm?.granted ? (
        <CameraView style={StyleSheet.absoluteFill} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={(r) => handle(r.data)} />
      ) : (
        <BlueprintGrid />
      )}

      <View style={[styles.overlay, { paddingTop: insets.top + Space.md, paddingBottom: insets.bottom + Space.lg }]}>
        <View style={styles.topRow}>
          <Pressable onPress={() => router.back()} hitSlop={12} style={styles.close}>
            <Icon name="close" size={22} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <T v="label">Meeting check-in</T>
            <T v="h2">{mode === 'scan' ? 'Scan the officer’s code' : 'Enter the code'}</T>
          </View>
        </View>

        {mode === 'scan' ? (
          perm?.granted ? (
            <View style={styles.finderWrap}>
              <View style={styles.finder}>
                {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
                  <View key={c} style={[styles.corner, styles[c]]} />
                ))}
              </View>
              <T v="mono" style={{ marginTop: Space.lg, color: Colors.text }}>
                Align the QR inside the frame
              </T>
            </View>
          ) : (
            <View style={{ flex: 1, justifyContent: 'center', gap: Space.lg, paddingHorizontal: Space.xl }}>
              <Icon name="camera" size={48} color={Colors.goldText} style={{ alignSelf: 'center' }} />
              <T v="body" style={{ textAlign: 'center' }} color={Colors.textDim}>
                Camera access lets you check in by scanning the code on an officer’s phone.
              </T>
              <Button label="Allow camera" icon="camera" onPress={requestPerm} />
            </View>
          )
        ) : (
          <View style={{ flex: 1, justifyContent: 'center', gap: Space.lg, paddingHorizontal: Space.lg }}>
            <T v="label">Which meeting?</T>
            {candidates.length === 0 ? (
              <T v="small">No meetings are open for check-in right now. Check-in opens 30 minutes before start.</T>
            ) : (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {candidates.map((e) => (
                  <Chip key={e.id} label={`${e.title}${checkins[e.id] ? ' ✓' : ''}`} active={picked === e.id} onPress={() => setPicked(e.id)} color={Colors.goldText} />
                ))}
              </View>
            )}
            <Field
              label="6-character code"
              value={code}
              onChangeText={(t) => {
                setCode(t.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6));
                setError('');
              }}
              autoCapitalize="characters"
              placeholder="ABC123"
              style={{ fontSize: 28, letterSpacing: 8, textAlign: 'center' }}
            />
            <Button
              label="Check in"
              icon="log-in"
              disabled={code.length !== 6 || !picked}
              onPress={() => {
                lock.current = false;
                handle(code);
              }}
            />
          </View>
        )}

        {error ? (
          <View style={styles.error}>
            <Icon name="warning" size={18} color={Palette.ink} />
            <T v="bodyStrong" color={Palette.ink} style={{ flex: 1 }}>
              {error}
            </T>
          </View>
        ) : null}

        <HazardStripe height={6} style={{ marginBottom: Space.md, marginHorizontal: Space.lg }} />
        <View style={{ flexDirection: 'row', gap: Space.md, paddingHorizontal: Space.lg }}>
          <Button label="Scan QR" icon="scan" variant={mode === 'scan' ? 'primary' : 'dark'} style={{ flex: 1 }} onPress={() => setMode('scan')} small />
          <Button label="Type code" icon="keypad" variant={mode === 'code' ? 'primary' : 'dark'} style={{ flex: 1 }} onPress={() => setMode('code')} small />
        </View>
      </View>
    </View>
  );
}

const C = 34;
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bgDeep },
  overlay: { flex: 1 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: Space.md, paddingHorizontal: Space.lg },
  close: { width: 42, height: 42, borderRadius: 4, backgroundColor: 'rgba(0,60,113,0.05)', alignItems: 'center', justifyContent: 'center' },
  finderWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  finder: { width: 250, height: 250 },
  corner: { position: 'absolute', width: C, height: C, borderColor: Palette.torch },
  tl: { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4 },
  tr: { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4 },
  bl: { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4 },
  br: { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4 },
  error: { flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: Palette.torch, marginHorizontal: Space.lg, marginBottom: Space.md, padding: Space.md, borderRadius: 4 },
  stamp: {
    alignItems: 'center',
    padding: Space.xl,
    borderWidth: 3,
    borderColor: Colors.goldText,
    borderStyle: 'dashed',
    borderRadius: 8,
    transform: [{ rotate: '-4deg' }],
    gap: 4,
  },
});
