import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, interaction, radii, sizes, spacing } from '@/shared/theme';

import { AppText } from './AppText';
import { Icon } from './Icon';

export interface ScreenHeaderProps {
  readonly title?: string;
  readonly subtitle?: string;
  readonly onBack?: (() => void) | null;
  /** Mostra o botão de voltar usando o histórico de navegação. */
  readonly showBack?: boolean;
  readonly backIcon?: 'arrow-back' | 'close';
  readonly right?: ReactNode;
  readonly children?: ReactNode;
  /** Desligue quando o pai já aplica padding horizontal (ex.: lista com cabeçalho). */
  readonly padded?: boolean;
}

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  showBack = true,
  backIcon = 'arrow-back',
  right,
  children,
  padded = true,
}: ScreenHeaderProps) {
  const router = useRouter();
  const handleBack = onBack ?? (router.canGoBack() ? () => router.back() : null);

  return (
    <View style={[styles.container, !padded && styles.containerFlush]}>
      <View style={styles.bar}>
        {showBack && handleBack ? (
          <Pressable
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel={backIcon === 'close' ? 'Fechar' : 'Voltar'}
            hitSlop={interaction.hitSlop}
            style={({ pressed }) => [styles.iconButton, pressed && styles.iconPressed]}
          >
            <Icon name={backIcon} size="lg" color="primary" />
          </Pressable>
        ) : (
          <View style={styles.spacer} />
        )}
        <View style={styles.right}>{right}</View>
      </View>
      {title ? (
        <View style={styles.titles}>
          <AppText variant="screenTitle" accessibilityRole="header">
            {title}
          </AppText>
          {subtitle ? (
            <AppText variant="body" color="textSecondary">
              {subtitle}
            </AppText>
          ) : null}
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xs, gap: spacing.sm },
  containerFlush: { paddingHorizontal: 0 },
  bar: {
    minHeight: sizes.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconButton: {
    width: sizes.touchTarget,
    height: sizes.touchTarget,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -spacing.xs,
  },
  iconPressed: { backgroundColor: colors.primarySoft },
  spacer: { width: sizes.touchTarget, height: sizes.touchTarget },
  right: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  titles: { gap: spacing.xxs, maxWidth: sizes.contentMaxWidth },
});
