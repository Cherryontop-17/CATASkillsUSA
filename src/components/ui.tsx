import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { haptic } from '@/lib/device';
import { Colors, Fonts, Palette, Radius, Shadow, Space } from '@/theme/tokens';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export function Icon({ name, size = 20, color = Colors.text, style }: { name: IconName | string; size?: number; color?: string; style?: StyleProp<TextStyle> }) {
  return <Ionicons name={name as IconName} size={size} color={color} style={style} />;
}

// ---------------------------------------------------------------- Typography
type Variant = 'display' | 'h1' | 'h2' | 'h3' | 'body' | 'bodyStrong' | 'small' | 'label' | 'mono' | 'stat';

const variantStyle: Record<Variant, TextStyle> = {
  display: { fontFamily: Fonts.display, fontSize: 44, lineHeight: 46, letterSpacing: -1.2 },
  h1: { fontFamily: Fonts.display, fontSize: 32, lineHeight: 36, letterSpacing: -0.8 },
  h2: { fontFamily: Fonts.displayBold, fontSize: 22, lineHeight: 27, letterSpacing: -0.3 },
  h3: { fontFamily: Fonts.displayBold, fontSize: 18, lineHeight: 23, letterSpacing: -0.1 },
  body: { fontFamily: Fonts.body, fontSize: 15.5, lineHeight: 23 },
  bodyStrong: { fontFamily: Fonts.bodySemi, fontSize: 15.5, lineHeight: 22 },
  small: { fontFamily: Fonts.body, fontSize: 13.5, lineHeight: 19, color: Colors.textDim },
  label: { fontFamily: Fonts.bodyBold, fontSize: 11.5, letterSpacing: 1.4, textTransform: 'uppercase', color: Colors.goldText },
  mono: { fontFamily: Fonts.bodyMedium, fontSize: 13, letterSpacing: 0.2, color: Colors.textDim },
  stat: { fontFamily: Fonts.display, fontSize: 40, lineHeight: 42, letterSpacing: -1 },
};

export function T({ v = 'body', color, style, ...rest }: TextProps & { v?: Variant; color?: string }) {
  return <Text {...rest} style={[{ color: Colors.text }, variantStyle[v], color ? { color } : null, style]} />;
}

// ---------------------------------------------------------------- Backdrop glow (replaces the old grid)
/** Soft brand-color glows behind a screen. `opacity`/`size` kept for API compatibility. */
export function BlueprintGrid({ opacity = 1 }: { opacity?: number; size?: number }) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity, overflow: 'hidden' }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id="glowBlue" cx="15%" cy="0%" r="70%">
            <Stop offset="0" stopColor="#1D63B0" stopOpacity={0.14} />
            <Stop offset="1" stopColor="#1D63B0" stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="glowRed" cx="100%" cy="10%" r="45%">
            <Stop offset="0" stopColor={Palette.skillsRed} stopOpacity={0.08} />
            <Stop offset="1" stopColor={Palette.skillsRed} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#glowBlue)" />
        <Rect width="100%" height="100%" fill="url(#glowRed)" />
      </Svg>
    </View>
  );
}

// ---------------------------------------------------------------- Accent bar (replaces the old hazard stripe)
export function HazardStripe({ height = 4, color = Colors.goldText, style }: { height?: number; color?: string; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ height: Math.min(height, 4), width: 48, borderRadius: 4, backgroundColor: color }, style]} />;
}

// ---------------------------------------------------------------- Card
export function Card({
  children,
  style,
  onPress,
  tag,
  accent,
  pad = Space.lg,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  tag?: string;
  accent?: string;
  ticks?: boolean;
  pad?: number;
}) {
  const body = (
    <View style={[styles.card, { padding: pad }, style]}>
      {accent && <View pointerEvents="none" style={[styles.cardAccent, { backgroundColor: accent }]} />}
      {tag && (
        <T v="label" style={{ fontSize: 10.5, marginBottom: Space.sm }}>
          {tag}
        </T>
      )}
      {children}
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
        hovered && { transform: [{ translateY: -2 }] },
        pressed && { transform: [{ scale: 0.985 }], opacity: 0.92 },
      ]}>
      {body}
    </Pressable>
  );
}

// ---------------------------------------------------------------- Section header
export function Section({ title, action, onAction }: { num?: string; title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.section}>
      <T v="h2" style={{ flex: 1 }}>
        {title}
      </T>
      {action && (
        <Pressable onPress={onAction} hitSlop={10} style={styles.sectionAction}>
          <T style={{ fontFamily: Fonts.bodySemi, fontSize: 14, color: Colors.goldText }}>{action}</T>
          <Icon name="arrow-forward" size={14} color={Colors.goldText} />
        </Pressable>
      )}
    </View>
  );
}

