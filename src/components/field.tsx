import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { Colors, Fonts, Radius, Space } from '@/theme/tokens';

import { T } from './ui';

export function Field({ label, hint, ...props }: TextInputProps & { label: string; hint?: string }) {
  return (
    <View style={{ gap: 6 }}>
      <T v="label">{label}</T>
      <TextInput placeholderTextColor={Colors.textFaint} selectionColor={Colors.goldText} {...props} style={[styles.input, props.multiline && { minHeight: 110, textAlignVertical: 'top' }, props.style]} />
      {hint && <T v="small">{hint}</T>}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 16,
    color: Colors.text,
    backgroundColor: 'rgba(0,60,113,0.05)',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: Space.md,
    paddingVertical: 12,
  },
});
