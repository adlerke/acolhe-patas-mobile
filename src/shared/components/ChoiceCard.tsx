import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radii, sizes, spacing, type ColorToken } from '@/shared/theme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export interface ChoiceCardProps {
  readonly title: string;
  readonly description?: string;
  readonly icon: IconName;
  readonly iconColor?: ColorToken;
  readonly selected: boolean;
  readonly onPress: () => void;
  readonly testID?: string;
}

/** Opção selecionável de destaque (espécie, condição observada, tipo de avistamento). */
export function ChoiceCard({ title, description, icon, iconColor = 'primary', selected, onPress, testID }: ChoiceCardProps) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="radio"
      aria-checked={selected}
      accessibilityLabel={description ? `${title}. ${description}` : title}
      style={({ pressed }) => [
        styles.card,
        selected ? styles.selected : styles.idle,
        pressed && !selected && styles.pressed,
      ]}
    >
      <View style={[styles.iconWrap, selected && styles.iconWrapSelected]}>
        <Icon name={icon} size="lg" color={selected ? 'onPrimary' : iconColor} />
      </View>
      <View style={styles.texts}>
        <AppText variant="cardTitle">{title}</AppText>
        {description ? (
          <AppText variant="bodySmall" color="textSecondary">
            {description}
          </AppText>
        ) : null}
      </View>
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected ? <View style={styles.radioDot} /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 1.5,
    minHeight: sizes.touchTarget + spacing.lg,
  },
  idle: { backgroundColor: colors.surface, borderColor: colors.border },
  selected: { backgroundColor: colors.primarySubtle, borderColor: colors.primary },
  pressed: { backgroundColor: colors.primarySubtle },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapSelected: { backgroundColor: colors.primary },
  texts: { flex: 1, gap: 2 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: { borderColor: colors.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
});
