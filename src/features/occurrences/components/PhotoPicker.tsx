import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { PhotoRef, Species } from '@/domain';
import { pickPhoto, type PhotoSource } from '@/infrastructure/device/photos';
import {
  AppText,
  BottomSheet,
  Button,
  FeedbackBanner,
  Icon,
  PhotoView,
  type SheetOption,
} from '@/shared/components';
import { colors, radii, spacing } from '@/shared/theme';

export interface PhotoPickerProps {
  readonly value: PhotoRef | null;
  readonly onChange: (photo: PhotoRef | null) => void;
  readonly species?: Species | null;
  readonly label?: string;
  readonly helper?: string;
}

export function PhotoPicker({
  value,
  onChange,
  species,
  label = 'Foto do animal',
  helper = 'Uma foto ajuda outras pessoas a reconhecerem o animal.',
}: PhotoPickerProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const choose = async (source: PhotoSource) => {
    setBusy(true);
    setError(null);
    const result = await pickPhoto(source);
    setBusy(false);
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    if (result.value) onChange(result.value);
  };

  const options: SheetOption[] = [
    { key: 'camera', label: 'Tirar foto agora', icon: 'camera-outline', onSelect: () => void choose('camera') },
    { key: 'library', label: 'Escolher da galeria', icon: 'images-outline', onSelect: () => void choose('library') },
  ];
  if (value) {
    options.push({
      key: 'remove',
      label: 'Remover foto',
      description: 'O registro poderá ser concluído sem foto.',
      icon: 'trash-outline',
      onSelect: () => onChange(null),
    });
  }

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <AppText variant="label">{label}</AppText>
        <AppText variant="caption" color="textSecondary">
          recomendada
        </AppText>
      </View>

      {value ? (
        <View style={styles.previewWrap}>
          <PhotoView photo={value} species={species ?? undefined} accessibilityLabel="Foto selecionada do animal" />
          <Button
            label="Trocar ou remover foto"
            onPress={() => setSheetOpen(true)}
            variant="secondary"
            icon="camera-reverse-outline"
            compact
            loading={busy}
          />
        </View>
      ) : (
        <Pressable
          onPress={() => setSheetOpen(true)}
          disabled={busy}
          accessibilityRole="button"
          accessibilityLabel="Adicionar foto do animal"
          accessibilityHint="Abre opções para tirar uma foto ou escolher da galeria"
          style={({ pressed }) => [styles.empty, pressed && styles.emptyPressed]}
        >
          <View style={styles.emptyIcon}>
            <Icon name="camera-outline" size="xl" color="primary" />
          </View>
          <AppText variant="bodyMedium" color="primary">
            {busy ? 'Abrindo…' : 'Adicionar foto'}
          </AppText>
          <AppText variant="caption" color="textSecondary" align="center">
            {helper}
          </AppText>
        </Pressable>
      )}

      {error ? <FeedbackBanner tone="error" message={error} /> : null}

      <BottomSheet visible={sheetOpen} title="Foto do animal" options={options} onClose={() => setSheetOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  previewWrap: { gap: spacing.sm },
  empty: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    borderRadius: radii.lg,
    backgroundColor: colors.primarySubtle,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    gap: spacing.xs,
  },
  emptyPressed: { backgroundColor: colors.primarySoft },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
