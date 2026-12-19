import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { T } from '@/components/ui';
import { CATA } from '@/data/cata';
import { Colors, Fonts, Palette } from '@/theme/tokens';

/**
 * Chapter mark — a placeholder shield in the SkillsUSA colors.
 * Swap for the official chapter / SkillsUSA artwork once it's supplied.
 */
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Defs>
        <LinearGradient id="lmShield" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#0A4C8F" />
          <Stop offset="1" stopColor={Palette.skillsBlue} />
        </LinearGradient>
        <LinearGradient id="lmGold" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#F7CF5A" />
          <Stop offset="1" stopColor={Palette.skillsGold} />
        </LinearGradient>
      </Defs>
      <Path d="M24 2 L43 8 V22 C43 34 35 42 24 46 C13 42 5 34 5 22 V8 Z" fill="url(#lmShield)" stroke="url(#lmGold)" strokeWidth={2} />
      <Path d="M5 22 C5 34 13 42 24 46 C35 42 43 34 43 22 Z" fill={Palette.skillsRed} />
      <Path d="M24 9 L26.6 15.6 L33.5 15.9 L28.1 20.2 L30 27 L24 23.1 L18 27 L19.9 20.2 L14.5 15.9 L21.4 15.6 Z" fill="url(#lmGold)" />
      <Path d="M12 31 H36" stroke={Palette.white} strokeWidth={2} strokeLinecap="round" opacity={0.9} />
      <Path d="M15 36 H33" stroke={Palette.white} strokeWidth={2} strokeLinecap="round" opacity={0.6} />
    </Svg>
  );
}

export function Logo({ size = 36, sub = true }: { size?: number; sub?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <LogoMark size={size} />
      <View>
        <T style={{ fontFamily: Fonts.display, fontSize: size * 0.5, lineHeight: size * 0.56, letterSpacing: -0.3 }}>
          {CATA.short} <T style={{ fontFamily: Fonts.display, fontSize: size * 0.5, color: Colors.primaryText }}>SkillsUSA</T>
        </T>
        {sub && (
          <T style={{ fontFamily: Fonts.bodySemi, fontSize: size * 0.3, color: Colors.textFaint, letterSpacing: 0.6 }}>
            {CATA.mascot} Chapter · {CATA.city}
          </T>
        )}
      </View>
    </View>
  );
}
