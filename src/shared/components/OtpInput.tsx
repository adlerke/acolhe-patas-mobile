import { useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { borders, colors, fontFamilies, radii, spacing } from '@/shared/theme';

import { AppText } from './AppText';

export interface OtpInputProps {
  readonly label: string;
  readonly value: string;
  readonly onChange: (digits: string) => void;
  readonly onBlur?: () => void;
  readonly onComplete?: (digits: string) => void;
  readonly error?: string;
  readonly length?: number;
  readonly testID?: string;
}

export function OtpInput({
  label,
  value,
  onChange,
  onBlur,
  onComplete,
  error,
  length = 6,
  testID,
}: OtpInputProps) {
  const inputRef = useRef<TextInput>(null);
  const [focused, setFocused] = useState(false);
  const digits = value.replace(/\D/g, '').slice(0, length);
  const activeIndex = focused ? Math.min(digits.length, length - 1) : -1;

  const setDigits = (next: string) => {
    const cleaned = next.replace(/\D/g, '').slice(0, length);
    onChange(cleaned);
    if (cleaned.length === length) onComplete?.(cleaned);
  };

  return (
    <View style={styles.container}>
      <AppText variant="label">{label}</AppText>
      <Pressable
        onPress={() => inputRef.current?.focus()}
        accessibilityRole="none"
        accessibilityLabel={label}
        accessibilityHint={error ?? 'Digite o código de verificação'}
        testID={testID}
      >
        <View style={styles.row}>
          {Array.from({ length }, (_, index) => {
            const char = digits[index] ?? '';
            const isActive = index === activeIndex;
            const borderColor = error
              ? colors.danger
              : isActive
                ? colors.borderFocus
                : colors.borderStrong;
            const borderWidth = error || isActive ? borders.focus : borders.hairline;

            return (
              <View
                key={index}
                style={[
                  styles.cell,
                  { borderColor, borderWidth },
                  char ? styles.cellFilled : null,
                  isActive && !error ? styles.cellActive : null,
                ]}
                testID={testID ? `${testID}-cell-${index}` : undefined}
              >
                <AppText variant="sectionTitle" style={styles.digit} accessibilityElementsHidden>
                  {char}
                </AppText>
              </View>
            );
          })}
          <TextInput
            ref={inputRef}
            value={digits}
            onChangeText={setDigits}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false);
              onBlur?.();
            }}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
            maxLength={length}
            caretHidden
            importantForAccessibility="no-hide-descendants"
            accessibilityElementsHidden
            style={styles.hiddenInput}
          />
        </View>
      </Pressable>
      <AppText variant="caption" color={error ? 'danger' : 'textSecondary'} style={styles.message}>
        {error ?? ''}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  row: {
    flexDirection: 'row',
    gap: spacing.xs,
    position: 'relative',
  },
  cell: {
    flex: 1,
    aspectRatio: 1,
    maxWidth: 52,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellFilled: {
    backgroundColor: colors.primarySubtle,
  },
  cellActive: {
    backgroundColor: colors.surface,
  },
  digit: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 22,
    lineHeight: 28,
    color: colors.text,
  },
  hiddenInput: {
    ...StyleSheet.absoluteFill,
    opacity: 0.02,
    color: 'transparent',
  },
  message: { minHeight: 18 },
});
