import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { spacing } from '@/shared/theme';

import { AppText } from '../AppText';

const logoSource = require('../../../../assets/images/logo_image.png');

export interface LogoProps {
  readonly size?: number;
  readonly layout?: 'inline' | 'stacked' | 'symbol';
}

export function LogoSymbol({ size = 40 }: { size?: number }) {
  return (
    <Image
      source={logoSource}
      style={{ width: size, height: size }}
      contentFit="contain"
      accessible={false}
    />
  );
}

export function Logo({ size = 40, layout = 'inline' }: LogoProps) {
  if (layout === 'symbol') {
    return (
      <View accessible accessibilityRole="image" accessibilityLabel="Acolhe Patas">
        <LogoSymbol size={size} />
      </View>
    );
  }

  const stacked = layout === 'stacked';
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Acolhe Patas"
      style={[styles.container, stacked && styles.stacked]}
    >
      <LogoSymbol size={size} />
      <AppText
        variant={stacked ? 'screenTitle' : 'cardTitle'}
        color="primary"
        style={{ fontSize: stacked ? size * 0.34 : size * 0.45, lineHeight: stacked ? size * 0.46 : size * 0.6 }}
      >
        Acolhe Patas
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  stacked: { flexDirection: 'column', gap: spacing.sm },
});
