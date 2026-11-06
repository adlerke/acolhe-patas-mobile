import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { colors, radii, sizes, spacing } from '@/shared/theme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export function SectionHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <View style={styles.sectionHeader}>
      <AppText variant="sectionTitle" accessibilityRole="header" style={styles.flex}>
        {title}
      </AppText>
      {action}
    </View>
  );
}

export interface InfoRowProps {
  readonly icon?: IconName;
  readonly label: string;
  readonly value: ReactNode;
  readonly hint?: string;
}

/** Par rótulo/valor usado em revisão e detalhes. */
export function InfoRow({ icon, label, value, hint }: InfoRowProps) {
  const spokenValue = typeof value === 'string' ? value : label;
  return (
    <View style={styles.infoRow} accessible accessibilityLabel={`${label}: ${spokenValue}${hint ? `. ${hint}` : ''}`}>
      {icon ? (
        <View style={styles.infoIcon}>
          <Icon name={icon} size="md" color="primary" />
        </View>
      ) : null}
      <View style={styles.flex}>
        <AppText variant="caption" color="textSecondary">
          {label}
        </AppText>
        {typeof value === 'string' ? <AppText variant="body">{value}</AppText> : value}
        {hint ? (
          <AppText variant="caption" color="textSecondary">
            {hint}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

export interface SwitchRowProps {
  readonly label: string;
  readonly description?: string;
  readonly value: boolean;
  readonly onChange: (value: boolean) => void;
  readonly disabled?: boolean;
}

export function SwitchRow({ label, description, value, onChange, disabled }: SwitchRowProps) {
  return (
    <View style={styles.switchRow}>
      <View style={styles.flex}>
        <AppText variant="bodyMedium">{label}</AppText>
        {description ? (
          <AppText variant="caption" color="textSecondary">
            {description}
          </AppText>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        accessibilityLabel={label}
        trackColor={{ false: colors.borderStrong, true: colors.primary }}
        thumbColor={colors.surface}
        ios_backgroundColor={colors.borderStrong}
      />
    </View>
  );
}

export interface NavRowProps {
  readonly icon: IconName;
  readonly label: string;
  readonly description?: string;
  readonly onPress: () => void;
  readonly tone?: 'default' | 'danger';
}

export function NavRow({ icon, label, description, onPress, tone = 'default' }: NavRowProps) {
  const danger = tone === 'danger';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={description}
      style={({ pressed }) => [styles.navRow, pressed && styles.navPressed]}
    >
      <View style={[styles.infoIcon, danger && styles.dangerIcon]}>
        <Icon name={icon} size="md" color={danger ? 'danger' : 'primary'} />
      </View>
      <View style={styles.flex}>
        <AppText variant="bodyMedium" color={danger ? 'danger' : 'text'}>
          {label}
        </AppText>
        {description ? (
          <AppText variant="caption" color="textSecondary">
            {description}
          </AppText>
        ) : null}
      </View>
      {!danger ? <Icon name="chevron-forward" size="md" color="textSecondary" /> : null}
    </Pressable>
  );
}

export function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  infoRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerIcon: { backgroundColor: colors.dangerSoft },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: sizes.touchTarget,
    paddingVertical: spacing.xs,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: sizes.touchTarget + spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.md,
  },
  navPressed: { backgroundColor: colors.primarySubtle },
  divider: { height: 1, backgroundColor: colors.border },
});
