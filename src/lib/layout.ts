import { useWindowDimensions } from 'react-native';

import { WIDE } from '@/theme/tokens';

/** Height of the desktop top navigation bar. */
export const TOP_NAV = 72;

export function useLayout() {
  const { width } = useWindowDimensions();
  const wide = width >= WIDE;
  return { width, wide, gutter: wide ? 40 : 20, cols: width >= 1100 ? 3 : width >= 700 ? 2 : 1 };
}
