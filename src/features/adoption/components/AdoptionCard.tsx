import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { AdoptionProfile } from '@/domain';
import { AppText, Icon } from '@/shared/components';
import { toImageSource } from '@/shared/components/PhotoView';
import { colors, elevation, radii, spacing } from '@/shared/theme';
import { formatRelative } from '@/shared/utils/format';

import { adoptionSummary, rescueDateIso } from '../labels';

interface AdoptionCardProps {
  readonly profile: AdoptionProfile;
  readonly width: number;
  readonly onOpen: (id: string) => void;
}

function AdoptionCardBase({ profile, width, onOpen }: AdoptionCardProps) {
  const cover = profile.photos[0];
  const source = cover ? toImageSource(cover) : null;
  const summary = adoptionSummary(profile);
  const avatarSize = Math.round(Math.min(width * 0.56, 104));

  return (
    <Pressable
      onPress={() => onOpen(profile.id)}
      accessibilityRole="button"
      accessibilityLabel={`${profile.name}, ${summary}`}
      accessibilityHint="Abre o perfil para adoção"
      style={({ pressed }) => [styles.card, { width }, pressed && styles.pressed]}
    >
      <View style={[styles.avatar, { width: avatarSize, height: avatarSize, borderRadius: avatarSize / 2 }]}>
        {source !== null ? (
          <Image
            source={source}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={150}
            cachePolicy="memory-disk"
            recyclingKey={profile.id}
            accessible={false}
          />
        ) : (
          <Icon name="paw-outline" size="lg" color="textSecondary" />
        )}
      </View>
      <View style={styles.body}>
        <AppText variant="bodyMedium" numberOfLines={1} align="center">
          {profile.name}
        </AppText>
        <AppText variant="caption" color="textSecondary" numberOfLines={2} align="center">
          {summary}
        </AppText>
        {profile.rescuedAt ? (
          <AppText variant="caption" color="primary" numberOfLines={1} align="center">
            Resgatado {formatRelative(rescueDateIso(profile.rescuedAt))}
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

export const AdoptionCard = memo(AdoptionCardBase);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...elevation.low,
  },
  pressed: { opacity: 0.92, transform: [{ scale: 0.99 }] },
  avatar: {
    alignSelf: 'center',
    marginTop: spacing.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  body: { paddingHorizontal: spacing.sm, paddingTop: spacing.sm, paddingBottom: spacing.md, gap: 2, alignItems: 'center' },
});
