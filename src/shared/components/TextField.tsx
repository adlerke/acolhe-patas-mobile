import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { borders, colors, fontFamilies, radii, sizes, spacing } from '@/shared/theme';

import { AppText } from './AppText';

export interface TextFieldProps
  extends Omit<TextInputProps, 'style' | 'placeholderTextColor' | 'onChangeText' | 'value'> {
  readonly label: string;
  readonly value: string;
  readonly onChangeText: (text: string) => void;
  readonly error?: string;
  readonly helper?: string;
  readonly optional?: boolean;
  /** Campo de descrição: várias linhas e contador de caracteres. */
  readonly multiline?: boolean;
}

export function TextField({
  label,
  value,
  onChangeText,
  error,
  helper,
  optional = false,
  multiline = false,
  maxLength,
  onFocus,
  onBlur,
  ...inputProps
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const borderColor = error ? colors.danger : focused ? colors.borderFocus : colors.borderStrong;

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <AppText variant="label">{label}</AppText>
        {optional ? (
          <AppText variant="caption" color="textSecondary">
            opcional
          </AppText>
        ) : null}
      </View>
      <TextInput
        {...inputProps}
        value={value}
        onChangeText={onChangeText}
        maxLength={maxLength}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        placeholderTextColor={colors.textDisabled}
        accessibilityLabel={label}
        accessibilityHint={error ?? helper}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        style={[
          styles.input,
          multiline && styles.multiline,
          { borderColor, borderWidth: focused || error ? borders.focus : borders.hairline },
        ]}
      />
      <View style={styles.footer}>
        <AppText variant="caption" color={error ? 'danger' : 'textSecondary'} style={styles.message}>
          {error ?? helper ?? ''}
        </AppText>
        {multiline && maxLength ? (
          <AppText variant="caption" color="textSecondary">
            {value.length}/{maxLength}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  input: {
    minHeight: sizes.inputHeight,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontFamily: fontFamilies.regular,
    fontSize: 16,
    color: colors.text,
  },
  multiline: { minHeight: 112, paddingTop: spacing.sm },
  footer: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm, minHeight: 18 },
  message: { flex: 1 },
});