// ---------------------------------------------------------------- Buttons
export function Button({
  label,
  onPress,
  icon,
  variant = 'primary',
  style,
  disabled,
  small,
}: {
  label: string;
  onPress?: () => void;
  icon?: IconName | string;
  variant?: 'primary' | 'gold' | 'ghost' | 'dark';
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  small?: boolean;
}) {
  const bg = { primary: Colors.primary, gold: Palette.torch, ghost: Colors.surface, dark: Colors.blue }[variant];
  const fg = variant === 'gold' ? Palette.ink : variant === 'ghost' ? Colors.text : Colors.onColor;
  return (
    <Pressable
      disabled={disabled}
      onPress={() => {
        haptic.tap();
        onPress?.();
      }}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
        styles.btn,
        small && styles.btnSmall,
        { backgroundColor: bg, opacity: disabled ? 0.4 : 1 },
        variant === 'ghost' && { borderWidth: 1, borderColor: Colors.border },
        variant === 'primary' && styles.btnGlow,
        hovered && { opacity: 0.9 },
        pressed && { transform: [{ scale: 0.98 }], opacity: 0.85 },
        style,
      ]}>
      {icon && !String(icon).startsWith('arrow-forward') && <Icon name={icon} size={small ? 15 : 18} color={fg} />}
      <Text style={[styles.btnText, small && { fontSize: 14.5 }, { color: fg }]}>{label}</Text>
      {icon && String(icon).startsWith('arrow-forward') && <Icon name={icon} size={small ? 15 : 18} color={fg} />}
    </Pressable>
  );
}

// ---------------------------------------------------------------- Chips
export function Chip({ label, active, onPress, color = Colors.chalk, icon }: { label: string; active?: boolean; onPress?: () => void; color?: string; icon?: string }) {
  return (
    <Pressable
      onPress={() => {
        haptic.tap();
        onPress?.();
      }}
      style={[styles.chip, active ? { backgroundColor: color, borderColor: color } : { borderColor: Colors.border, backgroundColor: Colors.surface }]}>
      {icon && <Icon name={icon} size={13} color={active ? onFill(color) : color} />}
      <Text style={[styles.chipText, { color: active ? onFill(color) : Colors.textDim }]}>{label}</Text>
    </Pressable>
  );
}

export function Pill({ label, color = Colors.chalk, solid }: { label: string; color?: string; solid?: boolean }) {
  return (
    <View style={[styles.pill, solid ? { backgroundColor: color } : { borderColor: color, borderWidth: 1 }]}>
      <Text style={[styles.pillText, { color: solid ? onFill(color) : color }]}>{label}</Text>
    </View>
  );
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[{ height: 1, backgroundColor: Colors.borderSoft, marginVertical: Space.md }, style]} />;
}

export function ProgressBar({ value, color = Colors.goldText, height = 6 }: { value: number; color?: string; height?: number }) {
  return (
    <View style={{ height, backgroundColor: 'rgba(0,60,113,0.08)', borderRadius: height, overflow: 'hidden' }}>
      <View style={{ width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`, height, backgroundColor: color, borderRadius: height }} />
    </View>
  );
}

export function Empty({ icon, title, body }: { icon: string; title: string; body?: string }) {
  return (
    <View style={{ alignItems: 'center', padding: Space.xxl, gap: Space.sm }}>
      <Icon name={icon} size={36} color={Colors.textFaint} />
      <T v="h3" color={Colors.textDim}>
        {title}
      </T>
      {body && (
        <T v="small" style={{ textAlign: 'center' }}>
          {body}
        </T>
      )}
    </View>
  );
}

/** Text color that reads on a solid fill of `bg` (navy on gold, white on everything else). */
export function onFill(bg: string) {
  const gold = [Palette.torch, Palette.skillsGold, Palette.goldInk, Colors.goldText] as string[];
  return gold.includes(bg) ? Palette.ink : Colors.onColor;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.borderSoft,
    borderRadius: Radius.lg,
    ...Shadow,
  },
  cardAccent: { position: 'absolute', left: 0, top: 12, bottom: 12, width: 3, borderTopRightRadius: 3, borderBottomRightRadius: 3 },
  section: { flexDirection: 'row', alignItems: 'center', gap: Space.sm, marginTop: Space.xxl, marginBottom: Space.md },
  sectionAction: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Space.sm,
    paddingVertical: 14,
    paddingHorizontal: Space.xl,
    borderRadius: Radius.pill,
  },
  btnGlow: { shadowColor: Palette.skillsRed, shadowOpacity: 0.28, shadowRadius: 16, shadowOffset: { width: 0, height: 8 } },
  btnSmall: { paddingVertical: 9, paddingHorizontal: Space.lg },
  btnText: { fontFamily: Fonts.bodyBold, fontSize: 16, letterSpacing: 0.1 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  chipText: { fontFamily: Fonts.bodySemi, fontSize: 13.5 },
  pill: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: Radius.pill, alignSelf: 'flex-start' },
  pillText: { fontFamily: Fonts.bodyBold, fontSize: 10.5, letterSpacing: 0.8, textTransform: 'uppercase' },
});
