import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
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
  const scrollRef = useRef<ScrollView>(null);
  const [keyboardInset, setKeyboardInset] = useState(0);
  useEffect(() => {
    if (!keyboardAware) return;

    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const show = Keyboard.addListener(showEvent, (event) => {
      setKeyboardInset(event.endCoordinates.height);
    });
    const hide = Keyboard.addListener(hideEvent, () => {
      setKeyboardInset(0);
    });

    return () => {
      show.remove();
      hide.remove();
    };
  }, [keyboardAware]);

  const scrollBottomInset =
    (bottomInset && !footer ? scrollBottomPadding : spacing.xxl) +
    (keyboardAware && footer ? spacing.xxxl : 0) +
    keyboardInset;

  const content = scroll ? (
    <ScrollView
      ref={scrollRef}
      style={styles.flex}
      contentContainerStyle={[styles.content, { paddingBottom: scrollBottomInset }, contentStyle]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets={keyboardAware}
      showsVerticalScrollIndicator={false}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing ?? false}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        ) : undefined
      }
    >
      <View style={styles.inner}>{children}</View>
    </ScrollView>
  ) : (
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
  );

  const scrollableBody = (
    <>
      {content}
      {footer ? (
        <View style={[styles.footer, { paddingBottom: bottomInset ? footerBottomPadding : spacing.sm }]}>
          <View style={styles.inner}>{footer}</View>
        </View>
      ) : null}
    </>
  );

  const body = keyboardAware ? (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? spacing.sm : 0}
    >
      {scrollableBody}
    </KeyboardAvoidingView>
  ) : (
    scrollableBody
  );

  return (
    <View testID={testID} style={[styles.root, { paddingTop: topInset ? insets.top : 0 }]}>
      {header ? <View style={styles.headerSlot}>{header}</View> : null}
      {body}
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
