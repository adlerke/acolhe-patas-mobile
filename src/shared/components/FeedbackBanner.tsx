import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radii, spacing, type ColorToken } from '@/shared/theme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export type FeedbackTone = 'info' | 'success' | 'warning' | 'error' | 'demo';

const config: Record<FeedbackTone, { bg: ColorToken; border: ColorToken; fg: ColorToken; icon: IconName }> = {
  info: { bg: 'infoSoft', border: 'infoSoft', fg: 'info', icon: 'information-circle-outline' },
  success: { bg: 'successSoft', border: 'primarySoft', fg: 'success', icon: 'checkmark-circle-outline' },
  warning: { bg: 'warningSoft', border: 'warningSoft', fg: 'warning', icon: 'alert-circle-outline' },
  error: { bg: 'dangerSoft', border: 'dangerSoft', fg: 'danger', icon: 'close-circle-outline' },
  demo: { bg: 'accentSoft', border: 'accentSoft', fg: 'onAccent', icon: 'flask-outline' },
};

export interface FeedbackBannerProps {
  readonly tone?: FeedbackTone;
  readonly title?: string;
  readonly message: string;
  readonly icon?: IconName;
  readonly action?: ReactNode;
  readonly testID?: string;
}

/** Mensagem contextual de feedback (sucesso, aviso, erro ou aviso de demonstração). */
export function FeedbackBanner({ tone = 'info', title, message, icon, action, testID }: FeedbackBannerProps) {
  const c = config[tone];
  return (
    <View
      testID={testID}
      accessibilityRole={tone === 'error' ? 'alert' : 'summary'}
      style={[styles.banner, { backgroundColor: colors[c.bg], borderColor: colors[c.border] }]}
    >
      <Icon name={icon ?? c.icon} size="md" color={c.fg} />
      <View style={styles.texts}>
        {title ? (
          <AppText variant="label" color={tone === 'demo' ? 'text' : c.fg}>
            {title}
          </AppText>
        ) : null}
        <AppText variant="bodySmall" color="text">
          {message}
        </AppText>
        {action ? <View style={styles.action}>{action}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    alignItems: 'flex-start',
  },
  texts: { flex: 1, gap: 2 },
  action: { marginTop: spacing.xs, alignItems: 'flex-start' },
});
