import { Pressable, StyleSheet } from 'react-native';

import { Icon } from '@/components/ui';
import { canToggleTheme, isDark, setMode, Site } from '@/theme/tokens';

/** Sun / moon switch. Web only — native apps follow the phone's appearance setting. */
export function ThemeToggle({ size = 40 }: { size?: number }) {
  if (!canToggleTheme) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onPress={() => setMode(isDark ? 'light' : 'dark')}
      style={({ hovered }: { hovered?: boolean }) => [styles.btn, { width: size, height: size, borderRadius: size / 2 }, hovered && { backgroundColor: Site.rowHover }]}>
      <Icon name={isDark ? 'sunny' : 'moon'} size={size * 0.45} color={isDark ? '#F0B82D' : Site.accent} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Site.line, backgroundColor: Site.card },
});
