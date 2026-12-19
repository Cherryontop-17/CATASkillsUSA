import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/kit';
import { Glow } from '@/components/site/art';
import { Button, Icon, T } from '@/components/ui';
import { Theme } from '@/data/skillsusa';
import { useLayout } from '@/lib/layout';
import { Colors, Palette, Radius, Space } from '@/theme/tokens';

const FEATURES = [
  { icon: 'qr-code', title: 'One-tap check-in', body: 'Scan the code at the Friday meeting in the library. Your attendance is logged instantly.', color: Palette.skillsRed },
  { icon: 'podium', title: 'Level UP leaderboard', body: 'Earn points for meetings, service and prep. Rise from Apprentice to Legend.', color: Palette.skillsGold },
  { icon: 'trophy', title: 'Your contest, planned', body: 'Pick your SkillsUSA Championships contest and work through its prep checklist.', color: Palette.skillsBlue },
  { icon: 'checkmark-done', title: 'Progress checks', body: 'See your next bi-weekly progress check and what your Competition Sergeant will look at.', color: Palette.skillsRed },
  { icon: 'megaphone', title: 'Chapter updates', body: 'Announcements from your officers, RSVPs and reminders before every deadline.', color: Palette.skillsGold },
  { icon: 'construct', title: 'Officer tools', body: 'Officers host check-in, post updates, add events and run the Program of Work.', color: Palette.skillsBlue },
];

/** What signed-out visitors see on the Member Hub tab. */
export function HubGate() {
  const { wide, cols } = useLayout();
  return (
    <Screen tabbed>
      <View style={[styles.hero, wide && { padding: Space.xxxl }]}>
        <LinearGradient colors={['#0B3E78', Palette.skillsBlue, '#022A52']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        <Glow color={Palette.skillsRed} size={420} opacity={0.45} style={{ right: -160, top: -180 }} />
        <T v="label" color={Palette.torch}>Member Hub · {Theme.name}</T>
        <T v="display" style={{ marginTop: 10, fontFamily: 'BarlowCondensed_800ExtraBold', textTransform: 'uppercase', color: '#fff', fontSize: wide ? 64 : 46, lineHeight: wide ? 62 : 46, letterSpacing: -0.5 }}>
          Your season,{'\n'}
          <T v="display" style={{ fontFamily: 'BarlowCondensed_800ExtraBold', fontSize: wide ? 64 : 46, color: Palette.torch }}>
            in one place.
          </T>
        </T>
        <T v="body" color="#D3DEEE" style={{ marginTop: Space.md, fontSize: 17, lineHeight: 26, maxWidth: 520 }}>
          Members sign in to check in at meetings, track Level UP points, prep for contests and keep up with everything the chapter is doing.
        </T>
        <View style={{ flexDirection: wide ? 'row' : 'column', gap: Space.md, marginTop: Space.xl }}>
          <Button label="Create member profile" icon="arrow-forward" onPress={() => router.push('/onboarding')} />
          <Button label="I already have one" variant="gold" onPress={() => router.push('/onboarding?mode=signin')} />
        </View>
      </View>

      <T v="label" style={{ marginTop: Space.xxxl }}>
        What’s inside
      </T>
      <T v="h1" style={{ marginTop: 6, marginBottom: Space.xl }}>
        Built for members who show up.
      </T>
      <View style={styles.grid}>
        {FEATURES.map((f) => (
          <View key={f.title} style={[styles.feature, { flexBasis: cols >= 2 ? '47%' : '100%' }]}>
            <View style={[styles.featureIcon, { backgroundColor: f.color }]}>
              <Icon name={f.icon} size={22} color={f.color === Palette.skillsGold ? Palette.ink : '#fff'} />
            </View>
            <T v="h3" style={{ marginTop: Space.md }}>
              {f.title}
            </T>
            <T v="small" style={{ marginTop: 4, fontSize: 14.5, lineHeight: 21 }}>
              {f.body}
            </T>
          </View>
        ))}
      </View>

      <T v="small" style={{ textAlign: 'center', marginTop: Space.xxl, color: Colors.textFaint, fontSize: 12 }}>
        Profiles are stored on this device. No email or password required.
      </T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: Radius.xl, padding: Space.xl, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Space.md },
  feature: {
    flexGrow: 1,
    padding: Space.xl,
    borderRadius: Radius.lg,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: Colors.borderSoft,
  },
  featureIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
