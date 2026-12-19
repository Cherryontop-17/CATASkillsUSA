import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Logo } from '@/components/site/logo';
import { ThemeToggle } from '@/components/site/theme-toggle';
import { haptic } from '@/lib/device';
import { TOP_NAV, useLayout } from '@/lib/layout';
import { useApp } from '@/store/useApp';
import { Colors, Fonts, isDark, MAX_WIDTH, Palette, Site } from '@/theme/tokens';

import { Icon, T } from './ui';

const META: Record<string, { label: string; icon: string; active: string }> = {
  index: { label: 'Home', icon: 'home-outline', active: 'home' },
  prep: { label: 'Compete', icon: 'trophy-outline', active: 'trophy' },
  events: { label: 'Events', icon: 'calendar-outline', active: 'calendar' },
  hub: { label: 'Member Hub', icon: 'person-circle-outline', active: 'person-circle' },
};

export function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { wide } = useLayout();
  const onboarded = useApp((s) => s.onboarded);
  const name = useApp((s) => s.profile.name);
  const routes = state.routes.filter((r) => META[r.name]);

  const go = (key: string, focused: boolean) => {
    haptic.tap();
    if (!focused) navigateToTab(key);
  };

  if (wide) {
    return (
      <View style={styles.topWrap}>
        <View style={styles.topInner}>
          <Pressable onPress={() => go(routes[0].key, state.index === 0)}>
            <Logo size={38} />
          </Pressable>
          <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
            {routes.map((route) => {
              const idx = state.routes.findIndex((r) => r.key === route.key);
              const focused = state.index === idx;
              return (
                <Pressable
                  key={route.key}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: focused }}
                  onPress={() => go(route.key, focused)}
                  style={({ hovered }: { hovered?: boolean }) => [styles.topLink, (focused || hovered) && { backgroundColor: Site.rowHover }]}>
                  <T style={[styles.topLinkText, { color: focused ? Site.accent : Colors.text }]}>{META[route.name].label}</T>
                </Pressable>
              );
            })}
          </View>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <ThemeToggle />
            {onboarded ? (
              <Pressable onPress={() => router.push('/profile')} style={styles.me}>
                <View style={styles.meDot}>
                  <T style={{ fontFamily: Fonts.bodyBold, fontSize: 13, color: '#fff' }}>{initials(name)}</T>
                </View>
                <T style={styles.topLinkText}>{name.split(' ')[0]}</T>
              </Pressable>
            ) : (
              <>
                <Pressable onPress={() => router.push('/onboarding?mode=signin')} style={styles.topLink}>
                  <T style={[styles.topLinkText, { color: Site.accent }]}>Sign in</T>
                </Pressable>
                <Pressable onPress={() => router.push('/onboarding')} style={({ hovered }: { hovered?: boolean }) => [styles.cta, hovered && { opacity: 0.9 }]}>
                  <T style={[styles.topLinkText, { color: '#fff' }]}>Join the chapter</T>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </View>
    );
  }

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={styles.bar}>
        {routes.map((route) => {
          const idx = state.routes.findIndex((r) => r.key === route.key);
          const focused = state.index === idx;
          const m = META[route.name];
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              onPress={() => go(route.key, focused)}
              style={styles.tab}>
              <View style={[styles.iconPill, focused && { backgroundColor: Palette.skillsRed }]}>
                <Icon name={focused ? m.active : m.icon} size={20} color={focused ? '#fff' : Colors.textDim} />
              </View>
              <T style={[styles.label, { color: focused ? Palette.skillsRed : Colors.textDim }]}>{route.name === 'hub' ? (onboarded ? 'My Hub' : 'Sign in') : m.label}</T>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function initials(name: string) {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || '•'
  );
}

const glass = Platform.OS === 'web' ? ({ backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)' } as object) : {};

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 14 },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 66,
    borderRadius: 20,
    backgroundColor: isDark ? 'rgba(12,26,47,0.92)' : 'rgba(255,255,255,0.92)',
    borderWidth: 1,
    borderColor: Site.line,
    shadowColor: isDark ? '#000' : '#0B2545',
    shadowOpacity: isDark ? 0.5 : 0.14,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 12 },
    elevation: 18,
    ...glass,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, height: '100%' },
  iconPill: { width: 48, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: Fonts.bodySemi, fontSize: 11.5 },

  topWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: TOP_NAV,
    backgroundColor: isDark ? 'rgba(6,14,28,0.86)' : 'rgba(255,255,255,0.94)',
    borderBottomWidth: 1,
    borderBottomColor: Site.line,
    ...glass,
  },
  topInner: {
    flex: 1,
    width: '100%',
    maxWidth: MAX_WIDTH + 80,
    alignSelf: 'center',
    paddingHorizontal: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topLink: { paddingVertical: 9, paddingHorizontal: 16, borderRadius: 4 },
  topLinkText: { fontFamily: Fonts.bodySemi, fontSize: 15 },
  cta: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 4, backgroundColor: Palette.skillsRed },
  me: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6, paddingLeft: 6, paddingRight: 16, borderRadius: 999, backgroundColor: Site.rowHover },
  meDot: { width: 32, height: 32, borderRadius: 16, backgroundColor: Palette.skillsRed, alignItems: 'center', justifyContent: 'center' },
});
