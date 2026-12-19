import { Appearance, Platform } from 'react-native';

/**
 * CATA SkillsUSA design system.
 *
 * Built strictly on the official SkillsUSA palette — PMS 485 red, PMS 541 blue,
 * PMS 7555 gold and white — with a deep navy ramp derived from PMS 541 so the
 * brand colors glow on screen. Clean, editorial, professional.
 */

export const Palette = {
  // Official SkillsUSA brand colors
  skillsRed: '#DA291C', // PMS 485
  skillsBlue: '#003C71', // PMS 541
  skillsGold: '#D29F13', // PMS 7555
  white: '#FFFFFF',

  // Blue ramp (derived from PMS 541) — used for dark bands, footer and text
  ink: '#04172F',
  night: '#002A52',
  deep: '#003C71',
  panel: '#0A4A86',
  panelHi: '#155AA0',
  line: 'rgba(0,60,113,0.14)',
  grid: 'rgba(0,60,113,0.045)',
  gridStrong: 'rgba(0,60,113,0.08)',

  // Screen-tuned tints of the brand colors
  torch: '#F0B82D', // bright gold — fills, and text on blue
  goldInk: '#A97A00', // gold that stays legible on white
  ember: '#FF6A5C', // light red — text on blue
  cyan: '#8CB8EB', // light blue — text on blue
  sky: '#1D63B0', // brand blue, lifted for icons/links on white
  steel: '#4A5C7A',
  paper: '#F6F8FC',
  success: '#1E9E63',
} as const;

// ---------------------------------------------------------------- Light / dark mode
// Chosen once at startup so every StyleSheet picks it up. Web: saved choice, else the
// system setting (the site toggle saves a choice and reloads). Native: follows the system.
export type Mode = 'light' | 'dark';
const THEME_KEY = 'cata-theme';
function initialMode(): Mode {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const saved = window.localStorage?.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
}
export const MODE: Mode = initialMode();
export const isDark = MODE === 'dark';
export const canToggleTheme = Platform.OS === 'web';
export function setMode(m: Mode) {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;
  window.localStorage?.setItem(THEME_KEY, m);
  window.location.reload();
}

const LightColors = {
  bg: '#F6F8FC',
  bgDeep: '#EEF3FA',
  surface: '#FFFFFF',
  surfaceHi: '#F1F5FB',
  surfaceTop: '#E5EDF7',
  border: 'rgba(0,60,113,0.16)',
  borderSoft: 'rgba(0,60,113,0.10)',
  tint: 'rgba(0,60,113,0.05)',
  text: '#0B1F3A',
  textDim: '#4A5C7A',
  textFaint: '#8494AE',
  onColor: '#FFFFFF',
  primary: Palette.skillsRed as string,
  primaryText: '#C8231A',
  gold: Palette.skillsGold as string,
  goldText: Palette.goldInk as string,
  chalk: Palette.sky as string,
  blue: Palette.skillsBlue as string,
  success: Palette.success as string,
  danger: '#C8231A',
};

const DarkColors: typeof LightColors = {
  bg: '#060E1C',
  bgDeep: '#040A15',
  surface: '#0C1A2F',
  surfaceHi: '#11223B',
  surfaceTop: '#18304F',
  border: 'rgba(140,184,235,0.20)',
  borderSoft: 'rgba(140,184,235,0.12)',
  tint: 'rgba(140,184,235,0.08)',
  text: '#F2F6FC',
  textDim: '#A9B8CF',
  textFaint: '#6F81A0',
  onColor: '#FFFFFF',
  primary: '#E3342A',
  primaryText: '#FF6A5C',
  gold: Palette.torch,
  goldText: '#F5C542',
  chalk: '#8CB8EB',
  blue: '#1D63B0',
  success: '#3DD68C',
  danger: '#FF6A5C',
};

export const Colors = isDark ? DarkColors : LightColors;

/** Marketing-site surfaces (homepage, insights, events). */
export const Site = isDark
  ? {
      page: '#060E1C',
      soft: '#081325',
      card: '#0C1A2F',
      ink: '#F2F6FC',
      dim: '#A9B8CF',
      faint: '#6F81A0',
      line: 'rgba(140,184,235,0.16)',
      accent: '#8CB8EB', // blue for text/borders
      navy: '#0B2545', // navy fills
      band: '#030814',
      footer: '#020610',
      meta: '#14294A',
      rowAlt: '#0E1D34',
      rowHover: '#15294A',
      tabBg: '#0C1A2F',
      track: 'rgba(140,184,235,0.14)',
    }
  : {
      page: '#FFFFFF',
      soft: '#F2F5FA',
      card: '#FFFFFF',
      ink: '#0B1F3A',
      dim: '#3D4D68',
      faint: '#8494AE',
      line: '#D5DEEA',
      accent: '#003C71',
      navy: '#003C71',
      band: '#0B1F3A',
      footer: '#002850',
      meta: '#E8EFF8',
      rowAlt: '#FAFBFD',
      rowHover: '#EEF3FA',
      tabBg: '#F2F5FA',
      track: '#E4EAF3',
    };

/** Shared soft shadow for cards on white. */
export const Shadow = {
  shadowColor: isDark ? '#000000' : '#0B2A55',
  shadowOpacity: isDark ? 0.35 : 0.08,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 8 },
  elevation: 3,
} as const;

export const Fonts = {
  display: 'Barlow_800ExtraBold',
  displayBold: 'Barlow_700Bold',
  displaySemi: 'Barlow_600SemiBold',
  condensed: 'BarlowCondensed_700Bold',
  body: 'Barlow_400Regular',
  bodyMedium: 'Barlow_500Medium',
  bodySemi: 'Barlow_600SemiBold',
  bodyBold: 'Barlow_700Bold',
  mono: 'JetBrainsMono_500Medium',
  monoBold: 'JetBrainsMono_700Bold',
} as const;

export const Space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

export const Radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 } as const;

/** Breakpoint where the layout switches to desktop (top navigation, wide grids). */
export const WIDE = 900;
export const MAX_WIDTH = 1180;

/** Category accents — kept within the brand family (reds, golds, blues). */
export const ClusterColors: Record<string, string> = {
  leadership: Palette.skillsRed,
  occupational: '#8A6D1F',
  media: '#1D63B0',
  construction: '#C98F00',
  manufacturing: '#D9581C',
  transportation: '#003C71',
  human: '#B8325A',
};
