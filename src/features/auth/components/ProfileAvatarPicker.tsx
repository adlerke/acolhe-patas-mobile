import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { PhotoRef } from '@/domain';
import { pickPhoto, type PhotoSource } from '@/infrastructure/device/photos';
import { AppText, BottomSheet, Icon, PhotoView, type SheetOption } from '@/shared/components';
import { colors, radii, spacing } from '@/shared/theme';

export interface ProfileAvatarPickerProps {
  readonly value: PhotoRef | null;
  readonly onChange: (photo: PhotoRef | null) => void;
}

export function ProfileAvatarPicker({ value, onChange }: ProfileAvatarPickerProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    { key: 'camera', label: 'Tirar foto', icon: 'camera-outline', onSelect: () => void choose('camera') },
    { key: 'library', label: 'Escolher da galeria', icon: 'images-outline', onSelect: () => void choose('library') },
  ];

  if (value) {
    options.push({
      key: 'remove',
      label: 'Remover foto',
      icon: 'trash-outline',
      onSelect: () => onChange(null),
    });
  }

  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={() => setSheetOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={value ? 'Alterar foto de perfil' : 'Adicionar foto de perfil'}
        style={({ pressed }) => [styles.avatarButton, pressed && styles.pressed]}
        disabled={busy}
      >
        {value ? (
          <PhotoView
            photo={value}
            style={styles.avatar}
            rounded="pill"
            aspectRatio={1}
            accessibilityLabel="Sua foto de perfil"
          />
        ) : (
          <View style={styles.placeholder}>
            <Icon name="person-outline" size="xl" color="textSecondary" />
          </View>
        )}
        <View style={styles.badge}>
          <Icon name="camera-outline" size="sm" color="textInverse" />
        </View>
      </Pressable>
      <AppText variant="label" color="textSecondary" style={styles.optional}>
        Foto opcional
      </AppText>
      {error ? (
        <AppText variant="bodySmall" color="danger">
          {error}
        </AppText>
      ) : null}
      <BottomSheet visible={sheetOpen} title="Foto de perfil" onClose={() => setSheetOpen(false)} options={options} />
    </View>
  );
}

const AVATAR_SIZE = 96;

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: spacing.xxs },
  avatarButton: { position: 'relative' },
  pressed: { opacity: 0.92 },
  avatar: { width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: radii.pill },
  placeholder: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 32,
    height: 32,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
  },
  optional: { textAlign: 'center' },
});
