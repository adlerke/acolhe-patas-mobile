import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { Icon } from '@/shared/components';
import { AppText } from '@/shared/components/AppText';
import { colors, elevation, radii, spacing } from '@/shared/theme';

const welcome = require('../../../../assets/images/onboarding.jpg');
const caramelo = require('../../../../assets/images/demo/dog-caramelo.jpg');
const preto = require('../../../../assets/images/demo/dog-preto.jpg');
const frajola = require('../../../../assets/images/demo/cat-frajola.jpg');
const laranja = require('../../../../assets/images/demo/cat-laranja.jpg');

export function StoryArt({
  storyKey,
  active,
  reduceMotion,
}: {
  readonly storyKey: string;
  readonly active: boolean;
  readonly reduceMotion: boolean;
}) {
  const [enter] = useState(() => new Animated.Value(reduceMotion ? 1 : 0));
  const [float] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!active) {
      enter.setValue(0);
      return;
    }
    if (reduceMotion) {
      enter.setValue(1);
      return;
    }
    enter.setValue(0);
    float.setValue(0);
    const intro = Animated.timing(enter, { toValue: 1, duration: 560, useNativeDriver: true });
    const drift = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 1700, useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 1700, useNativeDriver: true }),
      ]),
    );
    intro.start();
    drift.start();
    return () => {
      intro.stop();
      drift.stop();
    };
  }, [active, reduceMotion, enter, float]);

  const rise = enter.interpolate({ inputRange: [0, 1], outputRange: [18, 0] });
  const bob = float.interpolate({ inputRange: [0, 1], outputRange: [0, -8] });
  const sway = float.interpolate({ inputRange: [0, 1], outputRange: [-6, 6] });

  return (
    <View style={styles.stage} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.blob, blobTint(storyKey)]} />
      <Animated.View style={{ opacity: enter, transform: [{ translateY: rise }] }}>
        {storyKey === 'register' ? <RegisterScene /> : null}
        {storyKey === 'match' ? <MatchScene sway={sway} /> : null}
        {storyKey === 'follow' ? <FollowScene /> : null}
        {storyKey === 'together' ? <TogetherScene /> : null}
      </Animated.View>
      <Animated.View style={[styles.badgeSlot, { transform: [{ translateY: bob }] }]} pointerEvents="none">
        <Badge storyKey={storyKey} />
      </Animated.View>
    </View>
  );
}

function RegisterScene() {
  return (
    <View style={styles.heroFrame}>
      <Image source={welcome} style={styles.hero} contentFit="cover" accessible={false} />
      <View style={styles.heroShade} />
    </View>
  );
}

function MatchScene({ sway }: { sway: Animated.AnimatedInterpolation<number> }) {
  return (
    <View style={styles.pair}>
      <Animated.View style={[styles.circleFrame, styles.circleBack, { transform: [{ translateX: sway }] }]}>
        <Image source={caramelo} style={styles.circlePhoto} contentFit="cover" accessible={false} />
      </Animated.View>
      <View style={[styles.circleFrame, styles.circleFront]}>
        <Image source={preto} style={styles.circlePhoto} contentFit="cover" accessible={false} />
      </View>
    </View>
  );
}

function FollowScene() {
  return (
    <View style={styles.follow}>
      <View style={styles.note}>
        <Icon name="location" size="sm" color="primary" />
        <AppText variant="caption" color="primary">
          Novo local
        </AppText>
      </View>
      <View style={styles.circleFrame}>
        <Image source={frajola} style={styles.circlePhoto} contentFit="cover" accessible={false} />
      </View>
    </View>
  );
}

function TogetherScene() {
  return (
    <View style={styles.ring}>
      <Image source={laranja} style={styles.ringPhoto} contentFit="cover" accessible={false} />
    </View>
  );
}

function Badge({ storyKey }: { storyKey: string }) {
  if (storyKey === 'match') {
    return (
      <View style={styles.badge}>
        <Icon name="git-compare" size="sm" color="onAccent" />
        <AppText variant="label" color="onAccent">
          até 400 m
        </AppText>
      </View>
    );
  }
  if (storyKey === 'follow') {
    return (
      <View style={[styles.badge, styles.badgeLight]}>
        <Icon name="eye" size="sm" color="primary" />
        <AppText variant="label" color="primary">
          Avistamento
        </AppText>
      </View>
    );
  }
  if (storyKey === 'together') {
    return (
      <View style={[styles.badge, styles.badgeLight]}>
        <Icon name="paw" size="sm" color="primary" />
        <AppText variant="label" color="primary">
          Pata acolhida
        </AppText>
      </View>
    );
  }
  return (
    <View style={styles.badge}>
      <Icon name="camera" size="sm" color="onAccent" />
      <AppText variant="label" color="onAccent">
        Foto e local
      </AppText>
    </View>
  );
}

function blobTint(storyKey: string) {
  if (storyKey === 'match') return { backgroundColor: colors.infoSoft };
  if (storyKey === 'follow') return { backgroundColor: colors.accentSoft };
  if (storyKey === 'together') return { backgroundColor: colors.primarySoft };
  return { backgroundColor: colors.primarySoft };
}

const styles = StyleSheet.create({
  stage: { height: 248, width: '100%', alignItems: 'center', justifyContent: 'center' },
  blob: {
    position: 'absolute',
    width: 230,
    height: 230,
    borderRadius: 115,
  },
  heroFrame: {
    width: 220,
    height: 156,
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    ...elevation.medium,
  },
  hero: { width: '100%', height: '100%' },
  heroShade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 36,
    backgroundColor: 'rgba(27, 92, 60, 0.18)',
  },
  pair: { width: 230, height: 140, alignItems: 'center', justifyContent: 'center' },
  circleFrame: {
    width: 124,
    height: 124,
    borderRadius: 62,
    borderWidth: 4,
    borderColor: colors.surface,
    overflow: 'hidden',
    backgroundColor: colors.primarySoft,
    ...elevation.medium,
  },
  circlePhoto: { width: '100%', height: '100%' },
  circleBack: { position: 'absolute', left: 8 },
  circleFront: { position: 'absolute', right: 8 },
  follow: { width: 220, height: 160, alignItems: 'center', justifyContent: 'center' },
  note: {
    position: 'absolute',
    top: 8,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    ...elevation.low,
  },
  ring: {
    width: 156,
    height: 156,
    borderRadius: 78,
    borderWidth: 8,
    borderColor: colors.accent,
    overflow: 'hidden',
    backgroundColor: colors.primarySoft,
    ...elevation.medium,
  },
  ringPhoto: { width: '100%', height: '100%' },
  badgeSlot: { position: 'absolute', bottom: 6 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    backgroundColor: colors.accent,
    borderRadius: radii.pill,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    ...elevation.low,
  },
  badgeLight: { backgroundColor: colors.surface },
});
