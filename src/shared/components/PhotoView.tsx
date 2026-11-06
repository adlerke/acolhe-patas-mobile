import { Image, type ImageSource } from 'expo-image';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { DEMO_ASSET_SCHEME, type PhotoRef, type Species } from '@/domain';
import { colors, radii, spacing } from '@/shared/theme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

const DEMO_ASSETS: Record<string, number> = {
  'dog-caramelo': require('../../../assets/images/demo/dog-caramelo.jpg'),
  'cat-frajola': require('../../../assets/images/demo/cat-frajola.jpg'),
  'dog-preto': require('../../../assets/images/demo/dog-preto.jpg'),
  'cat-laranja': require('../../../assets/images/demo/cat-laranja.jpg'),
  'campaign-vacina': require('../../../assets/images/onboarding.jpg'),
  'campaign-castra': require('../../../assets/images/demo/dog-caramelo.jpg'),
  'campaign-geral': require('../../../assets/images/demo/cat-laranja.jpg'),
};

export function toImageSource(photo: PhotoRef): ImageSource | number | null {
  if (photo.uri.startsWith(DEMO_ASSET_SCHEME)) {
    return DEMO_ASSETS[photo.uri.slice(DEMO_ASSET_SCHEME.length)] ?? null;
  }
  return { uri: photo.uri };
}

const speciesIcon: Record<Species, IconName> = {
  dog: 'paw-outline',
  cat: 'paw-outline',
  other: 'help-circle-outline',
};

export interface PhotoViewProps {
  readonly photo: PhotoRef | null;
  readonly species?: Species;
  readonly accessibilityLabel: string;
  readonly aspectRatio?: number;
  readonly rounded?: keyof typeof radii | 'none';
  readonly compact?: boolean;
  readonly style?: StyleProp<ViewStyle>;
}

/** Foto de um animal com fallback discreto quando não há imagem. */
export function PhotoView({
  photo,
  species,
  accessibilityLabel,
  aspectRatio = 4 / 3,
  rounded = 'lg',
  compact = false,
  style,
}: PhotoViewProps) {
  const source = photo ? toImageSource(photo) : null;
  const radius = rounded === 'none' ? 0 : radii[rounded];

  return (
    <View style={[styles.frame, { aspectRatio, borderRadius: radius }, style]}>
      {source !== null ? (
        <Image
          source={source}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={150}
          accessible
          accessibilityLabel={accessibilityLabel}
        />
      ) : (
        <View style={styles.placeholder} accessible accessibilityLabel={`${accessibilityLabel} (sem foto)`}>
          <Icon name={species ? speciesIcon[species] : 'image-outline'} size={compact ? 'md' : 'xl'} color="textSecondary" />
          {!compact ? (
            <AppText variant="caption" color="textSecondary">
              Sem foto
            </AppText>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: '100%', overflow: 'hidden', backgroundColor: colors.surfaceMuted },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xxs },
});
