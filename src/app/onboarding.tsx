import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Field } from '@/components/field';
import { LogoMark } from '@/components/site/logo';
import { BlueprintGrid, Button, Card, Chip, Icon, T } from '@/components/ui';
import { Academies, CATA, Grades, type AcademyId } from '@/data/cata';
import { haptic } from '@/lib/device';
import { useApp, type Role } from '@/store/useApp';
import { Colors, Space } from '@/theme/tokens';

const STEPS = 4;

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const complete = useApp((s) => s.completeOnboarding);
  const close = () => {
    haptic.tap();
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [grade, setGrade] = useState<string>('10');
  const [academy, setAcademy] = useState<AcademyId | null>(null);
  const [role, setRole] = useState<Role>('member');
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [codeErr, setCodeErr] = useState(false);

  const canNext = [true, name.trim().length >= 2, !!academy, role === 'member' || code.length > 0][step];

  const next = () => {
    if (step < STEPS - 1) {
      haptic.tap();
      setStep(step + 1);
      return;
    }
    if (role !== 'member' && code.trim().toUpperCase() !== CATA.officerCode) {
      haptic.error();
      setCodeErr(true);
      return;
    }
    haptic.success();
    complete({ name: name.trim(), grade, academy: academy ?? 'other', role, officerTitle: role === 'officer' ? title.trim() || 'Officer' : undefined });
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      <LinearGradient colors={[Colors.surface, Colors.bg, Colors.bgDeep]} locations={[0, 0.5, 1]} style={StyleSheet.absoluteFill} />
      <BlueprintGrid size={26} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ paddingTop: insets.top + Space.lg, paddingBottom: insets.bottom + Space.xl, paddingHorizontal: Space.xl, flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center' }}
          keyboardShouldPersistTaps="handled">
          {/* progress + close */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.lg, marginBottom: Space.xxl }}>
            <View style={{ flex: 1, flexDirection: 'row', gap: 6 }}>
              {Array.from({ length: STEPS }).map((_, i) => (
                <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= step ? Colors.primary : 'rgba(0,60,113,0.12)' }} />
              ))}
            </View>
            <Pressable accessibilityLabel="Close" hitSlop={10} onPress={close} style={styles.close}>
              <Icon name="close" size={20} />
            </Pressable>
          </View>

          {step === 0 && <Welcome signin={mode === 'signin'} />}

          {step === 1 && (
            <View style={{ gap: Space.xl }}>
              <StepHead n="01" title="Create your profile" sub="Your name appears on meeting check-in rosters and the chapter leaderboard." />
              <Field label="Full name" value={name} onChangeText={setName} placeholder="First Last" autoFocus autoCapitalize="words" returnKeyType="next" />
              <View style={{ gap: 8 }}>
                <T v="label">Grade</T>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {Grades.map((g) => (
                    <Chip key={g} label={`${g}th`} active={grade === g} onPress={() => setGrade(g)} color={Colors.goldText} />
                  ))}
                </View>
              </View>
            </View>
          )}

          {step === 2 && (
            <View style={{ gap: Space.lg }}>
              <StepHead n="02" title="Your CATA academy" sub="We’ll recommend SkillsUSA contests that match your program." />
              <View style={{ gap: 10 }}>
                {Academies.map((a) => {
                  const on = academy === a.id;
                  return (
                    <Pressable
                      key={a.id}
                      onPress={() => {
                        haptic.tap();
                        setAcademy(a.id);
                      }}
                      style={[styles.option, on && { borderColor: Colors.goldText, backgroundColor: 'rgba(242,182,54,0.12)' }]}>
                      <Icon name={a.icon} size={22} color={on ? Colors.goldText : Colors.chalk} />
                      <T v="bodyStrong" style={{ flex: 1 }}>
                        {a.name}
                      </T>
                      {on && <Icon name="checkmark-circle" color={Colors.goldText} />}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          {step === 3 && (
            <View style={{ gap: Space.lg }}>
              <StepHead n="03" title="Your role" sub="Officers and advisors unlock tools to post updates, create events and run meeting check-in." />
              {(
                [
                  ['member', 'Member', 'Compete, check in, earn Level UP points', 'person'],
                  ['officer', 'Chapter Officer', 'Run meetings, post announcements, host check-in', 'star'],
                  ['advisor', 'Advisor', 'Full chapter management', 'school'],
                ] as const
              ).map(([id, label, sub, icon]) => {
                const on = role === id;
                return (
                  <Pressable
                    key={id}
                    onPress={() => {
                      haptic.tap();
                      setRole(id);
                      setCodeErr(false);
                    }}
                    style={[styles.option, on && { borderColor: Colors.primary, backgroundColor: 'rgba(218,41,28,0.14)' }]}>
                    <Icon name={icon} size={22} color={on ? Colors.primaryText : Colors.chalk} />
                    <View style={{ flex: 1 }}>
                      <T v="bodyStrong">{label}</T>
                      <T v="small">{sub}</T>
                    </View>
                    {on && <Icon name="radio-button-on" color={Colors.primaryText} />}
                  </Pressable>
                );
              })}
              {role !== 'member' && (
                <Card tag="ACCESS">
                  <View style={{ gap: Space.md }}>
                    {role === 'officer' && <Field label="Office held" value={title} onChangeText={setTitle} placeholder="e.g. President, Reporter" />}
                    <Field
                      label="Officer access code"
                      value={code}
                      onChangeText={(t) => {
                        setCode(t);
                        setCodeErr(false);
                      }}
                      autoCapitalize="characters"
                      placeholder="From your chapter advisor"
                      secureTextEntry
                    />
                    {codeErr && (
                      <T v="small" color={Colors.danger}>
                        That code doesn’t match. Ask the CATA SkillsUSA advisor.
                      </T>
                    )}
                  </View>
                </Card>
              )}
            </View>
          )}

          <View style={{ flex: 1, minHeight: Space.xl }} />
          <View style={{ flexDirection: 'row', gap: Space.md, marginTop: Space.xl }}>
            {step > 0 && <Button label="Back" variant="ghost" onPress={() => setStep(step - 1)} />}
            <Button
              label={step === 0 ? 'Get started' : step === STEPS - 1 ? 'Finish' : 'Continue'}
              icon={step === STEPS - 1 ? 'checkmark' : 'arrow-forward'}
              onPress={next}
              disabled={!canNext}
              style={{ flex: 1 }}
            />
          </View>
          <T v="small" style={{ textAlign: 'center', marginTop: Space.lg, color: Colors.textFaint, fontSize: 11 }}>
            Unofficial chapter app for {CATA.school}. Not affiliated with or endorsed by SkillsUSA Inc.
          </T>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function StepHead({ n, title, sub }: { n: string; title: string; sub: string }) {
  return (
    <View style={{ gap: 6 }}>
      <T v="label" color={Colors.goldText}>
        Step {Number(n)} of 3
      </T>
      <T v="h1">{title}</T>
      <T v="body" color={Colors.textDim}>
        {sub}
      </T>
    </View>
  );
}

function Welcome({ signin }: { signin?: boolean }) {
  return (
    <View style={{ gap: Space.xl }}>
      <LogoMark size={64} />
      <View style={{ gap: 10 }}>
        <T v="label">{signin ? 'Member sign in' : `Join ${CATA.chapterName}`}</T>
        <T v="display" style={{ fontSize: 40, lineHeight: 44 }}>
          {signin ? 'Welcome back.' : 'Your Member Hub starts here.'}
        </T>
        <T v="body" color={Colors.textDim} style={{ fontSize: 17, lineHeight: 26 }}>
          {signin
            ? 'Set up your member profile on this device to unlock check-in, contest prep and the chapter leaderboard.'
            : 'Create a free member profile to unlock the tools members use all year. It takes about a minute.'}
        </T>
      </View>
      <View style={{ gap: 14 }}>
        {[
          ['qr-code-outline', 'Meeting check-in', 'Scan in at chapter meetings and events'],
          ['trophy-outline', 'Contest prep', 'Checklists for 100+ SkillsUSA Championships contests'],
          ['school-outline', 'Practice & study', 'Professional Development Test practice and creed drills'],
          ['podium-outline', 'Level UP leaderboard', 'Earn points for showing up and getting involved'],
        ].map(([icon, label, sub]) => (
          <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={styles.bullet}>
              <Icon name={icon} size={18} color={Colors.goldText} />
            </View>
            <View style={{ flex: 1 }}>
              <T v="bodyStrong">{label}</T>
              <T v="small">{sub}</T>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: Space.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    backgroundColor: 'rgba(0,60,113,0.035)',
  },
  bullet: { width: 42, height: 42, borderRadius: 12, backgroundColor: 'rgba(240,184,45,0.12)', alignItems: 'center', justifyContent: 'center' },
  close: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,60,113,0.08)', alignItems: 'center', justifyContent: 'center' },
});
