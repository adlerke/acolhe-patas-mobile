import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useFooterBottomPadding, useScrollBottomPadding } from '@/shared/hooks/useScrollBottomPadding';
import { colors, sizes, spacing } from '@/shared/theme';

export interface ScreenProps {
  readonly children: ReactNode;
  /** Ações fixas no rodapé (ex.: botão "Continuar"), sempre acessíveis com uma mão. */
  readonly footer?: ReactNode;
  readonly header?: ReactNode;
  readonly scroll?: boolean;
  /** Aplica o inset superior; desligue quando a tela já tem cabeçalho nativo. */
  readonly topInset?: boolean;
  readonly bottomInset?: boolean;
  /** Encolhe a tela junto com o teclado, sem acrescentar espaço dentro da rolagem. */
  readonly keyboardAware?: boolean;
  readonly refreshing?: boolean;
  readonly onRefresh?: () => void;
  readonly contentStyle?: StyleProp<ViewStyle>;
  readonly testID?: string;
}

export function Screen({
  children,
  footer,
  header,
  scroll = true,
  topInset = true,
  bottomInset = true,
  keyboardAware = false,
  refreshing,
  onRefresh,
  contentStyle,
  testID,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const scrollBottomPadding = useScrollBottomPadding();
  const footerBottomPadding = useFooterBottomPadding();

  const footerPadding = bottomInset ? footerBottomPadding : spacing.sm;

  const scrollProps = {
    style: styles.flex,
    contentContainerStyle: [
      styles.content,
      { paddingBottom: bottomInset && !footer ? scrollBottomPadding : spacing.xxl },
      contentStyle,
    ],
    keyboardShouldPersistTaps: 'handled' as const,
    // Arrastar não fecha o teclado: fechar no meio do gesto muda a altura da tela e ela pisca.
    keyboardDismissMode: 'none' as const,
    showsVerticalScrollIndicator: false,
    refreshControl: onRefresh ? (
      <RefreshControl
        refreshing={refreshing ?? false}
        onRefresh={onRefresh}
        tintColor={colors.primary}
        colors={[colors.primary]}
      />
    ) : undefined,
  };

  const inner = <View style={styles.inner}>{children}</View>;

  const content = !scroll ? (
    <View
      style={[
        styles.flex,
        styles.content,
        { paddingBottom: bottomInset && !footer ? scrollBottomPadding : 0 },
        contentStyle,
      ]}
    >
      <View style={[styles.inner, styles.flex]}>{children}</View>
    </View>
  ) : (
    <ScrollView {...scrollProps}>{inner}</ScrollView>
  );

  const body = (
    <>
      {content}
      {footer ? (
        <View style={[styles.footer, { paddingBottom: footerPadding }]}>
          <View style={styles.inner}>{footer}</View>
        </View>
      ) : null}
    </>
  );

  return (
    <View testID={testID} style={[styles.root, { paddingTop: topInset ? insets.top : 0 }]}>
      {header ? <View style={styles.headerSlot}>{header}</View> : null}
      {keyboardAware ? (
        <KeyboardAvoidingView behavior="padding" automaticOffset style={styles.flex}>
          {body}
        </KeyboardAvoidingView>
      ) : (
        body
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  inner: { width: '100%', maxWidth: sizes.contentMaxWidth, alignSelf: 'center', gap: spacing.lg },
  headerSlot: {
    width: '100%',
    maxWidth: sizes.contentMaxWidth + spacing.lg * 2,
    alignSelf: 'center',
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
