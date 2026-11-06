import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, elevation, radii, spacing } from '@/shared/theme';

export interface CardProps {
  readonly children: ReactNode;
  readonly onPress?: () => void;
  readonly accessibilityLabel?: string;
  readonly accessibilityHint?: string;
  readonly tone?: 'surface' | 'muted' | 'primary';
  readonly padded?: boolean;
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string;
}

export function Card({
  children,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  tone = 'surface',
  padded = true,
  style,
  testID,
}: CardProps) {
  const base = [styles.card, styles[tone], padded && styles.padded, style];

  if (!onPress) {
    return (
      <View testID={testID} style={base}>
        {children}
      </View>
    );
  }

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => [...base, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radii.lg, borderWidth: 1, overflow: 'hidden' },
  padded: { padding: spacing.md },
  surface: { backgroundColor: colors.surface, borderColor: colors.border, ...elevation.low },
  muted: { backgroundColor: colors.surfaceMuted, borderColor: colors.surfaceMuted },
  primary: { backgroundColor: colors.primarySubtle, borderColor: colors.primarySoft },
  pressed: { opacity: 0.92, transform: [{ scale: 0.995 }] },
});
