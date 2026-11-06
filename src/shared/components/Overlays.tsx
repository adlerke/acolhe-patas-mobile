import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, elevation, radii, sizes, spacing } from '@/shared/theme';

import { AppText } from './AppText';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';

export interface ConfirmDialogProps {
  readonly visible: boolean;
  readonly title: string;
  readonly message: string;
  readonly confirmLabel: string;
  readonly cancelLabel?: string;
  readonly destructive?: boolean;
  readonly loading?: boolean;
  readonly onConfirm: () => void | Promise<unknown>;
  readonly onCancel: () => void;
  readonly children?: ReactNode;
}

/** Confirmação de ação importante (ex.: criar novo registro, descartar cadastro, sair). */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancelar',
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
  children,
}: ConfirmDialogProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={loading ? undefined : onCancel} accessibilityLabel={cancelLabel} />
        <View style={styles.dialog} accessibilityViewIsModal accessibilityRole="alert">
          <AppText variant="sectionTitle">{title}</AppText>
          <AppText variant="body" color="textSecondary">
            {message}
          </AppText>
          {children}
          <View style={styles.actions}>
            <Button
              label={confirmLabel}
              onPress={onConfirm}
              loading={loading}
              variant={destructive ? 'danger' : 'primary'}
            />
            <Button label={cancelLabel} onPress={onCancel} variant="text" disabled={loading} fullWidth />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const SHEET_DISMISS_DELAY_MS = 350;

export interface SheetOption {
  readonly key: string;
  readonly label: string;
  readonly description?: string;
  readonly icon: IconName;
  readonly onSelect: () => void;
}

export interface BottomSheetProps {
  readonly visible: boolean;
  readonly title: string;
  readonly options: readonly SheetOption[];
  readonly onClose: () => void;
}

/** Lista de ações apresentada a partir da base da tela, ao alcance do polegar. */
export function BottomSheet({ visible, title, options, onClose }: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.sheetBackdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fechar" />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.md }]} accessibilityViewIsModal>
          <View style={styles.handle} />
          <AppText variant="cardTitle" style={styles.sheetTitle}>
            {title}
          </AppText>
          {options.map((option) => (
            <Pressable
              key={option.key}
              onPress={() => {
                onClose();
                // Abrir câmera/galeria enquanto o modal ainda fecha falha no iOS.
                setTimeout(option.onSelect, SHEET_DISMISS_DELAY_MS);
              }}
              accessibilityRole="button"
              accessibilityLabel={option.label}
              style={({ pressed }) => [styles.option, pressed && styles.optionPressed]}
            >
              <View style={styles.optionIcon}>
                <Icon name={option.icon} color="primary" />
              </View>
              <View style={styles.optionTexts}>
                <AppText variant="bodyMedium">{option.label}</AppText>
                {option.description ? (
                  <AppText variant="caption" color="textSecondary">
                    {option.description}
                  </AppText>
                ) : null}
              </View>
            </Pressable>
          ))}
          <Button label="Cancelar" onPress={onClose} variant="text" />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  dialog: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xl,
    gap: spacing.sm,
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    ...elevation.high,
  },
  actions: { gap: spacing.xs, marginTop: spacing.sm },
  sheetBackdrop: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.xxs,
    width: '100%',
    maxWidth: sizes.contentMaxWidth + spacing.xxxl,
    alignSelf: 'center',
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.borderStrong,
    marginBottom: spacing.sm,
  },
  sheetTitle: { marginBottom: spacing.xs },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: sizes.touchTarget + spacing.sm,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.md,
  },
  optionPressed: { backgroundColor: colors.primarySubtle },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionTexts: { flex: 1 },
});
