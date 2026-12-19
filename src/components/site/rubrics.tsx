import { StyleSheet, View } from 'react-native';

import { Icon, T } from '@/components/ui';
import { useLayout } from '@/lib/layout';
import { isDark, Site } from '@/theme/tokens';

const GOLD = '#F0B82D';

/** "Coming soon" sign for chapter event rubrics. Remove once rubrics are posted. */
export function RubricsNotice({ compact, style }: { compact?: boolean; style?: object }) {
  const { wide } = useLayout();
  const row = wide && !compact;
  return (
    <View style={[styles.box, { flexDirection: row ? 'row' : 'column', alignItems: row ? 'center' : 'flex-start' }, style]}>
      <View style={styles.badge}>
        <Icon name="document-text" size={16} color="#0B1F3A" />
        <T style={styles.badgeText}>COMING SOON</T>
      </View>
      <View style={{ flex: row ? 1 : undefined }}>
        <T style={{ fontFamily: 'Barlow_800ExtraBold', fontSize: 18, color: Site.ink }}>Event rubrics are on the way.</T>
        <T style={{ fontFamily: 'Barlow_500Medium', fontSize: 15, lineHeight: 22, color: Site.dim, marginTop: 2 }}>
          Scoring rubrics for each event will be posted here so you know exactly what judges look for. Until then, ask your Competition Sergeant at the next progress check.
        </T>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginTop: 28, gap: 14, padding: 18, borderRadius: 6, borderWidth: 2, borderStyle: 'dashed', borderColor: GOLD, backgroundColor: isDark ? 'rgba(240,184,45,0.08)' : '#FFF8E5' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: GOLD, paddingVertical: 7, paddingHorizontal: 12, borderRadius: 4 },
  badgeText: { fontFamily: 'Barlow_700Bold', fontSize: 12.5, letterSpacing: 1.2, color: '#0B1F3A' },
});
