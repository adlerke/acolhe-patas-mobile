import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, interaction, radii, sizes, spacing, type ColorToken } from '@/shared/theme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'text' | 'danger';

export interface ButtonProps {
  readonly label: string;
  /** Se retornar uma Promise, o botão fica bloqueado até ela terminar (evita envios duplicados). */
  readonly onPress: () => void | Promise<unknown>;
  readonly variant?: ButtonVariant;
  readonly loading?: boolean;
  readonly loadingLabel?: string;
  readonly disabled?: boolean;
  readonly icon?: IconName;
  readonly iconRight?: IconName;
  readonly compact?: boolean;
  readonly fullWidth?: boolean;
  /** Use quando o texto visível se repete na tela (ex.: vários "Editar"). */
  readonly accessibilityLabel?: string;
  readonly accessibilityHint?: string;
  readonly testID?: string;
  readonly style?: StyleProp<ViewStyle>;
}

const palette: Record<ButtonVariant, { bg: ColorToken; pressed: ColorToken; fg: ColorToken; border: ColorToken }> = {
  primary: { bg: 'primary', pressed: 'primaryPressed', fg: 'onPrimary', border: 'primary' },
  secondary: { bg: 'surface', pressed: 'primarySoft', fg: 'primary', border: 'primary' },
  text: { bg: 'transparent', pressed: 'primarySubtle', fg: 'primary', border: 'transparent' },
  danger: { bg: 'surface', pressed: 'dangerSoft', fg: 'danger', border: 'danger' },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  loadingLabel,
  disabled = false,
  icon,
  iconRight,
  compact = false,
  fullWidth = variant !== 'text',
  accessibilityLabel,
  accessibilityHint,
  testID,
  style,
}: ButtonProps) {
  const [pending, setPending] = useState(false);
  const busy = loading || pending;
  const inactive = disabled || busy;
  const tone = palette[variant];

  const handlePress = () => {
    if (inactive) return;
    const result = onPress();
    if (result && typeof (result as Promise<unknown>).finally === 'function') {
      setPending(true);
      (result as Promise<unknown>).finally(() => setPending(false));
    }
  };

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      aria-disabled={inactive}
      aria-busy={busy}
      disabled={inactive}
      onPress={handlePress}
      hitSlop={variant === 'text' ? interaction.hitSlop : undefined}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: compact ? sizes.buttonHeightCompact : sizes.buttonHeight,
          backgroundColor: colors[pressed ? tone.pressed : tone.bg],
          borderColor: colors[tone.border],
          paddingHorizontal: variant === 'text' ? spacing.xs : spacing.lg,
        },
        fullWidth && styles.fullWidth,
        disabled && !busy && styles.disabled,
        style,
      ]}
    >
      <View style={styles.content}>
        {busy ? (
          <ActivityIndicator size="small" color={colors[tone.fg]} />
        ) : icon ? (
          <Icon name={icon} color={tone.fg} size="md" />
        ) : null}
        <AppText variant="button" color={tone.fg} numberOfLines={2} align="center" style={styles.label}>
          {busy && loadingLabel ? loadingLabel : label}
        </AppText>
        {iconRight && !busy ? <Icon name={iconRight} color={tone.fg} size="md" /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xs,
  },
  fullWidth: { alignSelf: 'stretch' },
  disabled: { opacity: interaction.disabledOpacity },
  content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
  label: { flexShrink: 1 },
});
