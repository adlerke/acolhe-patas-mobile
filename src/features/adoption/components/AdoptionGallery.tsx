import { Image } from 'expo-image';
import { useState } from 'react';
import { FlatList, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import type { PhotoRef } from '@/domain';
import { Icon } from '@/shared/components';
import { toImageSource } from '@/shared/components/PhotoView';
import { colors, radii, spacing } from '@/shared/theme';

/** Fotos do perfil em carrossel paginado, com indicador de posição. */
export function AdoptionGallery({ photos, name }: { photos: readonly PhotoRef[]; name: string }) {
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (width <= 0) return;
    const next = Math.round(event.nativeEvent.contentOffset.x / width);
    if (next !== index) setIndex(next);
  };

  return (
    <View style={styles.frame} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 && photos.length > 0 ? (
        <FlatList
          data={photos}
          keyExtractor={(photo, position) => `${position}-${photo.uri}`}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={onScroll}
          scrollEventThrottle={32}
          getItemLayout={(_, position) => ({ length: width, offset: width * position, index: position })}
          renderItem={({ item, index: position }) => {
            const source = toImageSource(item);
            return (
              <View style={{ width, height: width }}>
                {source !== null ? (
                  <Image
                    source={source}
                    style={StyleSheet.absoluteFill}
                    contentFit="cover"
                    transition={150}
                    cachePolicy="memory-disk"
                    accessible
                    accessibilityLabel={`Foto ${position + 1} de ${photos.length} de ${name}`}
                  />
                ) : null}
              </View>
            );
          }}
        />
      ) : (
        <View style={[styles.placeholder, width > 0 && { height: width }]}>
          <Icon name="paw-outline" size="xl" color="textSecondary" />
        </View>
      )}
      {photos.length > 1 ? (
        <View style={styles.dots} accessible accessibilityLabel={`Foto ${index + 1} de ${photos.length}`}>
          {photos.map((photo, position) => (
            <View key={`${position}-${photo.uri}`} style={[styles.dot, position === index && styles.dotActive]} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: colors.surfaceMuted,
  },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  dots: {
    position: 'absolute',
    bottom: spacing.sm,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: spacing.xxs,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xxs,
    borderRadius: radii.pill,
    backgroundColor: colors.overlay,
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255, 255, 255, 0.55)' },
  dotActive: { width: 16, backgroundColor: colors.surface },
});
