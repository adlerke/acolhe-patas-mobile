import { StyleSheet, View } from 'react-native';

import { colors, fontFamilies, radii, spacing, type ColorToken } from '@/shared/theme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export type BadgeTone = 'neutral' | 'primary' | 'accent' | 'info' | 'warning' | 'danger';

const tones: Record<BadgeTone, { bg: ColorToken; fg: ColorToken }> = {
  neutral: { bg: 'surfaceMuted', fg: 'textSecondary' },
  primary: { bg: 'primarySoft', fg: 'primary' },
  accent: { bg: 'accentSoft', fg: 'onAccent' },
  info: { bg: 'infoSoft', fg: 'info' },
  warning: { bg: 'warningSoft', fg: 'warning' },
  danger: { bg: 'dangerSoft', fg: 'danger' },
};

export interface StatusBadgeProps {
  readonly label: string;
  readonly tone?: BadgeTone;
  readonly icon?: IconName;
  readonly accessibilityLabel?: string;
}

export function StatusBadge({ label, tone = 'neutral', icon, accessibilityLabel }: StatusBadgeProps) {
  const palette = tones[tone];
  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel ?? label}
      style={[styles.badge, { backgroundColor: colors[palette.bg] }]}
    >
      {icon ? <Icon name={icon} size={14} color={palette.fg} /> : null}
      <AppText variant="caption" color={palette.fg} style={styles.text}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xxs,
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  text: { fontFamily: fontFamilies.medium },
});
